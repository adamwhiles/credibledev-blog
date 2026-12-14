# credibleDEV — Redesign + SEO Plan

Branch: `redesign/theme-and-seo` · Platform stays **Hugo** · Deploy stays **Azure Static Web Apps** (push to `main`).

## 1. What's there today (review)

- **Theme:** PaperMod, vendored into `themes/PaperMod` (not a submodule), plus local overrides for `single.html`, cover, sidebar, comments, contact, Buy Me a Coffee and extra CSS.
- **Content:** 72 posts as page bundles (~38 MB, 509 images). Topics: Linux/Manjaro (most posts), Intune/PowerShell, Proxmox/home lab, programming.
- **Look:** a stock PaperMod dark layout. The home page is a single column of huge cover images with no intro, no topic navigation and no sense of who writes the site. The nav is four lowercase links: search, tags, categories, contact.
- **Extras:** Google Analytics, AdSense, CommentBox comments, Formspree contact form, Buy Me a Coffee.

### SEO problems found on the live site

| # | Problem | Impact |
|---|---------|--------|
| 1 | **`og:image` is broken on every post.** It points to `/images/<file>`, which returns 404, because the cover sits in the page bundle at `/<slug>/images/<file>`. | No image when posts are shared on social sites or chat apps, and Google Discover can't use them. |
| 2 | **`/robots.txt` returns 404.** | Crawlers don't find the sitemap from it. |
| 3 | **The home page `<meta name="description">` is empty.** | Google writes its own snippet for the most important page. |
| 4 | **Unknown URLs show Azure's own 404 page,** not a site page. | Bad experience, and visitors who land there leave. |
| 5 | Over 80 tags, most with only 1–2 posts, and every tag page is indexed. | Thin, near-duplicate pages dilute crawl budget. |
| 6 | The JSON-LD author is just "Adam": no Person entity, About page or author bio. | Weak E-E-A-T signals for a technical how-to site. |
| 7 | Images have no width/height, no lazy loading and no WebP/srcset. Some are larger than 500 KB. | Poor LCP and CLS (Core Web Vitals). |
| 8 | External links open in a new tab without `rel="noopener"`. | Minor security and best-practice issue. |
| 9 | 3 posts have empty descriptions. The hidden `testpage` has an invalid `draft:` value. `paginattion.pagerSize` is a typo, so the setting is ignored. | Config and content hygiene. |

## 2. Approach (recommended)

**Replace PaperMod with a small custom theme in this repo: `themes/credible`.**

- You get full control of the look, instead of fighting PaperMod's CSS and keeping overrides of its templates in step with it.
- There is no Node, npm or Tailwind build. It's plain CSS and a small amount of JS through Hugo Pipes (minified and fingerprinted), so Azure's existing Hugo build keeps working unchanged.
- The features you rely on come across: search (Fuse.js on the existing JSON index), table of contents, code copy buttons, related posts, breadcrumbs, share links, comments, Buy Me a Coffee, AdSense, GA and the contact form.
- The old theme is deleted once the new one reaches parity.

*Alternative:* keep PaperMod and restyle it through `assets/css/extended`. This is less work, but the result still looks like PaperMod and stays tied to its markup.

## 3. Design direction

A modern, "engineer's notebook" tech blog: dark by default, with a light mode that follows the OS setting and a toggle.

- **Brand:** a `credible<DEV/>` wordmark with one accent colour (teal/cyan) on a near-black slate background, plus a favicon and default social image that match.
- **Type:** a system UI font stack for text and a monospace stack for code. That means no web-font downloads and no layout shift. *(Optional: self-hosted Inter and JetBrains Mono.)*
- **Header:** sticky and compact. Nav: Linux · Home Lab · Intune · Programming · About · search icon (⌘K). Categories and tags move into topic pages.
- **Home page:**
  - Hero: a one-line pitch ("Practical guides for Linux, home labs and endpoint management") and a short intro with a photo or avatar.
  - Topic tiles for the four main areas, with post counts.
  - A featured or latest post card, then a grid of recent posts (cover thumbnail, category chip, date, reading time) with pagination.
- **Post page:**
  - A readable column of about 70 characters, a title block with category, date, *updated* date and reading time, and a responsive cover image.
  - A sticky TOC on wide screens; on mobile it collapses.
  - Better code blocks: a language label, a copy button, and a tuned Chroma colour scheme for light and dark.
  - Callout styles (note, warning, tip) as a shortcode.
  - An author box at the end of the post, related posts as cards, previous/next links and comments.
  - Ads placed so they don't push content down (reserved space, so no layout shift).
- **Lists:** topic and tag pages use the same card grid with a short intro paragraph.
- **New pages:**
  - An About page (author bio and credentials, for E-E-A-T).
  - A proper 404 page with search and popular posts.
  - A restyled contact page.
- **Accessibility:** WCAG AA contrast, visible focus states, a skip link, `prefers-reduced-motion`.

A UI/UX specialist subagent will review the mockup and the built pages before sign-off.

## 4. SEO work

1. **Head/meta partial:** unique title and description per page (falls back to the summary), canonical URL, `robots` meta, Open Graph and Twitter `summary_large_image` tags, and `og:image` resolved from the page bundle and resized to 1200×630. A site default image is used when a post has no cover.
2. **Structured data (JSON-LD):**
   - Home: `WebSite` with a `SearchAction`, and `Person` (Adam).
   - Posts: `BlogPosting` with `author` (linked to the About page), `publisher`, `image`, `datePublished` and `dateModified`.
   - `BreadcrumbList` on posts and lists.
