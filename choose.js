(()=>{
const select=document.getElementById('q-job')
if(!select)return
for(const a of document.querySelectorAll('[data-pick]'))a.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 select.value=a.dataset.pick
 select.dispatchEvent(new Event('change',{bubbles:true}))
 select.focus({preventScroll:true})
})
})()
