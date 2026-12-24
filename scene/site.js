// Every page: scene player, gliding in on scroll, and text threads that send themselves. Nothing here hides words, and everything works without it.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), BEAT = 3400
  const see = (el, fn, o = {}) => new IntersectionObserver(e => fn(e[e.length - 1].isIntersecting), { threshold: .3, ...o }).observe(el)

  // A scene: plays once when it comes into view, then rests. Tapping a step takes over.
  for (const day of $$('.day[data-scene]')) {
    const view = $('.scene-view', day), pic = $('.day-pic', day), time = $('.day-time', day), steps = $$('[data-step]', day), play = $('.day-play', day), still = day.dataset.still, LAST = steps.length - 1
    // data-open: start on the last picture (home), then play the day from the top
    let opening = 'open' in day.dataset, at = opening ? LAST : 0, d3 = null, timer = 0, seen = false, started = false, ready = false, left = BEAT, since = 0
    day.style.setProperty('--beat', BEAT + 'ms')
    const show = (n, ms) => {
      at = n; day.dataset.at = n; time.textContent = steps[n].dataset.time; steps.forEach((b, i) => b.setAttribute('aria-pressed', i === n))
      if (d3) d3.go(n, calm.matches ? 1 : ms || 1700); else { pic.removeAttribute('srcset'); pic.src = '/scene/' + still + '-' + n + '.webp' }
    }
    const arm = ms => { clearTimeout(timer); left = ms; since = performance.now(); timer = setTimeout(next, ms) }
    const halt = () => { clearTimeout(timer); timer = 0; day.classList.remove('playing'); play.setAttribute('aria-label', 'Play again') }
    const next = () => { if (opening) { opening = false; show(0, 1400); return arm(BEAT) } if (at < LAST) { show(at + 1); arm(BEAT) } if (at === LAST) halt() }
    const run = () => { day.classList.add('playing'); play.setAttribute('aria-label', 'Pause'); arm(BEAT) }
    const begin = () => { if (started || !seen || calm.matches) return; started = true; run() }
    const go = () => { ready = true; begin() }
    steps.forEach((b, i) => b.addEventListener('click', () => { started = true; opening = false; halt(); show(i) }))
    play.addEventListener('click', () => { started = true; opening = false; if (day.classList.contains('playing')) return halt(); if (at === LAST) show(0, 1400); run() })
    see(view, v => {
      seen = v; day.classList.toggle('off-screen', !v); if (d3) d3.run(v)
      if (v) { if (day.classList.contains('playing') && !timer) arm(left); else if (ready) begin(); if (want3d) want3d() }
      else if (timer) { clearTimeout(timer); timer = 0; left = Math.max(400, left - (performance.now() - since)) }
    }, { threshold: .2 })

    // The moving version loads after the page is ready and only once the scene is on screen. The still pictures show the same steps without it.
    let want3d = null
    const can = () => { if (calm.matches || navigator.connection?.saveData || (navigator.deviceMemory || 8) < 3) return false; try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }
    const load = () => {
      if (!can()) return go()
      want3d = () => {
        want3d = null; const late = setTimeout(go, 3500)
        import('/scene/' + day.dataset.scene + '3d.js').then(async m => {
          const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); pic.after(c)
          d3 = await m.mount(c); d3.go(at, 1); d3.run(seen); c.addEventListener('webglcontextlost', () => { d3 = null; day.classList.remove('is-3d'); show(at) })
          requestAnimationFrame(() => { day.classList.add('is-3d'); clearTimeout(late); go() })
        }).catch(() => { d3 = null; clearTimeout(late); go() })
      }
      if (seen) want3d()
    }
    const idle = window.requestIdleCallback || (f => setTimeout(f, 200))
    document.readyState === 'complete' ? idle(load) : addEventListener('load', () => idle(load))

    // Turn it with the mouse or a sideways drag.
    let drag = null, turn = 0, pops = $$('.pop', day), mx = 0, my = 0, frame = 0
    const lean = () => { frame = 0; if (d3) d3.look(mx * .34 + turn); pops.forEach(p => { const k = p.classList.contains('b') ? 1.8 : 1; p.style.setProperty('--mx', mx * 9 * k + 'px'); p.style.setProperty('--my', my * 6 * k + 'px') }) }
    const look = (x, y) => { if (calm.matches) return; mx = x; my = y; frame ||= requestAnimationFrame(lean) }
    view.addEventListener('pointerdown', e => { drag = { x: e.clientX, t: turn } })
    addEventListener('pointerup', () => { drag = null }); addEventListener('pointercancel', () => { drag = null })
    view.addEventListener('pointermove', e => { const b = view.getBoundingClientRect(), m = e.pointerType === 'mouse'; if (drag) turn = Math.max(-.9, Math.min(.9, drag.t + (e.clientX - drag.x) / b.width * 2.4)); look(m ? (e.clientX - b.left) / b.width - .5 : 0, m ? (e.clientY - b.top) / b.height - .5 : 0) })
    view.addEventListener('pointerleave', () => { turn = 0; look(0, 0) })
  }

  if (!('IntersectionObserver' in window)) return

  // Icons, numbers and threads play once, the first time they are seen.
  $$('.choose,.irow,.flow,.pm').forEach(l => [...l.children].forEach((c, i) => c.style.setProperty('--i', i)))
  $$('main .use,main .job-list,main section:has(>.irow),main .flow,main .final').forEach(el => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('seen'); o.disconnect() } }, { threshold: .2 }); o.observe(el) })
  $$('.pm').forEach(el => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('sent'); o.disconnect() } }, { threshold: .35 }); o.observe(el) })

  // Glide in on scroll, once each. Only things still below the screen are offset, so nothing already on screen can jump.
  if (calm.matches) return
  const wait = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { wait.unobserve(e.target); e.target.classList.add('rise-in'); setTimeout(() => e.target.classList.remove('rise', 'rise-in'), 1200) } }), { rootMargin: '99999px 0px 0px 0px' })
  const start = () => {
    const fold = innerHeight, picks = []
    for (const s of $$('main > section:not(.hero)')) {
      if (s.offsetParent === null) continue
      for (const c of s.children) { const rows = c.matches('ul,ol,dl,.grps,.pick-list,.duo,.hgrid') && c.children.length < 13 ? [...c.children] : [c]; rows.forEach((r, i) => picks.push([r, Math.min(i, 4)])) }
    }
    const below = picks.map(([r]) => r.getBoundingClientRect().top > fold)
    picks.forEach(([r, i], n) => { if (!below[n]) return; r.style.setProperty('--d', i); r.classList.add('rise'); wait.observe(r) })
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start()
})()
