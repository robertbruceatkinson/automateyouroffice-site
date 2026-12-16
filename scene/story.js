// Examples page: one missed call, start to finish. Tap a step, a screen button or a time. Works with reduced motion on and without 3D.
(() => {
  const st = document.querySelector('#story'); if (!st) return
  const $ = s => st.querySelector(s), $$ = s => [...st.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)')
  const strip = $('.st-strip'), pic = $('.st-pic'), steps = $$('.st-steps button'), say = $('.st-say'), next = $('#st-next'), tabs = $$('.of-nav button')
  const DAY = { thu: ['Thu', 'Thursday', '10 am', 'Thursday 11:05 am', '1 pm'], fri: ['Fri', 'Friday', '2 pm', 'Friday 3:05 pm', '4 pm'] }
  const STEPS = [
    { time: '3:10 pm', room: 0, phone: 'call', tab: 'in', say: 'Dana rings about a leaking tap. Tom is on a job and Mel is writing a quote.', who: ['Ringing about her kitchen tap', 'Fitting a hot water system', 'Writing a bathroom quote'] },
    { time: '3:11 pm', room: 0, phone: 'text', tab: 'in', say: 'Dana gets a text straight away. Tom stays on the tools and Mel stays on her quote.', who: ['Choosing a time by text', 'Still on the tools', 'Still on the quote'] },
    { time: '3:12 pm', room: 2, phone: 'ok', tab: 'cal', say: 'Dana picks DAY at HOUR. The job goes into the calendar and the other time opens up again.', who: ['Booked in, back to her afternoon', 'Finishing the hot water system', 'Sending the bathroom quote'] },
    { time: '3:15 pm', room: 2, phone: 'lock', tab: 'in', say: 'Mel sees the whole booking in one look. Tom has the address on his phone.', who: ['Out for a walk', 'Checking the address for DAY', 'Quote sent, booking checked'] },
    { time: 'DONE', room: 0, phone: 'job', tab: 'bill', next: 'Start again', say: 'Tom fixes the tap and taps Done. The invoice is written, ready for Mel to check and send.', who: ['Enjoying a tap that works', 'Done here, next job at DNEXT', 'Off to Kit’s sports day'] }
  ]
  let at = 0, pick = 'thu', sent = false, d3 = null, seen = false
  const fill = t => { const d = DAY[pick]; return t.replace('DAY', d[1]).replace('HOUR', d[2]).replace('DONE', d[3]).replace('DNEXT', d[4]) }
  const tab = k => { tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === k)); $$('.of-v').forEach(v => { const on = v.dataset.v === k; v.classList.toggle('on', on); v.inert = !on }) }
  const show = n => {
    const s = STEPS[n]; at = n; st.dataset.at = n; st.dataset.room = s.room; if (n < 4) sent = false
    steps.forEach((b, i) => { i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); b.classList.toggle('done', i < n) })
    $$('[data-at-least]').forEach(e => { e.hidden = n < +e.dataset.atLeast || (e.dataset.atMost && n > +e.dataset.atMost) })
    $$('[data-day]').forEach(e => { if (e.dataset.day !== pick) e.hidden = true })
    $$('[data-fill]').forEach(e => { e.textContent = fill(e.dataset.fill) })
    $$('.hs-v').forEach(v => { const on = v.dataset.v === s.phone; v.classList.toggle('on', on); v.inert = !on })
    $('.hs-bar').classList.toggle('dark', ['call', 'lock'].includes(s.phone)); $('#hs-who').textContent = n > 2 ? 'Tom’s phone' : 'Dana’s phone'
    $('.st-time').textContent = fill(s.time); $('.hs-time').textContent = fill(s.time).replace(/^\w+day /, '').replace(/ [ap]m/, ''); say.textContent = fill(s.say); next.textContent = s.next || 'Next'
    $$('.st-people p').forEach((p, i) => { p.textContent = fill(s.who[i]) })
    tab(s.tab); tabs.forEach(b => b.querySelector('.dot').classList.toggle('on', n > 0 && b.dataset.tab === s.tab)); bill()
    if (d3) d3.go(n, calm.matches ? 1 : 1900); else pic.src = '/scene/story-' + n + '.webp'
  }
  const bill = () => { $('.paper').classList.toggle('sent', sent); const b = $('#st-send'); b.textContent = sent ? 'Sent to Dana' : 'Send the invoice'; b.disabled = sent }
  steps.forEach((b, i) => b.addEventListener('click', () => show(i)))
  tabs.forEach(b => b.addEventListener('click', () => tab(b.dataset.tab)))
  $$('[data-go]').forEach(b => b.addEventListener('click', () => show(+b.dataset.go)))
  $$('[data-pick]').forEach(b => b.addEventListener('click', () => { pick = b.dataset.pick; show(2) }))
  $('#st-send').addEventListener('click', () => { sent = true; bill(); say.textContent = 'Invoice sent. Dana has it on her phone, and Mel is off to Kit’s sports day.' })
  next.addEventListener('click', () => { if (at === 4) pick = 'thu'; show((at + 1) % 5) })
  show(0)

  // The moving 3D version loads after the page is ready. The still pictures tell the same story without it.
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (d3) d3.run(seen) }, { threshold: .15 }).observe($('.st-view'))
  const can = () => { if (calm.matches || navigator.connection?.saveData || (navigator.deviceMemory || 8) < 3) return false; try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }
  const load = () => {
    if (!can()) return
    import('/scene/story3d.js').then(async m => {
      const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); pic.after(c); const d = await m.mount(c)
      d3 = d; d.go(at, 1); d.run(seen); c.addEventListener('webglcontextlost', () => { d3 = null; st.classList.remove('is-3d'); show(at) }); requestAnimationFrame(() => st.classList.add('is-3d'))
    }).catch(() => { d3 = null })
  }
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200)); document.readyState === 'complete' ? idle(load) : addEventListener('load', () => idle(load))
  $('.st-view').addEventListener('pointermove', e => { if (calm.matches || !d3 || e.pointerType !== 'mouse') return; const b = strip.getBoundingClientRect(); d3.look(((e.clientX - b.left) / b.width - .5) * .3) })
  $('.st-view').addEventListener('pointerleave', () => { if (d3) d3.look(0) })
})()
