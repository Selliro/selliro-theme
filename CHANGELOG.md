# Changelog

All notable changes to the Whispo theme are recorded here (for the team). Merchant-facing release notes live in
`docs/release-notes/`. Versions follow [Semantic Versioning](https://semver.org) as Shopify asks for themes; see
`docs/VERSIONING.md`. Bump with `npm run version:patch | version:minor | version:major`.

## [Unreleased]

### Added

### Changed

### Fixed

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
