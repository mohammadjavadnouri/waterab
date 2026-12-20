# Waterab | واترآب

A Persian, RTL static Next.js catalog migrated from the public WordPress and WooCommerce REST endpoints at waterab.ir, snapshot 2026-12-20.

## Local development

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

## GitHub Pages preview

1. Push this repository to `mohammadjavadnouri/waterab` on branch `main`.
2. Settings → Pages → Build and deployment → Source: GitHub Actions.
3. Run **Deploy static Next.js preview to GitHub Pages**.
4. Preview expected at https://mohammadjavadnouri.github.io/waterab/ after successful deployment.

The workflow uses a `/waterab` base path, noindex/nofollow metadata and production canonicals. The production domain is not changed. GitHub Pages is static only; the cart is a local quote-request list, not real payment, inventory or customer authentication. No credentials or private data are bundled.

## Production build

```bash
npm ci
npm run build
```

Host the contents of `out/` on the existing domain at its root. Set web server directory-index support for UTF-8 paths, HTTP 301 redirects only where old paths change, long cache for hashed assets and compression. Do not copy the staging environment variables to production. Verify canonical links, sitemap and robots, and run Lighthouse and Google Search Console URL inspection before replacing the current WordPress site. Keep a backup of the WordPress installation and URL inventory. Export does not implement legacy dynamic WP account/checkout. Production e-commerce requires a secure API/backend and functional checkout, inventory and payment setup.

## Content and assets

- 63 public WooCommerce products and 5 articles.
- Exact legacy product/category slugs are retained. Catalog aliases preserve legacy visible content routes.
- Prices are snapshot data, not a live feed. Technical data is not invented when the source lacks it. The source labels 3 pipe products as six-metre branches; confirm engineering specifications with the manufacturer.
- The 14 WebP studio renders are indicative product-family visualizations, **not certified technical drawings**. Original source product photos are preserved on details pages for reference. Regenerate meshes with `blender -b -t 8 --python scripts/render-products.py -- --force` and encode PNG renders to WebP. 
- Original logo and real facility photos migrated from website.
- The import script accepts a directory containing a WordPress/WooCommerce API snapshot (`pages.json`, `posts.json`, `products.json`, `home.html`).
- Before live deployment, verify product data and update incomplete articles and engineering information.

## SEO

Static rendering, Persian semantic HTML, localized titles and descriptions, canonical URLs, sitemap, robots, Organization, Product, Article and BreadcrumbList structured data, locally served WebP and font. Static preview is intentionally noindex. No SEO ranking or Lighthouse score is guaranteed.
