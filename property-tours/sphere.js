function sphere(canvas,change){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});
 let program,pic,ctx,field,raf,loadId=0,drag=null,active=false,source,srcw,srch,rendered=0;
 const rad=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let lon=0,lat=0,fov=76,aspect=1;
 if(gl){
 const shader=(kind,body)=>{let s=gl.createShader(kind);gl.shaderSource(s,body);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}'));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision highp float;
 uniform vec4 camera;uniform sampler2D img;varying vec2 q;
 void main(){
 vec2 uv=q*vec2(camera.z,camera.w);
 float ca=cos(camera.y),sa=sin(camera.y);
 vec3 d=normalize(vec3(uv.x,uv.y*ca+sa,ca-uv.y*sa));
 float u=fract(0.5+(atan(d.x,d.z)+camera.x)/6.283185307);
 float v=0.5-asin(clamp(d.y,-1.,1.))/3.14159265;
 float edge=min(u,1.-u);
 vec3 c=texture2D(img,vec2(u,v)).rgb;
 if(edge<.013)c=mix(c,texture2D(img,vec2(1.-u,v)).rgb,0.5*(1.-smoothstep(0.,.013,edge)));
 float pole=smoothstep(.0,.075,min(v,1.-v));
 if(pole<1.){vec3 s=vec3(0.);for(int j=0;j<8;j++){s+=texture2D(img,vec2((float(j)+.5)/8.,v)).rgb;}c=mix(s*.125,c,pole);}
 gl_FragColor=vec4(c,1.);}`));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const vert=gl.getAttribLocation(program,'p');gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(vert);gl.vertexAttribPointer(vert,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(let axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);field=gl.getUniformLocation(program,'camera');
 }else ctx=canvas.getContext('2d');
 function resize(){
 if(!active||!pic)return;
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 aspect=w/h;let scale=Math.min(gl?1.75:1,gl?devicePixelRatio:1,(gl?2304:680)/Math.max(w,h));
 if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)}
 paint()
 }
 function paint(){
 if(!active||!pic)return;
 const w=canvas.width,h=canvas.height,a=lon*rad,b=lat*rad,cp=Math.cos(b),sp=Math.sin(b);
 const fy=Math.tan(fov*rad*.5)/Math.max(1,aspect/1.65),fx=fy*aspect;
 if(gl){gl.viewport(0,0,w,h);gl.uniform4f(field,a,b,fx,fy);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 else{
 const pixels=ctx.createImageData(w,h),dst=new Uint32Array(pixels.data.buffer);
 for(let py=0;py<h;py++){
 let y=(1-2*py/h)*fy,z=cp-y*sp,b1=y*cp+sp;
 for(let px=0;px<w;px++){
 let x=(2*px/w-1)*fx,u=.5+(Math.atan2(x,z)+a)/(2*Math.PI),v=.5-Math.atan2(b1,Math.sqrt(z*z+x*x))/Math.PI;
 dst[py*w+px]=source[Math.min(srch-1,Math.floor(v*srch))*srcw+Math.floor((u-Math.floor(u))*srcw)]
 }}ctx.putImageData(pixels,0,0)}
 rendered++;
 change?.((x,y)=>{
 const h=(x-lon)*rad,t=y*rad,l=Math.cos(t),z=l*Math.cos(h),right=l*Math.sin(h),up=Math.sin(t),depth=cp*z+sp*up;
 return depth<=.01?[-1,-1]:[.5+.5*right/(depth*fx),.5-.5*(cp*up-sp*z)/(depth*fy)]},lon,lat);
 }
 function move(dx,dy,dz=0){lon=(lon+dx+540)%360-180;lat=clamp(lat+dy,-90,90);fov=clamp(fov+dz,39,93);cancelAnimationFrame(raf);raf=requestAnimationFrame(paint)}
 const open=(url,x=0,y=-7,z=75)=>{
 const request=++loadId;active=true;lon=x;lat=y;fov=z;drag=null;pic=null;
 const im=new Image();canvas.style.opacity='.45';canvas.dataset.ready='0';
 im.onload=()=>{if(request!==loadId)return;pic=im;
 if(gl)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
 else{const tmp=document.createElement('canvas');srcw=tmp.width=im.naturalWidth;srch=tmp.height=im.naturalHeight;let c=tmp.getContext('2d');c.drawImage(im,0,0);source=new Uint32Array(c.getImageData(0,0,srcw,srch).data.buffer)}
 resize();canvas.style.opacity='1';canvas.dataset.ready='1'};
 im.onerror=()=>{if(request===loadId){canvas.dataset.ready='error';canvas.dispatchEvent(new Event('panofail'))}};im.src=url};
 canvas.addEventListener('pointerdown',e=>{if(!active)return;canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId]});
 canvas.addEventListener('pointermove',e=>{if(!drag||drag[2]!==e.pointerId)return;const k=fov/Math.min(canvas.clientHeight,canvas.clientWidth*1.2);move((drag[0]-e.clientX)*k,(e.clientY-drag[1])*k);drag=[e.clientX,e.clientY,e.pointerId]});
 canvas.addEventListener('lostpointercapture',()=>drag=null);
 canvas.addEventListener('wheel',e=>{if(active&&document.activeElement===canvas){e.preventDefault();move(0,0,e.deltaY*.04)}},{passive:false});
 canvas.addEventListener('keydown',e=>{const d={ArrowRight:[9,0],ArrowLeft:[-9,0],ArrowUp:[0,8],ArrowDown:[0,-8],'+':[0,0,-6],'-':[0,0,6]}[e.key];if(d){e.preventDefault();e.stopPropagation();move(...d)}});
 new ResizeObserver(resize).observe(canvas);
 return {open,move,resize,stop:()=>{loadId++;active=false;pic=null;drag=null},state:()=>({lon,lat,fov,rendered,accelerated:!!gl})}
}
