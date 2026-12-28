# HARLAN HAWK — Official Website

Static website hosted on GitHub Pages.

## Deployment
1. Download and extract this ZIP.
2. Open the extracted `harlanhawk.github.io-main` folder.
3. Upload the **contents of that folder** to the root of the GitHub Pages repository (not the containing folder).
4. Confirm `index.html`, `site.js`, `style.css`, `site-config.js`, and the media files are at the repository root.
5. Wait for GitHub Pages to deploy, then hard-refresh the site with Ctrl+F5.

## Included pages
- `index.html` — homepage
- `books.html` — book catalogue
- `book.html` — book details
- `admin/` — Supabase-authenticated content dashboard

## Supabase
The existing project URL and browser publishable key are retained in `site-config.js`.
The public website uses the existing `books` and `banners` tables and `site-media` storage bucket.
Do not place a Supabase service-role key in this file.

If the Supabase tables are unavailable or contain no rows, the public site displays local fallback content instead.

## Search visibility
The homepage includes the Google Search Console HTML meta verification tag, canonical URL, Open Graph/Twitter metadata, and structured data for the author, website, series, and book. `robots.txt` and `sitemap.xml` are included.
