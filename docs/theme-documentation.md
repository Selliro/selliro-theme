# Whispo theme documentation

Whispo is a Shopify theme for beauty, skincare and lifestyle brands. This guide covers setting up the theme,
every theme setting, section and page template, and how to get help.

Version 1.0.0 · Made by Selliro

---

## 1. Getting started

### Install Whispo

1. In your Shopify admin, go to **Online Store → Themes**.
2. Add Whispo from the Shopify Theme Store. It appears in your theme library.
3. Click **Customize** to open the theme editor and set it up before you publish.
4. When you're ready, click **Publish**.

You can try Whispo for free before you buy it. Purchases are a one-time payment and include future updates.

### Recommended setup order

1. **Theme settings → Logo and favicon**: upload your logo and favicon.
2. **Theme settings → Colors**: adjust the color schemes to match your brand.
3. **Theme settings → Typography**: choose heading, body text and accent fonts.
4. **Header**: choose your main menu (**Online Store → Navigation** in your admin).
5. **Footer**: add footer menus, a newsletter sign-up and your social accounts.
6. **Home page**: replace the sample sections' images, text and products with your own.
7. **Product page**: arrange the product information blocks.
8. Check every page template (collection, product, cart, blog, pages) on desktop and on a phone.

### Theme editor basics

- **Sections** are the large building pieces of a page. Add, hide, reorder or remove them in the left sidebar.
- **Blocks** are the smaller pieces inside a section (a slide, a menu, a button). Drag them to reorder.
- **Color scheme** settings on each section pick one of your theme color schemes.
- Use the device toggle at the top of the editor to preview the desktop and mobile layouts.
- Sections marked with **Apps** accept app blocks from apps you've installed.

---

## 2. Theme settings

Open **Theme settings** (the gear icon) in the theme editor.

