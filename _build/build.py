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
  <h1>{e(t['h1'])}</h1>
  <p class="lede">{e(t['lede'])}</p>
  <div class="btns">
   <a class="btn p" href="sms:0450316345">Text Rob on 0450 316 345</a>
  </div></div></div>
  <p class="tel"><a href="tel:0450316345">Prefer to talk? Call 0450 316 345</a> or <a href="mailto:{EMAIL}">email me</a></p>
 </section>

 <section>
  <h2>Where the time goes for {e(n)}</h2>
  <p>{e(t['pain'])}</p>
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
  <p class="note">If your software has a login, I can usually connect to it. Not on the list? Text me and ask.</p>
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
</body>
</html>
"""

for t in trades:
    d = LIVE / t["slug"]
    d.mkdir(exist_ok=True)
    (d / "index.html").write_text(page(t))

# home: SEO block in head, trades section before the offer
seo = ("<!--seo-start-->\n" + meta("Rob Atkinson | Fix the office job you hate most",
       "Rob Atkinson, Brisbane. I automate the job your office hates most. First fortnight free for two firms. Text 0450 316 345.", BASE + "/")
       + ld(pro(BASE + "/")) + "\n<!--seo-end-->\n")
home = home.replace("</head>", seo + "</head>", 1)
links = "".join(f'<li><a href="/{t["slug"]}/">{e(t["name"])}</a></li>' for t in trades)
sec = ('<!--trades-start-->\n <section>\n  <h2>Who I work with</h2>\n'
       '  <p>Pick your trade to see the jobs I look for and the software I can work with.</p>\n'
       f'  <ul class="caps">{links}</ul>\n </section>\n<!--trades-end-->\n')
home = home.replace(' <section class="offer">', sec + ' <section class="offer">', 1)
(LIVE / "index.html").write_text(home)

urls = [BASE + "/"] + [f"{BASE}/{t['slug']}/" for t in trades]
(LIVE / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"<url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n")
(LIVE / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n")
print("pages", len(trades), "urls", len(urls))
