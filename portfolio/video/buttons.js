(()=>{
 const reveal=(id,focus)=>{
  const node=document.getElementById(id)
  if(!node)return
  for(let p=node.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true
  if(focus){
   if(!node.matches('input,select,button,a,[tabindex]'))node.tabIndex=-1
   node.focus({preventScroll:true})
   node.scrollIntoView({block:'center'})
  }
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]')
  if(!a||e.metaKey||e.shiftKey||e.altKey||e.ctrlKey||e.defaultPrevented)return
  const id=a.hash.slice(1)
  if(id==='q-count'){
   const mode=document.getElementById('q-mode')
   if(mode&&mode.value==='total'){e.preventDefault();reveal('q-time',true);return}
  }
  if(!a.matches('.card-go')){reveal(id,false);return}
  e.preventDefault()
  if(location.hash!==a.hash)location.hash=id
  reveal(id,true)
 })
 const restore=()=>{const id=location.hash.slice(1);if(id&&document.getElementById(id)?.closest('details:not([open])'))reveal(id,true)}
 window.addEventListener('hashchange',restore)
 restore()
})()
