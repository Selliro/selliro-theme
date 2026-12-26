# Lumoro preset: change log

Everything that belongs to the **Lumoro** preset (jewellery) and its demo store only. Changes to theme code, which
reach every merchant, are in `CHANGELOG.md`. Branch: `lumoro-preset`.
Planned release: **2.0.0**, together with the new sections it uses.

## Preset settings (`config/settings_data.json` → `presets.Lumoro`)

| Area | Lumoro | Whispo |
|---|---|---|
| Fonts | Cormorant headings, Jost body | Fraunces headings, Figtree body |
| Colours | Blush, champagne and plum, 9 schemes | Unchanged from 1.0.0 |
| Page width | 1440px | 1840px |
| Shapes | Pill buttons, 28px card corners | 14px buttons, 20px card corners |
| Cart | Free shipping bar from ₹1,999, "Complete the look" | Theme defaults |
| Product cards | Plum button, antique gold stars | Theme defaults |

## Demo pages (JSON templates and section groups)

| Page | What is different from Whispo |
|---|---|
| Home | New section order; hero slider with 2 slides, the first split between two silk scenes (AI pictures modelled on client products, `lumoro-silk-*.jpg`; the earrings one is also the New arrivals tile, in place of the video), five AI silk pictures on the bridal edit cards (`lumoro-card-*.jpg`, plum scheme, dark fade, filled cards), side by side on phones and upright tablets (a third is hidden), the second with a phone photo that keeps the jewellery above the text; Try the look and comparison table added; wholesale, 3D product, store locator, featured collection and beauty bundle feature hidden; gift set cards in a carousel on phones, with one option showing at a time |
| Product | Care steps ("Keep it shining"), jewellery specs, comparison and FAQ; ingredients hidden |
| Collection | One velvet scene per collection (AI pictures modelled on client products, `lumoro-scene-*.jpg`), text below it on phones, promise strip, gift tile, 23 products per page so every row is full |
| Cart | Promise strip and jewellery suggestions |
| Search, journal, article | A row of products added; jewellery search suggestions |
| Contact, collections list, 404 | Jewellery text and images |
| Header and footer | Plum announcement bar (moving Carousel style, Elegant design), transparent header (slimmer on phones), Lumoro menus and logo, Big text section (page width) in the footer group |

## Demo store content (not in the theme files)

- 27 products, 7 collections (Necklaces added 2026-12-26), menus, metal swatches and 4 journal posts.
- Store currency is INR since 2026-12-26. Prices follow the client's own prices; crossed-out prices are demo content.
  Free shipping texts, the cart bar and the delivery rates all use ₹1,999.
- Product photos: 59 photos (2 or 3 per product) from the client's Silvoro catalogue with new backgrounds, used with the
  client's approval. Products were renamed and described to match on 2026-12-26; their links (handles) did not change.
- Main banner (`lumoro-banner-rosalind-desktop/phone.jpg`) and Try the look busts (`lumoro-bust-1..6.png`) are AI-generated
  pictures of the client's pieces on the earlier velvet and busts (2026-12-26).
- Page review (2026-12-26): the earlier jewellery pictures in the second slide, collage, countdown, gift finder, menu,
  gift card, product page and footer gallery were replaced with the client's product photos
  (`lumoro-<handle>-N.jpg`, `lumoro-isadora-evening.jpg`). The gift finder uses its custom blush palette. The workshop,
  care and packaging pictures stay, as they are general illustrations. Hidden sections were not changed.

## Before the release

These files currently hold Lumoro's content on this branch. **Whispo must stay the default in the ZIP.**

- [ ] Put back Whispo's own templates, header and footer groups from `whispo-1.0`, including
      `templates/product.skincare.json` (its images and metafield links were removed for this store).
- [ ] Move Lumoro's templates and section groups to `listings/lumoro/` and Whispo's to `listings/whispo/`.
- [ ] Set `current` in `config/settings_data.json` back to Whispo.
- [ ] Add `listings` to `THEME_DIRS` in `scripts/package-theme.mjs`.
- [ ] Test the Whispo look with the new code on phone, tablet and desktop.
- [ ] Have the client's written approval for the product photos ready, in case Shopify asks.
- [ ] Demo store: remove apps, confirm the Contact page address, check the gift set discount works.
- [ ] Partner Dashboard: demo store link and password with the ZIP; fill in the Lumoro listing after approval.
