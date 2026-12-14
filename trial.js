(()=>{
 if(new URLSearchParams(location.search).get('ask')!=='trial')return
 const title=document.querySelector('.hero h1')
 title.textContent='Ask about a two-week trial.'
 document.querySelector('.hero .lede').textContent='Tell Rob the task, your software and how often you do it. He’ll confirm if a trial place is available. Leave out private details.'
 const msg=encodeURIComponent('Hi Rob, is a two-week trial available? We use ___ and spend ___ hours a week on ___.')
 for(const a of document.querySelectorAll('a[href^="mailto:"],a[href^="sms:"]')){
  if(a.closest('#task-check,form'))continue
  a.href=a.href.split('?')[0]+(a.protocol==='sms:'?'?&body=':'?subject=Two-week%20trial&body=')+msg
 }
})()
