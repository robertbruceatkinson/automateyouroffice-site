#!/usr/bin/env python3
"""Writes live/<slug>/index.html, sitemap.xml, robots.txt and patches live/index.html. Re-runnable."""
import json, re, html
from pathlib import Path

HERE = Path(__file__).resolve().parent
LIVE = HERE.parent
BASE = "https://automateyouroffice.com.au"
TEL, EMAIL = "+61450316345", "rob@automateyouroffice.com.au"
e = lambda s: html.escape(s, quote=True)

trades = json.loads((HERE / "trades.json").read_text())
home = (LIVE / "index.html").read_text()

# strip prior generated blocks so the run is idempotent
home = re.sub(r"<!--seo-start-->.*?<!--seo-end-->\n?", "", home, flags=re.S)
home = re.sub(r"<!--trades-start-->.*?<!--trades-end-->\n?", "", home, flags=re.S)

css = re.search(r"<style>(.*?)</style>", home, re.S).group(1)
fonts = re.search(r'(<link rel="preconnect".*?display=swap">)', home, re.S).group(1)
tail = re.search(r'(<section class="offer">.*?</main>)', home, re.S).group(1)
footer = re.search(r"(<footer>.*?</footer>)", home, re.S).group(1)
bar = re.search(r'(<div class="bar">.*?</div>)', home, re.S).group(1)
hs = '<script>document.documentElement.classList.add("js")</script>'
rvs = re.search(r'(<script id="rv">.*?</script>)', home, re.S).group(1)
tm = "Names are the makers' trademarks. I'm not affiliated with them."

EXTRA = """
.tp h1{max-width:20ch;font-size:clamp(32px,6.4vw,58px)}
.crumb{font-size:15px;color:var(--mute);padding:0 0 4px}
.crumb a{display:inline-block;padding:12px 0;min-height:44px}
.faq div{padding:18px 0;border-top:1px solid var(--line)}
.faq div:last-child{border-bottom:1px solid var(--line)}
.faq h3{font-size:21px;margin:0 0 6px}
.faq p{margin:0}
"""


# Lucide icons (ISC licence, lucide.dev), 24px grid, stroke drawn by CSS
ICONS = {
 "receipt": '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
 "calendar-check": '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
 "repeat": '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
 "bar-chart": '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
 "inbox": '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
 "zap": '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
 "file-text": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
 "user-plus": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
 "bell": '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
 "clipboard-list": '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
 "message-circle": '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
 "mail": '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
 "phone": '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
 "map-pin": '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
 "layers": '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
 "check-circle": '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
 "clock": '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
 "users": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 "wrench": '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
 "folder": '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
 "send": '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
 "credit-card": '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
 "database": '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
 "shield": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
}
# first match wins; order matters
RULES = [
 (r"invoice|arrears|payment|rent |paid|billing|debt|fee|refund|quote|estimate|proposal|pricing", "receipt"),
 (r"book|appointment|recall|inspection|schedul|calendar|class|waitlist|visit|reminder|interview|diary|roster", "calendar-check"),
 (r"report|dashboard|summary|numbers|stats|tracking|kpi|pipeline|forecast", "bar-chart"),
 (r"inbox|email|enquir|reply|replies|message|sms|chat|question|review", "inbox"),
 (r"onboard|new starter|new client|intake|sign.?up|welcome|lead|applicant|candidate", "user-plus"),
 (r"document|form|paperwork|contract|certificate|compliance|report pack|lodg|bas|tax|return|will|file", "file-text"),
 (r"chas|overdue|outstanding|missing|follow|nudge|update|notif|status|alert", "bell"),
 (r"data|retype|twice|two systems|spreadsheet|sync|stock|inventory|order|move", "repeat"),
 (r"repair|maintenance|job|work order|site|install|service|warranty", "wrench"),
 (r"staff|team|member|client|customer|tenant|owner|student|patient", "users"),
 (r"task|checklist|handover|list|process|track", "clipboard-list"),
]
GEN = ["zap", "clipboard-list", "check-circle", "send", "clock", "folder"]

def svg(name):
    return f'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{ICONS[name]}</svg>'

def pick(title, i):
    s = title.lower() + " "
    for rx, ic in RULES:
        if re.search(rx, s):
            return ic
    return GEN[i % len(GEN)]

def decorate(h):
    """Idempotent: add icons to list items, steps and buttons."""
    def li(m):
        ul, items = m.group(1), m.group(2)
        n = [0]
        def one(mm):
            title = re.sub(r"<[^>]+>", "", mm.group(1)); i = n[0]; n[0] += 1
            return f'<li><i class="ic">{svg(pick(title, i))}</i>{mm.group(1)}<span>'
        return f'<ul class="{ul}">' + re.sub(r"<li>((?:(?!</?li>|<span>|<i ).)*?)<span>", one, items) + "</ul>"
    h = re.sub(r'<ul class="(jobs|caps)">(.*?)</ul>', li, h, flags=re.S)
    steps = iter(["phone", "map-pin", "layers"])
    h = re.sub(r"<h3>(?!<svg)(A phone chat|I come to you|A bit at a time)</h3>", lambda m: f"<h3>{svg(next(steps))}{m.group(1)}</h3>", h)
    h = re.sub(r'(<a class="btn[^"]*" href="sms:[^"]*">)(?!<svg)', lambda m: m.group(1) + svg("message-circle"), h)
    h = re.sub(r'(<a class="btn[^"]*" href="mailto:[^"]*">)(?!<svg)', lambda m: m.group(1) + svg("mail"), h)
    return h

def mark2(s):
    w = s.split(" ")
    return " ".join(w[:-2]) + (" " if len(w) > 2 else "") + "<mark>" + " ".join(w[-2:]) + "</mark>"

