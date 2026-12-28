# Phantomfolio

The personal site of **Ayomiposi Ayoola** — security engineer working on AI-agent
authorization, offensive security and verified vulnerability research.

**Live:** https://phantom-fort.github.io/Phantomfolio/

---

## What is in here

| Path | Purpose |
| --- | --- |
| `index.html` | The whole site — one page, hand-written markup |
| `css/styles.css` | Design system, layout and responsive rules |
| `js/main.js` | Navigation, scroll reveals, heatmap, GitHub sync, lightbox |
| `js/contributions.js` | 12 months of contribution data (regenerated periodically) |
| `assets/` | Résumé, the *Beyond IAM* paper, its figure, and the portrait |
| `images/` | Certificate images used in the credentials section |

No frameworks, no tracking. Plain HTML, CSS and a little JavaScript, served from
GitHub Pages. Blog posts are Markdown files turned into pages on deploy.

## Sections

1. **Hero** — positioning, live(ish) numbers and current work.
2. **Thesis** — *authorized agency*, the operating principles behind the work, and
   the *Beyond IAM* research paper with its Agent Action Envelope figure.
3. **Selected work** — SecureGraph, the open-source Phantix Pentest Agent,
   PhantomWatch, the wireless vulnerability detector and CySearch.
4. **Research & disclosure** — the PrestaShop REST API CVE, the *Beyond IAM*
   framework, ARKX agent-security CTF, the Phantom wallet audit
   and the AGV Protocol audit.
5. **Open source** — merged-PR and contribution stats, a contribution heatmap,
   repository cards hydrated from the GitHub API, and contributions to
   OWASP/Nettacker, AGV-Protocol and Phantix Labs.
6. **Experience** — the full timeline from 2020 to today.
7. **Capabilities** — AI/agent security, offensive security, engineering and
   assurance.
8. **Credentials** — education, certifications, and verifiable certificate
   images (click to enlarge).
9. **Contact** — direct email, copy-to-clipboard, social and company links.

## Writing a post

Add a file to `posts/`, for example `posts/my-new-post.md`. The file name becomes
the address: `/blog/my-new-post/`.

```markdown
---
title: My new post
date: 2026-12-28
summary: One sentence shown in the list and under the title.
notion: https://phantom-creates.notion.site/...
---

Write the post here in Markdown.

![What the picture shows](images/my-new-post/01.webp "Optional caption")
```

- `notion` is optional. It adds the **View on Notion** button.
- Add `draft: true` to keep a post off the site. The file is still public in this repo.
- Put pictures in `posts/images/`. Pictures on consecutive lines sit side by side.

Push to `main`, or add the file on github.com, and the post goes live. If a post has a
mistake such as a missing picture, the deploy fails and the live site stays as it was.

## Updating the résumé

The résumé lives at `assets/ayomiposi-ayoola-resume.pdf` and is linked from the
hero, the navigation, the mobile menu and the contact list. Either replace that
file, or point those `href`s at an external link (e.g. Google Drive) — they are
marked with a `RESUME:` comment in `index.html`.

## Updating the numbers

- **Merged PRs / contributions** are rendered from `js/contributions.js` and the
  stat markup in `index.html`. Regenerate the contribution data from the GitHub
  GraphQL API's `contributionCalendar` (365 days) and paste the counts in.
- **Repository cards** carry static fallback metadata and are refreshed in the
  browser from `api.github.com` on page load. If the API is rate-limited, the
  static values remain — the page never breaks.

## Local preview

```sh
pip install markdown==3.7
python3 tools/build_blog.py   # builds blog/ from posts/
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static server works.

## Deployment

Pushes to `main` deploy through `.github/workflows/static.yml` (GitHub Pages
Actions). The workflow builds the blog, then uploads the repository root as the site
artifact.

---

© Ayomiposi Ayoola · [GitHub](https://github.com/Phantom-Fort) ·
[LinkedIn](https://www.linkedin.com/in/ayoola-ayomiposi-phantom) ·
[X](https://x.com/Phantom_Secure)
