# Changelog

All notable changes to the Whispo theme are recorded here (for the team). Merchant-facing release notes live in
`docs/release-notes/`. Versions follow [Semantic Versioning](https://semver.org) as Shopify asks for themes; see
`docs/VERSIONING.md`. Bump with `npm run version:patch | version:minor | version:major`.

Theme code only: everything in the two sections below reaches every merchant, whichever preset they use. Content,
colours and page layouts of the Lumoro preset are tracked in `docs/LUMORO-PRESET.md`. Base: `whispo-1.0` at `00e09de`
(the submitted 1.0.0). Commit ids are in brackets. Which version a change goes in: `docs/VERSIONING.md`.

## [2.0.0] – Unreleased (new sections and features)

### Added
- **Section: Try the look** (`sections/try-the-look.liquid`, `assets/try-the-look.js`,
  `assets/section-try-the-look.css`). A turning ring of styled looks, up to 4 products per look, pins on the photo,
  option pickers and "Add full look to cart". Works with reduced motion. [1dc2c2f, f3ec14f] Later corrected during
  development: dragging with a finger stopped after a few pixels; the close button of "View look" scrolled away and the
  arrows were too small on phones; the pins in "View look" sat beside the jewellery when the picture was shrunk to fit
  a small screen.
- **Section: Big text** (`sections/big-text.liquid`, `assets/big-text.js`, `assets/section-big-text.css`). One
  large word above or below the footer, at full width or page width, with a 50–100% "visible part" slider. [a5eda29, 8dca963, 6760c57]
- **Preset: Lumoro** in `config/settings_data.json`, for jewellery stores. [efbd8a8 onwards]
- **Logo marquee:** optional icon per item (`icon` setting on the logo block). [1ca59eb]
- **Announcement bar:** "Row" style (all announcements side by side from 1200px, slides below that) and an "Elegant"
  design (small capitals, accent colour icons and separators, soft sheen). Defaults keep the 1.0.0 look.
- **Slideshow:** split slides get a "Split on mobile" option: side by side with the text below, so the text no longer
  covers the media on phones and upright tablets; on wider screens a centred text keeps clear of the products. The
  default is the 1.0.0 layout.
- **Collection hero:** "Collection photo" blocks set a wide photo and an optional phone photo for each collection; with one,
  the banner grows with the screen. "Text on mobile" setting: over the photo (default, as 1.0.0) or below it.
- **Slideshow:** "Image focus" setting per slide: Center (default), Left or Right.
- **Featured collection grid:** a card's own image now replaces the product photo (before, it only showed without a product).
  Such a card takes its colour scheme's background; without an own image nothing changes.
- **Bundle builder:** "Mobile layout" option, Grid (default) or Carousel: one large card at a time with swipe, arrows and
  a count; every option stays visible. Swiping no longer flips through a card's photos there.
- **Bundle builder:** "Product options" setting, Show all (default) or One at a time: a button in the card's right corner
  switches to the next option in the same place, so every card keeps the same height. Products with three options get a
  tab for each, with the chosen size or length on it.
- **Countdown banner:** a video option beside every image (muted, on a loop, loads only near the screen).
- **Header:** separate vertical padding for phones (`padding_block_mobile`, 0–32px, default 14px).
- **Icons:** gem, ring and infinity in `snippets/icon.liquid`. [1ca59eb]
- **Theme settings:** product card button colour and star colour (`card_button_color`, `card_star_color`); the
  defaults are the 1.0.0 colours. Two new global settings, which
  Shopify counts as a major change. [feae4b4]
- **Featured blog posts:** the tag on the photo uses the theme's product card button colour (yellow in Whispo, as before).
- 134 new English strings for the items above (32 storefront, 102 theme editor).

### Changed
- **Routine builder:** the result message now reads "Your picks are ready", so it suits any kind of store. [efbd8a8]
- The Whispo preset has colour schemes 6–9 as well: Shopify requires every preset to have the same scheme ids. Its
  schemes 1–5 are unchanged. [830a8e6]

### Notes
- The Spotlight reveal section was added and removed again during development; it is not part of any release.

## [1.1.0] – Unreleased (fixes and small improvements)

### Changed
- **Free shipping amount** (Theme settings → Cart) is a number box instead of a slider that stopped at 300, so stores in
  rupees, yen and similar currencies can enter their real amount. Saved values are kept.
- **Product facts** (product page) shows the product's own second photo when no image is chosen, instead of a grey
  placeholder.
- **Products per page** (collection page) moves in steps of 1 instead of 4. Range is still 8–48. [1cd4a37]
- **Accent colours:** text on a merchant's accent colour turns white when the accent is dark, in Product story,
  Routine steps, Contact, Timeline, 3D product, Wholesale, Theme features, New arrivals and Store locator.
  [9f7e9c9, d459f2d]
- **Muted text** is darker (75% instead of 60%) across the theme, for readability. [d459f2d]
- **Glass panels** (drawers, pop-ups, sticky bars) are solid on phones. [5e1899f]
- **Featured collection grid:** cards using the "Top right" photo and "soft" gradient get a light tint behind the
  text. This also changes the Whispo look slightly. [1cd4a37]
- **Collection page on tablets:** at most three columns, and the four-column button is hidden. [782e138]
- **Bundle builder on phones:** the "Add to bundle" button sits under the options instead of over the photo, lined up
  across the row; one badge per photo; options stay on one line that slides sideways; no gallery line on the photo.
- **Back to top button on phones** shows only while scrolling back up, so it no longer covers buttons and text.
- **Product cards on phones:** one badge per photo (the discount, or Sale, or New), and no line under a single photo on
  touch screens.
- **Comparison table on phones:** larger column names, clear of the icon.
- **Slideshow on upright tablets:** a slide with a phone image shows it there too, with the text at the bottom, instead of
  a narrow strip of the wide image.
- **New arrivals on phones and tablets:** the promotion image is taller and centred, so the product shows above the text.
- **Snippet:** `text-excerpt` shortens text without cutting a word (developer only). [1cd4a37]

### Fixed
All screen sizes
- Image with text collage: the large photo loaded too small a file and looked soft.
- Product recommendations on tablets: no single card alone on the last row.
- Countdown banner: the timer stood still when the end date was typed without a leading zero (2027-2-14). It also ran an hour
  long, with the next day's date, when the clocks go forward before the end date.
- Slideshow: with "Text position" set to Right, the lines stayed left-aligned and missed the page margin.
- Bundle builder: the page could scroll sideways (32px on phones) until its slide-in panel had appeared. The Contact
  page uses the same animation and gets the same guard.
- Testimonials: two copies on one page shared one slider's settings. [5f26d3a]
- Beauty bundle feature: a second copy on the page stopped its script. [d459f2d]
- Featured collection grid: descriptions were cut in the middle of a word. [1cd4a37]
- Image with text collage: the badge arrow was invisible when it matched its background; the outline button now uses
  the button colour for its label. [1cd4a37, f206d03]
- Product gallery: a product with one photo left an empty thumbnail column. [782e138]
- Quick view and featured collection grid: words ran together where the description had line breaks. [535e40e]

Tablets
- A single card or photo no longer sits alone on the last row (products, collections, posts, social gallery). [782e138]
- Countdown banner photos, cart columns and bundle builder cards were squeezed at 990–1199px. [782e138]
- Product names were cut off in Product story and covered by the button in Pair it with. [782e138, 5e1899f]

Phones
- Header logo was off centre. [535e40e]
- Before/after slider: the page could not be scrolled with a finger on the photo.
- Slideshow: scrolling the page at a slight angle could change the slide.
- Bundle builder: the back to top button covered "View box" in the bar at the bottom of the screen.
- Ticker cut off the tails of g, p and y; gaps in photo and collection grids; "View all" and 404 search button
  alignment. [535e40e]
- iPhone and iPad: the page zoomed in when tapping a field (fields are now 16px). [5e1899f, 782e138]
- iPhone: see-through panels in iOS 17 and older. [5e1899f]
- iPhone: page jumps in Reveal image as the browser bar hides, and gaps in the FAQ gallery's photo movement. [5e1899f]
- Search and blog pages wider than the screen on small phones; Contact topic field style; Routine builder question
  overlapping its box. [5e1899f]

### Update safety (both versions, Shopify's rules for automatic updates)
- No setting id or type removed or changed, no section or block removed, no range narrowed.

## [1.0.0] – Unreleased (first Theme Store submission)

First public version of Whispo, built from scratch on Shopify Skeleton 1.0.0 (the Theme Store's approved base).
The earlier Horizon-based build is not part of this release; its custom sections were ported and decoupled from
Horizon. Architecture: `docs/ARCHITECTURE.md`.

### Added
- Foundation: JSON templates and section groups (header, footer), import-mapped ES modules (`@whispo/*`) with a
  small `Component` base class, native `<dialog>` drawers and modals, Section Rendering API for variants and cart.
- Theme settings: logo and favicon, color schemes, typography (heading, body and accent fonts), layout, buttons,
  inputs and cards, animations, cart, search, social media.
- Header: main menu with dropdowns and mega menu (with image block), sticky modes, header button, predictive
  search pop-up with popular links, country/region and language selectors, `<shopify-account>` customer account.
- Announcement bar with rotating messages.
- Footer: brand, footer menu, newsletter and text blocks; social icons; payment icons; country/region and
  language; Follow on Shop; reveal on scroll.
- Product page (21 blocks): text, vendor, title, rating, tags, price with installments, description, benefits,
  variant picker (buttons with swatches or dropdowns), buy buttons with accelerated checkout, pickup availability,
  gift card recipient form, inventory status, social proof, icon badges, pair it with, collapsible rows, promo
  cards, share, custom Liquid, app blocks. Media gallery with images, video, external video, 3D models and AR,
  full-screen viewer; sticky details; sticky add to cart bar; product recommendations and complementary products.
- Product page extras: ingredients spotlight, routine steps, product facts, comparison table, You may also like.
- Featured product section (with app blocks) and quick view from product cards (images, video and 3D).
- Cart drawer and cart page: quantity changes, order note, discount codes, cart-level discounts, selling plans.
- Collection page: filters (drawer or sidebar), sorting, pagination, empty state; collection hero section.
- Search results, blog, blog post with comments, page, contact form, 404, password page, collections list page,
  gift card page (QR code, Add to Apple Wallet, copy code, print).
- Homepage and content sections: slideshow, image banner, featured collection, icons with text, logo marquee,
  custom Liquid, new arrivals showcase, image with text collage, ticker duo, featured collection grid, countdown
  banner, bundle builder, before and after, 3D product, product story, routine builder, reveal image, beauty
  bundle feature, wholesale / B2B, FAQ split gallery, client trust testimonials, store locator, featured blog
  posts, shop by category, timeline, theme features, comparison table.
- Page templates: Our Story, skin quiz, store locator, theme features, contact.

### Quality
- Accessibility: named controls, image alt text, one h1 per page, 4.5:1 text contrast, 24px touch targets,
  focus management in drawers and modals, reduced motion respected.
- Performance on the demo store (Lighthouse, mobile / desktop): home 73 / 90, product 68 / 97, collection
  76 / 99; accessibility 94–97.
- Theme Check: no offenses.
- `npm run theme:package` builds a store-independent ZIP (demo media and app blocks removed from JSON files).
