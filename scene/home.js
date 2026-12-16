// Home page only: the 70% picks and the small pop-ups on the two samples. The scene itself is in site.js.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)')
  const use = $('.use')
  if (use) {
    const buttons = $$('.pick-list button', use), figs = $$('.pick-view figure', use), box = $('.pick-view', use), dl = $('.slabs dl', use)
    buttons.forEach((b, i) => b.addEventListener('click', () => { buttons.forEach((x, j) => x.setAttribute('aria-pressed', i === j)); figs.forEach((f, j) => { f.classList.toggle('on', i === j); f.setAttribute('aria-hidden', i !== j) }) }))
    use.addEventListener('pointermove', e => {
      if (calm.matches || e.pointerType !== 'mouse') return
      const b = box.getBoundingClientRect(), lim = v => Math.max(-1, Math.min(1, v)), x = lim((e.clientX - b.left) / b.width - .5), y = lim((e.clientY - b.top) / b.height - .5)
      box.style.setProperty('--ry', x * 13 + 'deg'); box.style.setProperty('--rx', y * -8 + 'deg'); dl.style.setProperty('--tilt', (e.clientX / innerWidth - .5) * 12 + 'deg')
      $$('.pop', box).forEach(p => { const k = p.classList.contains('b') ? 1.8 : 1; p.style.setProperty('--mx', x * 12 * k + 'px'); p.style.setProperty('--my', y * 8 * k + 'px') })
    })
  }

  // A small pop-up says what just happened when a visitor changes an example.
  const pop = (host, on, icon, title, text) => {
    if (!host) return
    let t = $('.toast', host); if (!t) { t = document.createElement('div'); t.className = 'pop toast'; t.setAttribute('aria-hidden', 'true'); host.append(t) }
    t.innerHTML = '<img alt="" width="40" height="40"><span><b></b><i style="font-style:normal"></i></span>'; $('img', t).src = '/scene/icon-' + icon + '.webp'; $('b', t).textContent = title; $('i', t).textContent = text
    t.classList.remove('on'); void t.offsetWidth; t.classList.toggle('on', on)
  }
  const said = { 'case-open': ['quotes', 'Draft ready', 'Waiting for your OK'], 'case-paid': ['bills', 'Payment in', 'Reminder stopped'], 'case-review': ['calls', 'Over to your team', 'Sam has a question'], 'work-booking-0': ['times', 'Link sent', 'Two times to pick from'], 'work-booking-1': ['times', 'Thursday booked', 'Friday is free again'], 'work-booking-2': ['times', 'Moved to 2 pm', 'Customer told'] }
  document.addEventListener('change', e => { const s = said[e.target.id]; if (s) pop(e.target.closest('.bill,.work-art'), true, ...s) })
})()