def pro(url):
    return {"@context": "https://schema.org", "@type": "ProfessionalService", "name": "Rob Atkinson",
            "url": url, "telephone": TEL, "email": EMAIL,
            "areaServed": {"@type": "AdministrativeArea", "name": "Brisbane QLD"},
            "address": {"@type": "PostalAddress", "addressLocality": "Brisbane", "addressRegion": "QLD", "addressCountry": "AU"}}

def ld(o):
    return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False).replace("</", "<\\/") + "</script>"

def meta(title, desc, url):
    return (f'<link rel="canonical" href="{url}">\n<meta property="og:type" content="website">\n'
            f'<meta property="og:site_name" content="Rob Atkinson">\n<meta property="og:locale" content="en_AU">\n'
            f'<meta property="og:title" content="{e(title)}">\n<meta property="og:description" content="{e(desc)}">\n'
            f'<meta property="og:url" content="{url}">\n<meta name="twitter:card" content="summary">\n'
            f'<meta name="twitter:title" content="{e(title)}">\n<meta name="twitter:description" content="{e(desc)}">\n')

def chips(items):
    return "".join(f"<li>{e(i)}</li>" for i in items)

def page(t):
    n = t["name"].lower()
    url = f"{BASE}/{t['slug']}/"
    jobs = "".join(f"<li>{e(a)}<span>{e(b)}</span></li>" for a, b in t["jobs"])
    caps = "".join(f"<li>{e(a)}<span>{e(b)}</span></li>" for a, b in t["caps"])
    faq = "".join(f"<div><h3>{e(q)}</h3><p>{e(a)}</p></div>" for q, a in t["faqs"])
    schema = [pro(url),
              {"@context": "https://schema.org", "@type": "FAQPage",
               "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in t["faqs"]]},
              {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                  {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"},
                  {"@type": "ListItem", "position": 2, "name": t["name"], "item": url}]}]
    return f"""<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(t['title'])}</title>
<link rel="icon" href="data:,">
<meta name="theme-color" content="#ffffff">
{hs}
<meta name="description" content="{e(t['desc'])}">
{meta(t['title'], t['desc'], url)}<style>{css}{EXTRA}</style>
{fonts}
{chr(10).join(ld(s) for s in schema)}
</head>
<body class="tp">
<a class="skip" href="#main">Skip to content</a>
<div class="wrap">
 <header class="top"><span>Rob Atkinson</span><a href="tel:0450316345">0450 316 345</a></header>
 <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <span aria-current="page">{e(t['name'])}</span></nav>
 <main id="main">

 <section class="hero" id="top">
  <div class="card"><div class="job" aria-hidden="true"><span>Job:</span><i></i></div><div class="in">
  <figure class="me"><img src="/rob.jpg" width="610" height="620" alt="Rob Atkinson smiling, in a black polo shirt" fetchpriority="high" decoding="async"><a class="vid" href="https://www.loom.com/share/d2563489e7fe4360ad238474a9686ac4" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4Z"/></svg>Watch my short video</a></figure>
  <h1>{mark2(e(t['h1']))}</h1>
  <p class="lede">{e(t['lede'])}</p>
  <div class="btns">
   <a class="btn p" href="sms:0450316345">Text Rob on 0450 316 345</a>
  </div></div></div>
  <p class="tel"><a href="tel:0450316345">Prefer to talk? Call 0450 316 345</a> or <a href="mailto:{EMAIL}">email me</a></p>
 </section>

 <section>
  <h2>Where the time goes for {e(n)}</h2>
  <ul class="jobs">{jobs}</ul>
 </section>

 <section>
  <h2>What I can set up for {e(n)}</h2>
  <ul class="caps">{caps}</ul>
 </section>

 <section>
  <h2>Works with what you already use</h2>
  <div class="grp"><h3>Used by {e(n)}</h3><ul class="chips">{chips(t['software'])}</ul></div>
  <div class="grp"><h3>Everyday tools</h3><ul class="chips">{chips(t['common'])}</ul></div>
    <p class="note">If it has a login, I can usually connect to it. Not on the list? Text me and ask.</p>
  <p class="tm">{e(tm)}</p>
 </section>

 <section class="faq">
  <h2>Questions {e(n)} ask me</h2>
  {faq}
 </section>

 {tail}

{footer}
</div>
{bar}
{rvs}
</body>
</html>
"""

for t in trades:
    d = LIVE / t["slug"]
    d.mkdir(exist_ok=True)
    (d / "index.html").write_text(decorate(page(t)))

# home: SEO block in head, trades section before the offer
seo = ("<!--seo-start-->\n" + meta("Rob Atkinson | Fix the office job you hate most",
       "Rob Atkinson, Brisbane. I automate the job your office hates most. First fortnight free for two firms. Text 0450 316 345.", BASE + "/")
       + ld(pro(BASE + "/")) + "\n<!--seo-end-->\n")
home = home.replace("</head>", seo + "</head>", 1)
links = "".join(f'<li><a href="/{t["slug"]}/">{e(t["name"])}</a></li>' for t in trades)
sec = ('<!--trades-start-->\n <section>\n  <h2>Who I work with</h2>\n'
       ''
       f'  <ul class="caps">{links}</ul>\n </section>\n<!--trades-end-->\n')
home = home.replace(' <section class="offer">', sec + ' <section class="offer">', 1)
(LIVE / "index.html").write_text(decorate(home))

urls = [BASE + "/"] + [f"{BASE}/{t['slug']}/" for t in trades]
(LIVE / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"<url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n")
(LIVE / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n")
print("pages", len(trades), "urls", len(urls))
