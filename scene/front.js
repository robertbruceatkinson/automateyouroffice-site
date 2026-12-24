// Front page only: each bubble opens its own chat, and the savings by role. Replies are written in advance. Nothing is sent until the visitor taps text or email.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const aud = n => 'A$' + Math.round(n).toLocaleString('en-AU'), PAY = 30, MIN = 500
  const sms = t => 'sms:0450316345?&body=' + encodeURIComponent(t), mail = (s, t) => 'mailto:rob@automateyouroffice.com.au?subject=' + encodeURIComponent(s) + '&body=' + encodeURIComponent(t)

  // Office jobs: 30% of the wages for the job, from $500 of wages in four weeks. Reception: A$5,000 setup and A$1,500 a month.
  const cost = rows => {
    const office = rows.filter(r => r.role !== 'reception'), desk = rows.filter(r => r.role === 'reception'), year = l => l.reduce((t, r) => t + r.hours * r.pay * 52, 0)
    const monthly = year(office) / 13, fee = year(office) * .3 + (desk.length ? 5000 + 1500 * 12 : 0), wages = year(rows)
    return { wages, fee, keep: wages - fee, hours: rows.reduce((t, r) => t + r.hours, 0), short: office.length && monthly < MIN ? MIN - monthly : 0, desk: desk.length > 0 }
  }
  window.ayoCost = cost

  const box = $('#save')
  if (box) {
    const rows = $$('.role', box), set = (id, t) => { $('#' + id).textContent = t }
    const calc = () => {
      let bad = false
      const on = rows.filter(r => $('[type=checkbox]', r).checked).map(r => {
        const pay = $('[type=number]', r), hours = +$('[type=range]', r).value, ok = pay.value !== '' && pay.validity.valid
        ok ? pay.removeAttribute('aria-invalid') : (pay.setAttribute('aria-invalid', 'true'), bad = true)
        return { role: r.dataset.role, name: $('b', r).textContent, hours, pay: +pay.value }
      })
      rows.forEach(r => { $('.role-n', r).hidden = !$('[type=checkbox]', r).checked; $('output', r).textContent = $('[type=range]', r).value })
      const c = cost(on), none = !on.length || bad || c.short
      set('sv-cap', none ? 'You could save' : c.keep < 0 ? 'This would cost you more by' : c.desk ? 'You could save in year one' : 'You could save each year')
      set('sv-keep', none ? 'A$–' : aud(Math.abs(c.keep))); set('sv-wages', bad ? '–' : aud(c.wages)); set('sv-fee', none ? '–' : aud(c.fee)); set('sv-hours', c.hours + ' hours a week')
      set('sv-note', bad ? 'Pay needs to be a number from 1 to 500.' : !on.length ? 'Tick a job to see the sums.' : c.short ? 'Office jobs need to add up to A$500 in wages every four weeks. Add a bit more to see the sums.' : c.keep < 0 ? 'On these hours it won’t pay for itself. Ask us before you spend a cent.' : 'That’s cash if those hours come off your wage bill, or you don’t have to hire. If your wages stay the same, you get the hours back instead.')
      const t = on.map(r => r.name.toLowerCase() + ' ' + r.hours + ' hrs a week at A$' + r.pay).join(', ')
      $('#sv-text').href = sms('Hi Rob, here’s our admin: ' + (t || 'can we talk it through?') + '. What could you take off us?')
    }
    box.addEventListener('input', calc); addEventListener('pageshow', calc); calc()
  }

  const chat = $('#chat')
  if (!chat) return
  const HOURS = [['1 to 2 hours', 2], ['3 to 5 hours', 5], ['6 to 10 hours', 8], ['More than that', 15]]
  const jobs = {
    phones: ['calls', 'Phones', 'An AI receptionist can pick up, answer the usual questions and book the job in. Urgent calls go to whoever’s on call. When do you miss them?', [['While I’m on a job', 'You finish the job, then check who’s booked in.'], ['After hours', 'You choose the hours it answers, so nights and weekends are covered.'], ['All day', 'It can take every call, or only the ones you don’t get to.']]],
    invoicing: ['bills', 'Invoicing', 'The job’s finished, so the invoice should go. We can set it up to go out from your own software with your wording. Where does it get stuck?', [['Sending them', 'Invoices go out when the job’s marked done. You can check each one first if you like.'], ['Getting paid', 'Polite reminders go out on the days you pick, and stop when they pay.'], ['Matching payments', 'We can line payments up with invoices and leave you the odd ones to check.']]],
    chase: ['sync', 'Chase-ups', 'We can send the follow-up, wait, then try again until there’s an answer. What are you always chasing?', [['Late payers', 'Reminders go out on the days you pick, and stop when they pay.'], ['Quotes', 'Open quotes get a follow-up until it’s a yes or a no.'], ['Missing documents', 'People get asked for what’s missing, and you see who still owes you.']]],
    crm: ['customer', 'CRM', 'New enquiries can go straight into your CRM with the notes and the next step. What’s wrong with it now?', [['Nobody updates it', 'Calls, forms and emails can fill it in, so your team doesn’t have to.'], ['We don’t have one', 'We’d start with what you’ve got, even a spreadsheet, and tell you if you need more.'], ['Leads go cold', 'Each new lead gets a reply and a follow-up date.']]],
    quotes: ['quotes', 'Quotes', 'Quotes can be drafted from your prices and followed up after. You check them before they go. Which bit slows you down?', [['Writing them', 'You get a draft with your prices in it. Fix what you want and send it.'], ['Following up', 'Each open quote gets a follow-up until it’s a yes or a no.'], ['Finding the details', 'Photos, notes and messages for the job can sit in one place.']]],
    bookings: ['times', 'Bookings', 'Customers can pick a free time, get a reminder and move it without ringing you. What causes the most trouble?', [['No-shows', 'Reminders go out before the booking, and people can move it in time for you to fill the gap.'], ['Back and forth', 'They get a link with your free times. They pick one and it’s in the diary.'], ['Changes', 'When a time moves, the diary and the customer both get updated.']]],
    paperwork: ['files', 'Paperwork', 'Forms, receipts and files can be collected, named and put where they belong. What piles up?', [['Receipts and bills', 'They get read and filed for your bookkeeper. You check anything odd.'], ['Customer forms', 'Forms go out, come back and land in the right customer’s file.'], ['Typing it in twice', 'We can pass details between your apps, once we’ve checked what they allow.']]],
    reviews: ['reviews', 'Reviews', 'A thank you and a review link can go out after each job. What happens at the moment?', [['We forget to ask', 'Every finished job gets the same polite ask.'], ['We ask, nobody does', 'One reminder a few days later, then we leave them alone.']]],
    other: ['repairs', 'Something else', 'If you do it the same way every week, there’s a good chance we can take it off you. What sort of job is it?', [['Typing and copying', 'Good one to look at. Details can usually move between apps without typing.'], ['Reports', 'The same report can be put together and in your inbox before you start.'], ['Hard to explain', 'Then tell Rob in your own words. That’s easiest.']]]
  }
  const log = $('.chat-b', chat), opts = $('.chat-o', chat), calm = matchMedia('(prefers-reduced-motion: reduce)')
  let run = 0
  const add = (who, text) => { const p = document.createElement('p'); p.className = who; p.textContent = text; log.append(p); log.scrollTop = log.scrollHeight; return p }
  const say = (text, then, now) => { const id = run; if (now || calm.matches) { add('c-us', text); return then() } const p = add('c-us wait', 'Typing…'); setTimeout(() => { if (id !== run) return; p.className = 'c-us'; p.textContent = text; log.scrollTop = log.scrollHeight; then() }, 750) }
  const choose = list => { opts.replaceChildren(...list.map(([text, go, main]) => { const b = document.createElement(typeof go === 'string' ? 'a' : 'button'); b.textContent = text; if (main) b.className = 'main'; if (typeof go === 'string') b.href = go; else { b.type = 'button'; b.onclick = () => { opts.replaceChildren(); add('c-me', text); go(); log.focus({ preventScroll: true }) } } return b })) ; log.scrollTop = log.scrollHeight }
  const open = (key, now) => {
    run++; log.replaceChildren(); opts.replaceChildren()
    const [icon, name, first, picks] = jobs[key]
    $('.chat-h img', chat).src = '/scene/icon-' + icon + '.webp'; $('.chat-h b', chat).textContent = name
    $$('.bubs a').forEach(a => a.setAttribute('aria-pressed', a.dataset.chat === key))
    const end = (note, main) => choose([...main, ['Text this to Rob', sms(note), true], ['Email it', mail(name + ' at our office', note)]])
    say(first, () => choose(picks.map(([pick, reply]) => [pick, () => say(reply, () => {
      if (key === 'phones') return say('It’s A$5,000 to set up and A$1,500 a month, ex GST. First 7 days free. You can ring it from this page and hear it.', () => end('Hi Rob, we want the phones sorted: ' + pick.toLowerCase() + '. Can we talk?', [['Ring the demo', '#talk']]))
      say('How long does it take your office each week?', () => choose(HOURS.map(([text, h]) => [text, () => {
        const c = cost([{ role: key, hours: h, pay: PAY }]), note = 'Hi Rob, we want ' + (key === 'other' ? 'a job' : name === 'CRM' ? 'our CRM' : name.toLowerCase()) + ' sorted: ' + pick.toLowerCase() + '. It takes us ' + (h > 10 ? 'more than 10 hours' : text) + ' a week. What can you do?'
        say(c.short ? 'That’s a small one. We start at A$500 a month in wages, so we’d put it together with another job or two.' : 'Say it’s ' + h + ' hours at A$30 an hour. That’s ' + aud(c.wages) + ' a year in wages. Our fee would be ' + aud(c.fee) + ', so ' + aud(c.keep) + ' stays with you if those hours come off your wage bill.', () => say('First 7 days free. Send this to Rob and you’ll hear back from a person.', () => end(note, [])))
      }])))
    })])), now)
  }
  $$('.bubs a').forEach(a => { a.setAttribute('role', 'button'); a.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); a.click() } }); a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault(); open(a.dataset.chat); if (innerWidth < 760) chat.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' })
  }) })
  chat.hidden = false; open('invoicing', true)
})()
