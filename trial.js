(()=>{
 if(new URLSearchParams(location.search).get('ask')!=='trial')return
 const title=document.querySelector('.hero h1')
 title.textContent='Try it free for 7 days.'
 document.querySelector('.hero .lede').textContent='Tell Rob the task, your software and how often you do it. If you’re not happy after 7 days, we take it off and you pay nothing. Leave out private details.'
 const msg=encodeURIComponent('Hi Rob, I’d like to try it free for 7 days. Can you tell me more?')
 for(const a of document.querySelectorAll('a[href^="mailto:"],a[href^="sms:"]')){
  if(a.closest('#task-check,form'))continue
  a.href=a.href.split('?')[0]+(a.protocol==='sms:'?'?&body=':'?subject=7%20days%20free&body=')+msg
 }
})()
