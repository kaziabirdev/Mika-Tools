#!/usr/bin/env python3
"""Generate Mika Tools tool pages, homepage data and sitemap from scripts/tools.json.
Run from repo root:  python3 scripts/generate.py
"""
import html
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://kaziabirdev.github.io/Mika-Tools"
tools = json.loads((ROOT / "scripts" / "tools.json").read_text(encoding="utf-8"))
assert len(tools) == 55, len(tools)
assert len({t["slug"] for t in tools}) == 55

# Homepage data
(ROOT / "assets" / "tools-data.js").write_text(
    "window.MIKA_TOOLS = " + json.dumps(tools, ensure_ascii=False) + ";\n", encoding="utf-8")

MODULES = ["tools-image.js", "tools-text.js", "tools-calc.js", "tools-dev.js", "tools-extra.js"]

def esc(s):
    return html.escape(s, quote=True)

def href(t, prefix=""):
    return prefix + t.get("href", f"tools/{t['slug']}.html")

for t in tools:
    if "href" in t:
        continue
    related = [x for x in tools if x["category"] == t["category"] and x["slug"] != t["slug"]][:6]
    related_html = "\n".join(
        f'          <a class="card" href="{esc(href(x, "../"))}"><div class="icon" data-cat="{esc(x["category"])}" aria-hidden="true" data-icon="{esc(x["icon"])}"></div>'
        f'<h3>{esc(x["title"])}</h3><p>{esc(x["desc"])}</p></a>'
        for x in related)
    scripts = "\n".join(f'  <script src="../assets/{m}" defer></script>' for m in MODULES)
    title_json = json.dumps(t['title'] + ' | Mika Tools')
    desc_json = json.dumps(t['desc'])
    slug = t['slug']
    howto = {
        'Image & Graphics': 'Upload an image by clicking the drop area, dragging a file in, or pasting from your clipboard.',
        'Text Tools': 'Type or paste your text into the input box.',
        'Calculators': 'Enter your numbers in the fields — results calculate live.',
        'Developer Tools': 'Paste your code or text into the input box.',
        'Trending Now': 'Enter your text or choose your options to get started.',
    }.get(t['category'], 'Enter your input to get started.')
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{esc(t['title'])} — Free Online Tool | Mika Tools</title>
  <meta name="description" content="{esc(t['desc'])} Free, private, runs entirely in your browser.">
  <link rel="canonical" href="{SITE}/tools/{t['slug']}.html">
  <meta property="og:title" content="{esc(t['title'])} | Mika Tools">
  <meta property="og:description" content="{esc(t['desc'])}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="{SITE}/tools/{t['slug']}.html">
  <meta name="twitter:card" content="summary">
  <meta name="theme-color" content="#07070c">
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  <link rel="manifest" href="../manifest.webmanifest">
  <link rel="stylesheet" href="../assets/style.css">
  <script type="application/ld+json">{{"@context":"https://schema.org","@type":"WebApplication","name":{title_json},"description":{desc_json},"url":"{SITE}/tools/{slug}.html","applicationCategory":"UtilitiesApplication","operatingSystem":"Any","offers":{{"@type":"Offer","price":"0","priceCurrency":"USD"}}}}</script>
