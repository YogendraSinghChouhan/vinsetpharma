# Image delivery and public data

Image slot widths and optimizer origin restrictions live in `src/features/storage/image-config.ts`. Public and admin images use `next/image`; responsive slots specify `sizes` that account for their columns and container caps. Only visible primary imagery is loaded eagerly. Product, category, blog and media cards do not automatically prefetch detail routes.

All `next/image` components use the custom loader configured globally in `next.config.ts`. `src/features/storage/image-loader.ts` builds wsrv WebP resize URLs for public storage images, including admin previews. Local paths, including imported logos under `/_next/static/media/`, are returned unchanged so the browser fetches them from the current server. A third-party service cannot fetch localhost, and a different deployed build may not have the same hashed filenames. No component wrappers or per-image bypasses are needed. Vercel image optimizer settings below do not control wsrv delivery or caching.

The hero prepares one upcoming slide while visible, after its current slide has loaded. Hidden tabs, off-screen heroes and reduced-motion preferences pause automatic preparation and rotation. Previously requested slides remain mounted for reuse. Gallery videos mount their native player only after the visitor presses Play; their initial posters use `next/image`.

## Storage and uploads

New photo uploads pass through `prepareImage` before their upload URL is signed. Oversized photos are resized to a maximum dimension of 1920px and encoded as WebP, targeting 500 KB while preserving aspect ratio. Already-small images are retained. Video posters use the same processing; video files retain their original encoding. The file's final MIME type, byte size and dimensions are used for upload and database registration.

Object keys are UUID-based and must never be overwritten. New uploads send `Cache-Control: public, max-age=31536000, immutable`; the signed upload request includes that metadata. The optimizer minimum TTL is 31 days. Replacements must get a new key; deleting an original does not immediately remove already-cached optimized copies.

Configure `S3_PUBLIC_URL` and, for client previews, `NEXT_PUBLIC_S3_PUBLIC_URL` with the exact public storage prefix. The optimizer accepts only those hosts, ports and path prefixes, with no source query strings. Generic Neon wildcard hosts and private storage API endpoints are not accepted.

The storage bucket's CORS policy must allow the application origin, `PUT`, and the `Content-Type` and `Cache-Control` request headers. Keep any other headers required by the storage provider's signed upload URLs. Verify this on the deployment before using the admin upload forms. No account configuration is changed by the application code.

Processing and cache metadata apply to newly uploaded files. Existing stored originals are not rewritten or downloaded by this change. Replace large legacy images through the admin if required. Next.js will continue resizing existing originals for visitors.

## Queries and caching

Product and blog list queries return card summaries; detail queries retrieve descriptions and article bodies. Blog excerpts are bounded in SQL, and the existing copy-policy patterns filter listings before counting and pagination. The policy patterns remain owned by the blogs feature. Category metadata avoids image-fallback and product-count queries that the detail header does not display. Public hero and media queries omit unused dimensions and keys from their client payloads.

Product and category catalogs use pages of 12 products; the gallery uses pages of 18 items. Bounds and metadata checks use count-only queries. Invalid pages do not fetch listing rows. Search normalizes terms, caches successful results for five minutes, and returns only the fields its UI uses.

Request-time pagination and search use `use cache: remote`, supported by Vercel's shared cache handler. Existing `cacheTag` and admin `updateTag` paths keep these entries synchronized with edits. Static-shell queries keep `use cache`; authenticated admin queries remain uncached. Local development uses Next.js's fallback memory handler, so it cannot reproduce production shared-cache economics.

Search also has a bounded, per-instance burst limit. This is not a distributed account-wide firewall. If production logs show abuse, configure the corresponding Vercel Firewall limit separately. Search responses use `no-store` at the HTTP layer so an untagged CDN entry cannot outlive an admin unpublish operation.

## Deployment checks

- Confirm origin cache headers and the bucket's upload CORS policy.
- Inspect a cold homepage before scrolling: lower sections and all hidden hero slides should not load immediately.
- Compare rendered image width, device pixel ratio and selected optimizer width on mobile and desktop; open a gallery lightbox and play a video.
- Publish, edit and unpublish a product or blog and verify both listings and search update through their existing tags.
- Compare image transformations, cache read/write units, CDN transfer and Neon query/network usage over matching intervals. Allow for warming the newly requested image variants.

The offline verification uses placeholder environment values and does not access Vercel or Neon accounts. A compilation-only build validates production code; full static generation and deployed cache/CORS behavior still require the deployment environment.
