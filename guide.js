(()=>{
const demo=document.querySelector('.gd-play')
if(!demo)return
const states=[
 ['Overdue','Draft a note','Hi Sam, did you get the bill we sent last week? I can send a fresh copy if you need it.'],
 ['Paid','Skip the reminder','The payment came in this morning. Mark the bill as paid and take Sam off the list.'],
 ['On hold','Ask your team','Sam has a question about the price. Pause the reminder and flag the bill for a call.']
]
const buttons=demo.querySelectorAll('button'),sheet=demo.querySelector('.gd-paper')
buttons.forEach((b,i)=>b.addEventListener('click',()=>{
 if(b.getAttribute('aria-pressed')==='true')return
 buttons.forEach(a=>a.setAttribute('aria-pressed',String(a===b)))
 ;['b','strong','p'].forEach((tag,j)=>sheet.querySelector(tag).textContent=states[i][j])
 sheet.dataset.choice=i
}))
})()
if('IntersectionObserver' in window){
 const bar=document.querySelector('.bar')
 if(bar&&document.querySelector('.guide-live'))new IntersectionObserver(([s])=>bar.classList.toggle('has-example',s.isIntersecting)).observe(document.querySelector('.guide-live'))
}