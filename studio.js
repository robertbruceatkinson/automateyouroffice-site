(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const appear=(el)=>{
  if(!el||reduced.matches||!el.animate)return
  el.getAnimations().forEach(a=>{if(a.id==='swap')a.cancel()})
  el.animate([{opacity:.5,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:175,easing:'cubic-bezier(.2,.8,.2,1)',id:'swap'})
 }
 const slide=(last,next)=>{
  if(!last||!next||reduced.matches||!next.animate)return
  const a=last.getBoundingClientRect(),b=next.getBoundingClientRect()
  if(Math.abs(a.y-b.y)>3||a.width<1||b.width<1)return
  const layer=document.createElement('span')
  layer.className='slider'
  Object.assign(layer.style,{background:'white',borderRadius:'10px',position:'absolute',width:b.width+'px',height:b.height+'px',left:next.offsetLeft+'px',top:next.offsetTop+'px',pointerEvents:'none',zIndex:'-1',boxShadow:'0 1px 3px #19223222,0 0 0 1px #1b253009'})
  next.parentNode.querySelector('.slider')?.remove()
  next.parentNode.appendChild(layer)
  next.parentNode.classList.add('moving')
  const motion=layer.animate([{transform:'translateX('+(a.x-b.x)+'px) scaleX('+(a.width/b.width)+')',transformOrigin:'left'},{transform:'none',transformOrigin:'left'}],{duration:185,easing:'cubic-bezier(.2,.76,.28,1)'})
  motion.onfinish=()=>{if(layer.isConnected){layer.remove();next.parentNode.classList.remove('moving')}}
 }
 let previous=document.querySelector('.invoice-sample input:checked+label')
 document.addEventListener('change',e=>{
  const item=e.target
  if(item.closest('.invoice-sample')){
   slide(previous,item.nextElementSibling);previous=item.nextElementSibling
   appear(document.querySelector('.case-outcome .'+item.id))
  }
  if(item.matches('.work-input')){
   const group=item.closest('.work-switch')
   appear([...group.querySelectorAll('.work-output')].find(x=>getComputedStyle(x).visibility==='visible'))
  }
 })
 for(const block of document.querySelectorAll('.gd-picks')){
  let active=block.querySelector('[aria-pressed=true]')
  block.addEventListener('click',e=>{
   const button=e.target.closest('button')
   if(button&&active!==button){active=button;appear(block.closest('section').querySelector('.repair-card,.gd-paper'))}
  })
 }
 for(const a of document.querySelectorAll('.mn a'))if(a.pathname===location.pathname)a.setAttribute('aria-current','page')
 const job=document.querySelector('#q-job')
 if(job){
  const total=document.getElementById('q-fee'),hours=document.getElementById('q-hours')
  let last=total.textContent+' '+hours.textContent,timer
  const refresh=()=>{
   const value=total.textContent+' '+hours.textContent
   if(last===value)return
   last=value
   clearTimeout(timer)
   timer=setTimeout(()=>{if(total.textContent!=='—')appear(total)},180)
  }
  for(const ev of ['change','input'])document.querySelector('#task-check').addEventListener(ev,refresh)
 }
})()
;(()=>{
 const holder=document.querySelector('[data-v=trades] .grps')
 if(!holder)return
 const groups=[...holder.querySelectorAll('.grp')].map(node=>{
  const d=document.createElement('details'),summary=document.createElement('summary')
  const heading=node.querySelector('h3'),items=node.querySelector('ul')
  d.className='directory'
  summary.append(...heading.childNodes)
  d.append(summary,items);node.replaceWith(d)
  return {d,heading:summary.textContent.toLowerCase(),links:[...items.querySelectorAll('li')]}
 })
 if(!groups.length)return
 const label=document.createElement('label'),search=document.createElement('input'),status=document.createElement('div')
 label.className='industry-search';label.textContent='Search by trade or profession'
 search.type='search';search.placeholder='Try dentists or plumbers';search.autocomplete='off'
 label.append(search);status.className='directory-status';status.setAttribute('role','status')
 holder.before(label,status)
 search.addEventListener('input',()=>{
  const term=search.value.trim().toLowerCase()
  let matches=0
  for(const {d,heading,links} of groups){
   let found=0
   for(const li of links){
    li.hidden=!(heading+' '+li.textContent.toLowerCase()).includes(term)
    if(!li.hidden)found++
   }
   d.hidden=!found;d.open=term.length>0&&found>0;matches+=found
  }
  status.textContent=!term?'':matches?matches+(matches===1?' match':' matches'):'No match. Try a shorter name or '
  if(term&&!matches){
   const a=document.createElement('a')
   a.href='#pick-job';a.textContent='choose a task instead';status.append(a,'.')
  }
 })
})()
