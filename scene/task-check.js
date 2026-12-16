(()=>{
 const el=id=>document.getElementById('q-'+id),box=document.getElementById('task-check')
 if(!box)return
 const jobs={quotes:['Chase up quotes','following up on quotes'],calls:['Return missed calls','returning missed calls'],bills:['Chase unpaid bills','chasing unpaid bills'],times:['Move bookings','moving bookings'],files:['Ask for files','asking for files'],repairs:['Chase repair updates','chasing repair updates'],other:['Another repeat job','on a job we do often']}
 const FLOOR=500,cash=n=>'$'+n.toLocaleString('en-AU',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2}),round=n=>Math.round(n*100)/100
 const params=new URLSearchParams(location.search),preset=params.get('task')
 if(Object.hasOwn(jobs,preset))el('job').value=preset
 const via=['pm-call','pm-intro','pm-demo'].includes(params.get('utm_content'))?' / '+params.get('utm_content'):''
 const time=n=>{
   if(n<1)return '<1 sec'
   const v=Math.round(n),h=Math.floor(v/3600),m=Math.floor(v/60)%60,t=v%60
   return [h&&h.toLocaleString('en-AU')+' hr',m&&m+' min',t&&t+' sec'].filter(Boolean).join(' ')
 }
 const added=[]
 let shown='' // redrawing an unchanged list would swallow a tap on its remove button
 // A link from another page can name its own job: ?task=other&ref=<code>. The list of names loads only then.
 const ref=params.get('ref')
 if(preset==='other'&&/^[0-9a-f]{6,16}$/.test(ref||''))fetch('/scene/topics.json').then(r=>r.json()).then(t=>{if(!Object.hasOwn(t,ref))return;jobs.other=[t[ref],'on this job ('+t[ref]+')'];el('job').querySelector('[value="other"]').textContent=t[ref];update()}).catch(()=>{})
 const row=(name,raw,now,i)=>{
   const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('b')
   a.textContent=name;b.textContent=raw<.005?'<$0.01':cash(round(raw));li.append(a,b)
   if(now)li.className='now'
   else{const x=document.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label','Remove '+name.toLowerCase());x.onclick=()=>{added.splice(i,1);update();el('add').focus()};li.append(x)}
   return li
 }
 function read(){
   const direct=el('mode').value==='total',period=el('period').value,daily=period==='day'
   el('each').hidden=direct;el('work').hidden=direct||!daily;el('direct').hidden=!direct
   const fields=direct?['time','rate']:['count','duration',...(daily?['days']:[]),'rate'];let issue=''
   for(const id of fields){
     const a=el(id)
     if(a.validity.valid&&a.value!=='')a.removeAttribute('aria-invalid')
     else{a.setAttribute('aria-invalid','true');if(!issue)issue=a.parentElement.firstChild.textContent+' needs '+(a.step?'a number with up to two decimal places':'a whole number')+' from '+a.min+' to '+Number(a.max).toLocaleString('en-AU')+'.'}
   }
   if(issue)return{issue}
   const num=id=>Number(el(id).value),secs=direct?num('time')*4*3600:num('count')*num('duration')*num('unit')*(daily?num('days')*4:period==='week'?4:1)
   const unit={1:'sec',60:'min',3600:'hr'}[num('unit')],[name,task]=jobs[el('job').value]
   return{name,task,secs,raw:secs*num('rate')/3600,detail:direct?'':' ('+num('count')+' × '+num('duration')+' '+unit+(daily?' a day, '+num('days')+' days a week':period==='week'?' a week':' per four weeks')+')'}
 }
 function update(){
   const now=read(),issue=now.issue
   el('text').parentElement.hidden=!!issue;el('add').disabled=!!issue||added.length>6
   if(issue){
     for(const id of ['hours','month','cost','fee','rest'])el(id).textContent='—'
     for(const id of ['text','mail'])el(id).removeAttribute('href')
     el('fit').textContent=issue;el('basis').textContent=issue;return
   }
   el('basis').textContent='Use what you pay your team, or what you’d pay someone to do it.'
   const all=[...added,now],secs=all.reduce((t,j)=>t+j.secs,0),raw=all.reduce((t,j)=>t+j.raw,0),small=raw<FLOOR-1e-9
   const key=all.map(j=>j.name+j.raw).join()
   if(shown!==key){shown=key;el('list').replaceChildren(...added.map((j,i)=>row(j.name,j.raw,false,i)),row(now.name,now.raw,true))}
   el('meter').style.setProperty('--p',Math.min(100,raw/800*100)+'%');el('meter').classList.toggle('ok',!small)
   const wages=small&&raw>=FLOOR-.005?'<$500':raw<.005?'<$0.01':cash(round(raw)),fee=Math.round(raw*30)/100
   el('hours').textContent=time(now.secs/4);el('month').textContent=time(secs);el('cost').textContent=wages
   el('fee').textContent=small?'From $150':cash(fee);el('rest').textContent=small?'—':cash(round(round(raw)-fee))
   el('fit').textContent=small?cash(Math.max(.01,round(FLOOR-raw)))+' to go. Add another small job. Together they need to reach $500 a month in wages.':'You save 70% of the wages. Our fee is 30%. A month is four weeks.'
   const list=all.length===1?now.task+now.detail:all.map(j=>j.name.toLowerCase()+' '+time(j.secs/4)).join(', ')
   const msg=(all.length===1?'Hi Rob, we spend about '+time(secs/4)+' a week '+list+'. ':'Hi Rob, we spend about '+time(secs/4)+' a week on '+all.length+' jobs: '+list+'. ')+(small?'What else could we add to it?':'Could you and Josh check this for us?')+' (From '+box.dataset.source+via+')'
   el('text').href='sms:0450316345?&body='+encodeURIComponent(msg)
   el('mail').href='mailto:rob@automateyouroffice.com.au?subject='+encodeURIComponent(all.length===1?'Task check for '+now.task:'Task check for '+all.length+' jobs')+'&body='+encodeURIComponent(msg)
 }
 el('add').addEventListener('click',()=>{
   const now=read();if(now.issue)return
   added.push(now)
   const used=added.map(j=>j.name),next=Object.keys(jobs).find(k=>!used.includes(jobs[k][0]))||'other'
   el('job').value=next;el('mode').value='each';el('count').value=5;el('period').value='day';el('duration').value=5;el('unit').value=60;el('days').value=5
   update();el('job').focus({preventScroll:true});el('job').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
 })
 box.addEventListener('input',update);box.addEventListener('change',update)
 window.addEventListener('pageshow',update);update()
 if('IntersectionObserver' in window){const bar=document.querySelector('.bar');if(bar)new IntersectionObserver(([e])=>{bar.classList.toggle('check-visible',e.isIntersecting)}).observe(box)}
})()
