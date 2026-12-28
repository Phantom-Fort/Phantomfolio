#!/usr/bin/env python3
"""Turn posts/*.md into blog/ pages. Runs on every deploy; see "Writing a post" in README.md.

Needs: pip install markdown==3.7
"""
import html
import re
import shutil
import sys
from datetime import date
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "posts"
OUT = ROOT / "blog"
SITE = "https://phantom-fort.github.io/Phantomfolio"
INDEX_TITLE = "Blog"
INDEX_INTRO = "Lab write-ups and notes on security work."


def esc(text):
    return html.escape(text, quote=True)


def read_post(path):
    match = re.match(r"---\n(.*?)\n---\n(.*)", path.read_text(encoding="utf-8").replace("\r\n", "\n"), re.S)
    if not match:
        sys.exit(f"{path.name}: must start with a --- block holding title, date and summary")
    meta = {}
    for line in match[1].splitlines():
        key, sep, value = line.partition(":")
        if sep:
            meta[key.strip().lower()] = value.strip()
    for key in ("title", "date", "summary"):
        if not meta.get(key):
            sys.exit(f"{path.name}: '{key}:' is missing from the top block")
    try:
        meta["date"] = date.fromisoformat(meta["date"])
    except ValueError:
        sys.exit(f"{path.name}: date must look like 2026-12-28")
    if meta.get("notion") and not meta["notion"].startswith("https://"):
        sys.exit(f"{path.name}: notion must be a full https:// link")
    meta["slug"] = path.stem
    meta["body"] = render_body(path.name, match[2])
    return meta


def render_body(name, text):
    body = markdown.markdown(text, extensions=["fenced_code", "tables", "sane_lists"])

    # Images are written as images/<post>/01.webp, so they also show on github.com.
    def image(match):
        attrs = dict(re.findall(r'(\w+)="([^"]*)"', match[0]))
        src = attrs.get("src", "")
        if not src.startswith("https://"):
            if not (POSTS / src).is_file():
                sys.exit(f"{name}: image not found: posts/{src}")
            src = "../../posts/" + src
        title = attrs.get("title", "")
        caption = f"<figcaption>{title}</figcaption>" if title else ""
        return (f'<figure><a href="{src}" target="_blank" rel="noopener">'
                f'<img src="{src}" alt="{attrs.get("alt", "")}" loading="lazy"></a>{caption}</figure>')

    body = re.sub(r"<img [^>]*>", image, body)
    # A paragraph that holds only images becomes one figure, or a grid of them.
    def group(match):
        many = match[1].count("<figure>") > 1
        return f'<div class="shots">{match[1]}</div>' if many else match[1]

    body = re.sub(r"<p>((?:\s*<figure>(?:(?!</figure>).)*</figure>\s*)+)</p>", group, body, flags=re.S)
    return re.sub(r"(<table>.*?</table>)", r'<div class="table-scroll">\1</div>', body, flags=re.S)


def page(depth, path, title, description, main):
    up = "../" * depth
    # The favicon and fonts are read from index.html so the two never drift apart.
    home = (ROOT / "index.html").read_text(encoding="utf-8")
    shared = "\n  ".join(re.findall(r'<link rel="(?:icon|preconnect)"[^>]*>|<link href="https://fonts[^>]*>', home))
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)} — Ayomiposi Ayoola</title>
  <meta name="description" content="{esc(description)}">
  <meta name="theme-color" content="#07080a">
  <link rel="canonical" href="{SITE}/{path}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:url" content="{SITE}/{path}">
  <meta property="og:image" content="{SITE}/assets/portrait.jpg">
  {shared}
  <link rel="stylesheet" href="{up}css/styles.css">
  <link rel="stylesheet" href="{up}css/blog.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="grain" aria-hidden="true"></div>
  <header class="nav scrolled">
    <div class="nav-inner">
      <a class="brand" href="{up}" aria-label="Ayomiposi Ayoola — home">
        <span class="brand-mark" aria-hidden="true">A</span>
        <span class="brand-text">
          <span class="brand-name">Ayomiposi Ayoola</span>
          <span class="brand-sub">Security Engineer</span>
        </span>
      </a>
      <nav class="blog-nav" aria-label="Primary">
        <a href="{up}">Portfolio</a>
        <a href="{up}blog/">Blog</a>
      </nav>
    </div>
  </header>
  <main class="wrap blog" id="main">
{main}
  </main>
  <footer class="footer">
    <div class="wrap footer-inner">
      <p>© {date.today().year} Ayomiposi Ayoola · Security Engineer</p>
      <a class="back-top" href="#main">Back to top <span aria-hidden="true">↑</span></a>
    </div>
  </footer>
</body>
</html>
"""


def when(day):
    return f'<time datetime="{day.isoformat()}">{day.day} {day.strftime("%b %Y")}</time>'


def main():
    posts = [read_post(p) for p in sorted(POSTS.glob("*.md"))]
    posts = [p for p in posts if p.get("draft", "").lower() != "true"]
    posts.sort(key=lambda p: p["date"], reverse=True)

    shutil.rmtree(OUT, ignore_errors=True)
    OUT.mkdir()
    items = []
    for p in posts:
        items.append(f"""      <li><a href="{p['slug']}/">
        {when(p['date'])}
        <h2>{esc(p['title'])}</h2>
        <p>{esc(p['summary'])}</p>
      </a></li>""")
        notion = (f'<a class="btn btn-line" href="{esc(p["notion"])}" target="_blank" rel="noopener">'
                  'View on Notion <span aria-hidden="true">↗</span></a>') if p.get("notion") else ""
        article = f"""    <article>
      <header class="post-head">
        <a class="post-back" href="../">← All posts</a>
        <h1>{esc(p['title'])}</h1>
        <p class="post-summary">{esc(p['summary'])}</p>
        <div class="post-meta">{when(p['date'])}{notion}</div>
      </header>
      <div class="post-body">
{p['body']}
      </div>
    </article>"""
        (OUT / p["slug"]).mkdir()
        (OUT / p["slug"] / "index.html").write_text(
            page(2, f"blog/{p['slug']}/", p["title"], p["summary"], article), encoding="utf-8")
    listing = f"""    <header class="post-head">
      <h1>{INDEX_TITLE}</h1>
      <p class="post-summary">{INDEX_INTRO}</p>
    </header>
    <ol class="post-list">
{chr(10).join(items)}
    </ol>"""
    (OUT / "index.html").write_text(page(1, "blog/", INDEX_TITLE, INDEX_INTRO, listing), encoding="utf-8")
    print(f"Built {len(posts)} posts into {OUT.relative_to(ROOT)}/")


if __name__ == "__main__":
    main()