| Group | What you can change |
|---|---|
| Logo and favicon | Logo, logo on dark backgrounds, logo width on desktop and mobile, favicon |
| Colors | Color schemes: background, text, buttons, borders and accents. Each section chooses a scheme. |
| Typography | Heading font, size and letter case; body text font and size; accent font (used for highlighted words) |
| Layout | Page width, page margin, space between sections on desktop and mobile |
| Buttons, inputs and cards | Corner radius and height for buttons; corner radius for inputs, cards and images |
| Animations | Reveal sections on scroll; hover effects; custom cursor (a ring and dot that follow the mouse, never shown on touch screens); a back to top button whose ring fills as shoppers scroll; a soft blur along the bottom edge of the screen. The button and the blur step aside while the footer is on screen. Animations turn off automatically for shoppers who prefer reduced motion. |
| Cart | Cart type (drawer or page), cart note, currency codes |
| Search | Suggestions while typing, product prices in suggestions. **Before a search**: popular searches (shown as chips, separated by commas), recently viewed products (kept in each shopper's own browser) and a trending products collection (all products by default). |
| Social media | Instagram, Facebook, TikTok, Pinterest, YouTube, X (Twitter). Icons appear in the footer. |

---

## 3. Header and footer

### Announcement bar

Shows one or more short messages above the header. Add a block for each message; each can link to a page.

- **Style**: **Carousel** runs all messages in one continuous line that never shows a gap, however wide the
  screen; **Slide** shows one message at a time with previous / next buttons and changes automatically.
- Hovering over the bar or focusing a link in it pauses it, and it stays still for visitors who prefer reduced
  motion. Turn on **Show pause button** to add a pause / play button as well.
- **Icon**: choose a built-in icon (delivery truck, sale tag, gift and more), which takes the bar's text color, or
  upload a custom image. A block with an icon and no text is a separator between Carousel messages (Slide skips
  it).
- Turn on **Uppercase text** or turn off **Bold text** to change the lettering.

### Header

- **Logo position** and **navigation position** on desktop; a **sticky header** option.
- **Main menu**: the menu used for navigation. Create and edit menus in **Online Store → Navigation**.
  Menus with a second and third level show as dropdowns or as a mega menu (**Submenu style**).
- **Mega menu image** block: adds an image card to the mega menu of a chosen top-level menu item.
- **Button**: an optional call-to-action button in the header, pill-shaped, with an optional sparkle icon.
- **Search**: shows the search pop-up. **Popular links** is an optional menu shown before shoppers type, under the popular searches set in **Theme settings → Search**.
- **Country/region and language** selectors (set up markets and languages in your admin first).
- **Customer account**: shows the account icon and sign-in. Choose a **Customer account menu** for signed-in customers.

### Footer

Blocks:

- **Brand**: logo or text, a short description and social icons. Add your social links in **Theme settings →
  Social media**; networks without a link are skipped.
- **Footer menu**: a heading and a menu from **Online Store → Navigation**. On phones each menu with a heading
  folds into a row that opens on tap, so the footer stays short.
- **Newsletter**: email sign-up. Subscribers are added to your customers list with email marketing consent.
- **Text**: a heading and text.

Section settings: reveal on scroll, country/region and language selectors, **Follow on Shop** (shown when Shop
Pay is active), payment icons, policy links, back-to-top link, "Powered by Shopify", color schemes for the
footer and its bottom bar.

---

## 4. Home page and content sections

Every section below can be added to any page template unless noted. Most have color scheme and padding settings.

### Hero and banners

- **Slideshow**: full-width slides with image or video, eyebrow, heading, text and two buttons. Options for
  height, corner radius, automatic slide changes and a media effect. The controls sit in one pill centred at
  the bottom: previous, a dot per slide (the current one fills up while slides change automatically), next
  and pause. Shoppers can also swipe on phones. Give it an **Accessible name** so screen readers can
  describe it.
- **Image banner**: one large image or video with text and buttons.
- **Countdown banner**: counts down to a date and time you set. After the end date, the banner shows a message,
  hides itself, or keeps showing zeros. Set the end date in your store's time zone.

### Products and collections

- **Featured collection**: products from a collection in a grid or slider.
- **Featured product**: one product with its media gallery, price, variant picker and buy buttons. Supports
  app blocks.
- **New arrivals showcase**: collection tabs with product cards, quick view, quick add, a "New" badge for recent
  products and an optional promotion column (image or video).
- **Featured collection grid** and **Shop by category**: image cards that link to collections.
- **Bundle builder**: shoppers fill a box with products and unlock tiered discounts. Create the matching
  discount codes in **Discounts** first.
- **Beauty bundle feature**: a set of products shown together with one add to cart.
- **3D product — split**: a 3D model with feature callouts, camera views and View in your space (AR). Upload a
  3D model to the product's media first.
- **Routine builder**: shoppers answer short questions and get product recommendations.

### Storytelling

- **Product story**: steps with images that change as shoppers scroll (split, stacked or immersive layouts).
- **Image with text collage**: images and text in collage, editorial or mosaic designs.
- **Ticker duo**: two scrolling lines of text or images.
- **Before and after**: a draggable comparison slider for two images. Shoppers drag the round handle, tap or
  click anywhere on the photo, or use the arrow keys. Each side has a frosted tag (a label such as "Before"
  over a short caption) that fades while the divider covers it. Beside the photos: an eyebrow, heading,
  description, up to three result figures (for example "87%" / "saw fewer breakouts"), a button and a
  footnote. Tip: use two photos taken with the same framing, so the face lines up under the divider.
- **Reveal image**: an image or video that expands as shoppers scroll.
- **Timeline**: milestones in a vertical or horizontal layout.
- **Icons with text**: brand promises or benefits in up to six columns, each with an icon, heading, text and an
  optional link. Choose a theme icon (including line icons for natural ingredients, fragrance free, allergy tested
  and paraben free, which follow the section's colors) or upload an image (192 x 192px or larger, or an .svg).
  Styles: plain, lines between columns, or cards; optional tinted circle behind the icons; heading and intro text;
  one or two columns on phones.
- **Logo marquee**: scrolling logos (press, partners, certifications).

### Trust and support

- **Client trust testimonials**: customer quotes with ratings.
- **FAQ split gallery**: questions and answers beside an image gallery.
- **Comparison table**: compare your products, or your product against alternatives.
- **Store locator**: a list of locations with a map and search.
- **Wholesale / B2B**: a volume-pricing calculator, margin at retail price and a quote form. Business customers
  signed in through Shopify B2B see their contract pricing and quantity rules.

### Blog and custom content

- **Featured blog posts**: recent posts from a blog.
- **Theme features**: a filterable list of features (used on the Theme features page).
- **Custom Liquid**: add Liquid, HTML or embed code from an app or service.

---

## 5. Product page

Open a product in the theme editor (**Products → Default product** in the template selector).

### Product information section

Settings: gallery layout, media width on desktop, image shape, full-screen viewer, loop videos, keep the shorter
column in view while scrolling (usually the gallery, beside long product details), sticky add to cart bar.

Blocks (add, remove and reorder):

| Block | Notes |
|---|---|
| Breadcrumbs | Home, the collection the shopper came from (or the product's first collection), then the product |
| Text | Short text, eyebrow style or body |
| Vendor, Title, Tags | Product data |
| Product rating | Uses the product's rating metafield (from a reviews app) |
| Price | Sale price with a "Save 20%" badge, unit price, tax note, Shop Pay Installments |
| Description | The product description |
| Benefits | Short benefit lines with icons |
| Variant picker | Buttons (with color swatches) or dropdowns. Sold-out and unavailable combinations are marked. |
| Buy buttons | Quantity, add to cart, dynamic checkout buttons, pickup availability, subscriptions (selling plans), gift card recipient form |
| Inventory status | In stock, low stock, backorder or sold out, in a colored box; optional stock bar |
| Payment icons | "Secure checkout" line with icons for the payment methods turned on in **Settings → Payments** |
| Delivery estimate | "Estimated delivery: Tue, Dec 8 – Fri, Dec 11", counted from today (business days optional), and a returns line. Hidden for sold-out variants. |
| Social proof | A short message such as recent purchases |
| Icon badges | Small badges such as "Vegan" or "Cruelty free" |
| Pair it with | Products to buy together, with quick add: picked by hand or complementary products (Search & Discovery app). Each product is a compact row (small image, name, price, Add). Layout: **Carousel** (default: the rows side by side, swipe or use the arrows) or **Stack** (the rows one under another). |
| Collapsible row | Expandable details such as ingredients or shipping; text or page content |
| Promo cards | Small promotional cards |
| Share | Copy link and share |
| Custom Liquid | Your own Liquid or HTML |
| Apps | App blocks from installed apps |

The media gallery shows images, videos, YouTube and Vimeo videos and 3D models. Selecting a variant shows its
image. Assign images to variants in the product admin.

### Product page sections

- **Ingredients spotlight**, **Routine steps**, **Product facts**: content for skincare products.
- **You may also like** and **Product recommendations**: Shopify's automatic recommendations.
- **Comparison table**.

Whispo includes a second product template, **skincare**, set up with these sections. Assign it to products in the
product admin (**Theme template**).

#### Different ingredients for each product

The **Ingredients spotlight** ("What's inside?") can show each product's own ingredients and image:

1. In **Settings → Custom data → Products**, add product metafields: an image (file) for the centre picture and,
   for each ingredient, a name and a benefit (single line text) and, optionally, an image (file).
2. In the theme editor, open the product template and select the section. Click the database icon next to
   **Image** and choose your image metafield. Do the same for each ingredient block's **Name**, **Benefit** and
   **Image**.
3. Fill in the metafields on each product in the product admin.

Ingredients left empty are skipped, so products can list fewer than six. Without a centre image the product's
featured image is shown. A product with no ingredients doesn't show the section.

### Quick view

Product cards in the new arrivals showcase and featured collection open a quick view: a drawer that slides in
from the right with the media gallery, variant picker and add to cart.

---

## 6. Cart

- **Cart drawer** (default) or **Cart page**: choose in **Theme settings → Cart**.
- Shoppers can change quantities, remove items, add an order note and apply discount codes.
- Automatic discounts and subscription details show on each line.
- Accelerated checkout buttons (Shop Pay, Apple Pay and others) appear on the cart page when enabled in your
  payment settings.
- **Free shipping progress**: "You're $12.00 away from free shipping" over a bar with a truck marker, on the
  cart page and in the drawer, then "You've unlocked free shipping!" with a check mark. Set the amount in
  **Theme settings → Cart → Free shipping from** (in your store's currency; match it to your shipping rates).
  It shows when shoppers browse in your store's currency.
- **Cart drawer**: a floating panel with rounded corners. Each item is a soft card with its image, option
  values, price (with the compare-at price struck through), a quantity pill and a remove button. The estimated
  total, a folded "Discount code" field and "Check out" stay pinned at the bottom; the order note is on the
  cart page only. Hovering the bin tips its lid open.
- **Cart drawer on phones**: it opens as a bottom sheet with a grab handle, as tall as the cart needs (up to
  just below the top of the screen). Swipe the header down or tap the page above it to close.
- **"You may also like" in the drawer**: a row of product cards with previous / next arrows, each with an
  **Add** button (products with options link to the product instead). Turn it on or off and change the heading
  in **Theme settings → Cart → Cart drawer suggestions**. Pick up to 8 products there, or leave the list empty
  for Shopify's automatic recommendations for the first product added to the cart. When Shopify suggests fewer
  than six, the row is filled from that product's collection and then the rest of the catalog. Products already
  in the cart and sold-out products are never suggested.
- **Cart page**: the item count beside the title; Product / Quantity / Total columns on desktop; the price of
  each item when the quantity is more than one; a summary with subtotal, shipping, estimated total, check out,
  accelerated checkout buttons, "Secure checkout" and your payment icons; a friendly empty cart with links back
  to shopping.

---

## 7. Collections and search

- **Collection** template: optional banner with the collection image and description; product grid with
  columns on desktop and mobile; products per page.
- **Product card style**: **Showcase** (the Whispo card: scrub through the product's images, quick view, New /
  Sale / Sold out badges and an Add to cart bar on hover) or **Standard** (with image shape, vendor, rating and
  quick add options).
- **Column buttons**: shoppers can switch between 2, 3 or 4 columns on desktop and 1 or 2 on phones; the
  choice is remembered in their browser. Turn off with **Let shoppers change the number of columns**.
- **Promo tiles**: up to two tiles between the products on the first page, each with an image tinted in the
  tile color, an icon, heading, text and a button. Choose the position (before which product) and one or two
  columns wide.
- **Filters**: shown in a drawer or a sidebar on desktop; "Clear all" appears once a filter is chosen. Set up
  filters in the **Search & Discovery** app.
- **Sorting** and pagination.
- **Collection hero**: an optional larger banner section for collection pages.
- **Collections list page** ("Shop all collections"): a header panel with an eyebrow, a heading with an optional
  highlighted word, a description, the collection count and a **Find a collection** box that filters the cards as
  shoppers type; a sort menu (Featured, Name A–Z / Z–A, Most products). **Editorial** layout shows one collection as a
  large card (pick it, or the first collection with a photo is used). Show all collections or pick them; hide empty
  ones. Each card uses the collection image, or else the first of its products that has a photo, or else a
  monogram tile with the collection's first letter. Add collection images in **Products → Collections** for the
  best look.
- **Search results**: products, pages and blog posts, with filters and sorting.
- **Search pop-up**: predictive results (products, collections, pages, articles) as shoppers type.

---

## 8. Other templates

| Template | What it shows |
|---|---|
| Blog | "The journal" header with description, post count and a search box (blog posts only); category pills from the post tags; the newest post as a large featured card; post cards with category, title, excerpt, author, date and reading time; a grid / list switch that shoppers' browsers remember; pagination |
| Blog post | Header as a **Split** panel (text beside the image) or **Stacked** (title above a wide image), with back link, tags, the post's excerpt as a summary, author, date and reading time; a readable text column (width setting); share buttons (copy link, Facebook, X, Pinterest, email) in a sticky rail on desktop and a row at the end; tags; previous / next post; "Keep reading" with more posts; a reading progress bar; comments (turn them on in **Online Store → Blog posts → Manage blogs**) |
| Page | A heading and the page content |
| Contact page (`page.contact`) | A photo banner with a heading and breadcrumb, up to 6 quick-contact cards (email, phone, address, FAQ and more), a contact form (name, email, phone, topic, order number, message) and a map of your address with opening hours and a "Get directions" button. The map can sit to the left or right of the form, and needs no API key. Messages go to your store's sender email. |
| Our Story (`page.our-story`) | A video hero and timeline |
| Skin quiz (`page.quiz`) | The routine builder |
| Store locator (`page.store-locator`) | The store locator |
| Theme features (`page.theme-features`) | The theme features list |
| 404 | A "page not found" message with search and links |
| Password | Shown while your store is password protected, with a newsletter sign-up |
| Gift card | The balance, code (with copy button), QR code for in-store use, Add to Apple Wallet and print |

To use a page template, create the page in **Online Store → Pages** and choose the template under
**Theme template**.

---

## 9. Languages and markets

All theme text can be translated in **Online Store → Themes → ⋯ → Edit default theme content**, or with the
Translate & Adapt app. Prices show in the shopper's local currency, and the country/region and language
selectors appear when you sell in more than one market or language.

---

## 10. Frequently asked questions

**How do I change the menu?**
Edit menus in **Online Store → Navigation**, then choose them in the Header (Main menu) and Footer (Footer menu blocks).

**Why don't filters show on my collection page?**
Filters come from the **Search & Discovery** app. Install it and add filters there.

**Product ratings don't appear.**
The rating block reads the standard product rating metafield. Install a reviews app that writes it.

**How do I show a different layout for some products?**
Create a new product template in the theme editor, or use the included skincare template, then assign it in the
product's **Theme template** setting.

**My countdown banner disappeared.**
Its end date has passed. Set a new end date in the section settings.

**The bundle builder's discount doesn't apply.**
Create discount codes in **Discounts** that match the codes entered in the section's tiers.

**Can I add custom code?**
Use the Custom Liquid section or block. For larger changes, duplicate the theme first so you can always return
to the original. Code edits are not covered by theme support.

**Will updates overwrite my settings?**
No. Theme updates keep your settings and content. If you've edited the theme code, Shopify asks you to update
manually so your changes aren't lost.

---

## 11. Support

### How to contact us

Use the support form at **https://whispo-support.netlify.app/**. Include your store URL, the page and section involved, and
screenshots or a short video if you can. We reply within **[2 business days]**, Monday to Friday,
**[hours and time zone]**.

### What support covers

- Help setting up and using the theme and its settings
- Bugs in the theme's code
- Questions about features described in this documentation

### What support doesn't cover

- Code changes and custom features
- Problems caused by edits to the theme code or by third-party apps (we'll help identify the cause where we can)
- Store setup outside the theme, such as payments, shipping and domains (contact Shopify Support)

### Updates

New versions are released through the Shopify Theme Store. Release notes are listed on the theme's Theme Store
page and in your theme library.