</head>
<body data-sw="../sw.js">
  <a class="skip-link" href="#app">Skip to tool</a>
  <header class="site-header">
    <div class="container nav">
      <a class="logo" href="../index.html"><img class="logo-mark" src="../assets/logo.svg" alt="" width="34" height="34"> Mika<span>Tools</span></a>
      <nav class="nav-links" aria-label="Main">
        <a href="../index.html">Home</a>
        <a href="../index.html#tools">All Tools</a>
        <a class="bmc-btn" href="https://buymeacoffee.com/mika_ai" target="_blank" rel="noopener">Buy me a coffee</a>
      </nav>
    </div>
  </header>
  <main class="container">
    <div class="tool-hero">
      <p class="breadcrumb"><a href="../index.html">Home</a> / <a href="../index.html#tools">{esc(t['category'])}</a> / {esc(t['title'])}</p>
      <h1><span class="tool-title-icon" aria-hidden="true" data-icon="{esc(t['icon'])}"></span><span data-en="{esc(t['title'])}" data-bn="{esc(t.get('bnTitle', t['title']))}">{esc(t['title'])}</span></h1>
      <p class="desc" data-en="{esc(t['desc'])} Everything runs locally in your browser — your files and text are not uploaded." data-bn="{esc(t.get('bnDesc', t['desc']))} সবকিছু আপনার ব্রাউজারেই চলে — ফাইল বা লেখা আপলোড হয় না।">{esc(t['desc'])} Everything runs locally in your browser — your files and text are not uploaded.</p>
      <div class="toolbar"><button type="button" class="btn btn-ghost" id="fav-btn" aria-pressed="false"><span data-icon="star"></span><span>Add to favorites</span></button></div>
    </div>
    <section class="tool-card" id="app" data-tool="{esc(t['slug'])}" aria-label="{esc(t['title'])} tool"></section>
    <section class="prose" aria-label="About this tool">
      <h2>How to use {esc(t['title'])}</h2>
      <ol>
        <li>{howto}</li>
        <li>Adjust the options — most tools update live as you type or change settings.</li>
        <li>Copy the result or download it. Nothing you enter is uploaded; processing happens on your device.</li>
      </ol>
      <h2>Features</h2>
      <ul>
        <li>Free, with no sign-up, ads or CAPTCHA.</li>
        <li>Private: 100% client-side processing in your browser.</li>
        <li>Works on mobile and desktop, and offline after your first visit.</li>
      </ul>
      <h2>FAQ</h2>
      <p><strong>Is {esc(t['title'])} free?</strong><br>Yes — every Mika Tools utility is completely free.</p>
      <p><strong>Are my files or text uploaded?</strong><br>No. This tool runs entirely in your browser; your data stays on your device.</p>
      <p><strong>Does it work on my phone?</strong><br>Yes, the layout is fully responsive and touch-friendly.</p>
    </section>
    <section class="related" aria-label="Related tools">
      <h2 class="category-header">More {esc(t['category'])}</h2>
      <div class="grid">
{related_html}
      </div>
    </section>
  </main>
  <footer class="site-footer">
    <div class="container">
      <p class="footer-logo"><img src="../assets/logo.svg" alt="" width="28" height="28">Mika<span style="background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent">Tools</span></p>
      <p>© 2026 Mika Tools by Kazi Abir. Tools run in your browser; your data stays on your device.</p>
      <p><a href="../privacy.html">Privacy Policy</a> · <a href="../terms.html">Terms of Use</a> · <a href="../index.html#tools">All Tools</a></p>
    </div>
  </footer>
  <script src="../assets/icons.js" defer></script>
  <script src="../assets/tools-data.js" defer></script>
  <script src="../assets/i18n.js" defer></script>
  <script src="../assets/core.js" defer></script>
{scripts}
</body>
</html>
"""
    (ROOT / "tools" / f"{t['slug']}.html").write_text(page, encoding="utf-8")

urls = [f"{SITE}/", f"{SITE}/qrcode.html", f"{SITE}/password.html",
        f"{SITE}/privacy.html", f"{SITE}/terms.html"]
urls += [f"{SITE}/tools/{t['slug']}.html" for t in tools if "href" not in t]
sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
sitemap += [f"  <url><loc>{u}</loc></url>" for u in urls]
sitemap.append("</urlset>")
(ROOT / "sitemap.xml").write_text("\n".join(sitemap) + "\n", encoding="utf-8")
print(f"Generated {len(tools) - 2} tool pages, tools-data.js, sitemap.xml ({len(urls)} URLs)")