3. **`lastmod` from Git** (`enableGitInfo`), so the sitemap and `dateModified` show real update dates.
4. **`robots.txt`** (enabled and pointing to the sitemap) and the sitemap tuned (priority, change frequency).
5. **Thin tag pages get `noindex,follow`** when a tag has fewer than 3 posts. Category pages stay indexed and get intro text.
6. **Image render hook:** every Markdown image gets WebP plus a `srcset`, `width`/`height`, `loading="lazy"`, `decoding="async"`, and alt text (falls back to the filename when empty). The cover image above the fold loads eagerly with `fetchpriority="high"`.
7. **Link render hook:** external links get `rel="noopener"`.
8. **`staticwebapp.config.json`:**
   - Custom 404 page.
   - `www` → apex redirect, if applicable.
   - Long cache headers for fingerprinted assets.
   - Basic security headers.
9. **URLs don't change.** I'll diff the built sitemap's 179 URLs before and after the change, and any change fails the check.
10. **Performance:** AdSense, CommentBox and GA load deferred or lazily, so they no longer compete with LCP. Critical CSS is inlined and small.
11. **Hygiene:**
    - Fix the pagination key.
    - Delete `testpage`.
    - Write descriptions for the 3 posts that have none.
    - Fix the typo in the Proxmox post's description.
12. **Verification:**
    - Lighthouse (SEO, Performance, Accessibility, Best Practices) on the home page, a post and a list page.
    - Check the meta, OG and JSON-LD output.
    - The goal is ≥ 95 SEO and ≥ 90 Performance on mobile.

## 5. Build phases (commit after each)

1. **Tooling:** install Hugo locally (`brew install hugo`, extended edition) and pin the same version in the Azure workflow. Build the current site and snapshot its URLs as the baseline.
2. **Theme skeleton:** baseof, header and footer, CSS tokens (light/dark), home, list and single pages, card partials.
3. **Feature parity:** search, TOC, code copy, related posts, comments, contact, Buy Me a Coffee, ads, GA.
4. **SEO layer:** head/meta, JSON-LD, render hooks, robots, sitemap, noindex rules, SWA config, 404.
5. **New pages and polish:** About page, callout shortcode, 404 page, accessibility pass, UI/UX subagent review.
6. **Verify:** URL diff, Lighthouse, a visual check in the browser on desktop and mobile. Then remove `themes/PaperMod`.

**Not included (unless you want them):** rewriting post content, new analytics or tracking, moving off Azure SWA, comment system changes.

## 6. Decisions for you

| Question | Recommended default |
|---|---|
| Custom theme or restyle PaperMod? | **Custom theme** |
| Keep AdSense, GA, CommentBox and Buy Me a Coffee? | **Keep all**, loaded deferred |
| Dark-only or dark + light? | **Dark default + light toggle** |
| About page content | I'll draft it from the posts' topics. You supply a photo and any credentials you want listed. |
| Main nav topics | Linux · Home Lab · Intune · Programming |

Nothing is pushed or deployed until you say so. Work stays on `redesign/theme-and-seo`, and an Azure PR preview is available when you're ready.

---

## 7. Build status (2026-12-14)

Done on `redesign/theme-and-seo`. PaperMod is removed, and the site runs on `themes/credible`.

**Changes from the plan:**
- **`lastmod` comes only from front matter, not Git.** The Git dates are 2024/2025 bulk-import dates and would show false "Updated" dates. Set `lastmod:` in a post when you really update it.
- **Topic roll-ups:** the four nav topics each pull in related categories (`params.topics[].includes` in `hugo.toml`). For example, `/categories/home-lab/` lists Proxmox, VPS and VDI posts too.
- **Merged categories:** `homelab` was merged into `home-lab`, and `/categories/homelab/` 301-redirects there (`staticwebapp.config.json`).
- **Removed page:** `/2023-12-07-testpage/` was a test page that had been published live. It's deleted and redirects to `/`.
- **No `www` → apex redirect:** this is handled where the custom domain is set up in Azure, not in the config.
- **AdSense:** auto-ads can't have space reserved for them. Instead, they load after the page is idle, and CSS keeps them from breaking the grids.

**Verification:**
- **URLs:** all 179 live sitemap URLs still build, except the two that redirect.
- **Sitemap:** now lists only the 102 indexable pages. Thin tags, tags that duplicate a category, search, 404 and page 2+ of lists are `noindex,follow`.
- **Lighthouse** (mobile and desktop; home, post, code-heavy post, category, contact):
  - Performance 99–100
  - Accessibility 100
  - SEO 100
  - CLS 0
- **Mobile layout:** no horizontal overflow at 375px on any page in the sitemap.

**Left for you:**
- Write the About page (`content/about.md`) in your own words. Add a photo if you want one.
- Six older posts have headings that skip levels (for example `##` → `####`):
  - `spectacle-the-best-manjaro-screenshot-utility`
  - `beginners-guide-to-bash-scripting`
  - `how-to-install-nodejs-on-manjaro-linux`
  - `install-docker-and-portainer-on-proxmox`
  - `install-pihole-on-a-proxmox-ubuntu-container`
  - `linux-c-net-gui-app-using-avalonia-ui`
- About 22 images have no alt text. They currently fall back to "Screenshot: <post title>".
- In AdSense, set the anchor ad to the bottom so it doesn't cover the sticky header.
