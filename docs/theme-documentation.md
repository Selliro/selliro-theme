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
| Animations | Reveal sections on scroll; hover effects. Animations turn off automatically for shoppers who prefer reduced motion. |
| Cart | Cart type (drawer or page), cart note, currency codes |
| Search | Suggestions while typing, product prices in suggestions |
| Social media | Instagram, Facebook, TikTok, Pinterest, YouTube, X (Twitter). Icons appear in the footer. |

---

## 3. Header and footer

### Announcement bar

Shows one or more short messages above the header. Add a block for each message. Messages rotate
automatically or scroll as a marquee, and each message can link to a page.

### Header

- **Logo position** and **navigation position** on desktop; a **sticky header** option.
- **Main menu**: the menu used for navigation. Create and edit menus in **Online Store → Navigation**.
  Menus with a second and third level show as dropdowns or as a mega menu (**Submenu style**).
- **Mega menu image** block: adds an image card to the mega menu of a chosen top-level menu item.
- **Button**: an optional call-to-action button in the header.
- **Search**: shows the search pop-up. **Popular links** is a menu shown before shoppers type.
- **Country/region and language** selectors (set up markets and languages in your admin first).
- **Customer account**: shows the account icon and sign-in. Choose a **Customer account menu** for signed-in customers.

### Footer

Blocks:

- **Brand**: logo or text, a short description and social icons.
- **Footer menu**: a heading and a menu from **Online Store → Navigation**.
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
  height, corner radius, automatic slide changes and a media effect. Give it an **Accessible name** so
  screen readers can describe it.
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
- **Before and after**: a draggable comparison slider for two images.
- **Reveal image**: an image or video that expands as shoppers scroll.
- **Timeline**: milestones in a vertical or horizontal layout.
- **Icons with text**: short benefits with icons.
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

Settings: gallery layout, media width on desktop, image shape, full-screen viewer, loop videos, keep details in
view while scrolling, sticky add to cart bar.

Blocks (add, remove and reorder):

| Block | Notes |
|---|---|
| Text | Short text, eyebrow style or body |
| Vendor, Title, Tags | Product data |
| Product rating | Uses the product's rating metafield (from a reviews app) |
| Price | Sale price, unit price, tax note, Shop Pay Installments |
| Description | The product description |
| Benefits | Short benefit lines with icons |
| Variant picker | Buttons (with color swatches) or dropdowns. Sold-out and unavailable combinations are marked. |
| Buy buttons | Quantity, add to cart, dynamic checkout buttons, pickup availability, subscriptions (selling plans), gift card recipient form |
| Inventory status | Low-stock message |
| Social proof | A short message such as recent purchases |
| Icon badges | Small badges such as "Vegan" or "Cruelty free" |
| Pair it with | Complementary products with quick add (Search & Discovery app) |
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

### Quick view

Product cards in the new arrivals showcase and featured collection open a quick view with the media gallery,
variant picker and add to cart.

---

## 6. Cart

- **Cart drawer** (default) or **Cart page**: choose in **Theme settings → Cart**.
- Shoppers can change quantities, remove items, add an order note and apply discount codes.
- Automatic discounts and subscription details show on each line.
- Accelerated checkout buttons (Shop Pay, Apple Pay and others) appear on the cart page when enabled in your
  payment settings.

---

## 7. Collections and search

- **Collection** template: optional banner with the collection image and description; product grid with
  columns on desktop and mobile; products per page; vendor, rating and quick add on cards.
- **Filters**: shown in a drawer or a sidebar on desktop. Set up filters in the **Search & Discovery** app.
- **Sorting** and pagination.
- **Collection hero**: an optional larger banner section for collection pages.
- **Collections list page**: all your collections as cards.
- **Search results**: products, pages and blog posts, with filters and sorting.
- **Search pop-up**: predictive results (products, collections, pages, articles) as shoppers type.

---

## 8. Other templates

| Template | What it shows |
|---|---|
| Blog | Post cards with image, date and excerpt |
| Blog post | Image, author, date, content, tags and comments (turn on comments in **Online Store → Blog posts → Manage blogs**) |
| Page | A heading and the page content |
| Contact page (`page.contact`) | A heading, intro text, your contact details and a contact form (name, email, phone, message). Messages go to your store's sender email. |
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
