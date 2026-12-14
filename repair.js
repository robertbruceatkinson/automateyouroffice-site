(()=>{
const box=document.querySelector('.repair-demo')
if(!box)return
const replies=[
 ['Ask the plumber for a date','Tell the tenant you’re waiting for a time. Set the next check so the request stays on your list.'],
 ['Confirm the visit with the tenant','The plumber booked Friday at 10 am. Stop chasing a date. Check access with the tenant.'],
 ['Flag the change for the manager','Friday no longer works. Hold the old reminder. Ask the manager to agree on a new time with the tenant and plumber.']
]
const buttons=box.querySelectorAll('button')
buttons.forEach((b,i)=>b.onclick=()=>{
 buttons.forEach((el,n)=>el.setAttribute('aria-pressed',String(i===n)))
 box.querySelector('h3').textContent=replies[i][0]
 box.querySelector('.repair-card p').textContent=replies[i][1]
})
})()
