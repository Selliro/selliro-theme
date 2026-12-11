/**
 * Product card swatches (snippets/card-swatches.liquid), for every card on the page, including cards added later
 * (recommendations, filtering, quick view), through events delegated from the document.
 *
 *   - click / tap → selects the swatch (aria-pressed): that variant's image is shown on the card, and the card's
 *     product links and quick view open that variant. Nothing happens on hover, so pointing at a swatch never
 *     covers the card's own image scrub.
 *
 * Other pickers on a card can show their variant's image too, with a 'card:variant-image' event (end of file).
 *
 * The image layer (.card-swatch-image, styled in assets/base.css) is created on first use inside the card's media.
 * It steps aside while the card's images are being scrubbed or hovered (see "Card swatches" in base.css), then
 * comes back.
 */
const CARD = '.product-card, .new-arrivals-card';
const MEDIA = '.product-card__media, .new-arrivals-card__media-stack';
const SWATCH = '[data-card-swatch]';

/** @param {Element} card */
function imageLayer(card) {
  const media = card.querySelector(MEDIA);
  if (!media) return null;
  let layer = /** @type {HTMLImageElement | null} */ (media.querySelector(':scope > .card-swatch-image'));
  if (!layer) {
    layer = document.createElement('img');
    layer.className = 'card-swatch-image';
    layer.alt = '';
    layer.decoding = 'async';
    const base = media.querySelector('img');
    layer.sizes = base?.sizes || '(min-width: 990px) 25vw, 50vw';
    // Right after the card's own images, so badges and quick-add buttons that follow stay on top
    const images = media.querySelectorAll(':scope > img');
    if (images.length) images[images.length - 1].after(layer);
    else media.append(layer);
  }
  return layer;
}

/**
 * Show an image over the card's own image (no src: the card's own image shows again).
 * @param {Element} card
 * @param {string | undefined} src
 * @param {string} [srcset]
 */
function showImage(card, src, srcset = '') {
  const layer = src || card.querySelector('.card-swatch-image') ? imageLayer(card) : null;
  if (!layer) return;
  if (!src) {
    layer.classList.remove('is-visible');
    return;
  }
  if (layer.dataset.src !== src) {
    layer.dataset.src = src;
    layer.srcset = srcset;
    layer.src = src;
  }
  layer.classList.add('is-visible');
}

/** @param {EventTarget | null} target */
const swatchFrom = (target) => (target instanceof Element ? /** @type {HTMLElement | null} */ (target.closest(SWATCH)) : null);

/**
 * Point the card's links and quick view at the selected variant.
 * @param {Element} card
 * @param {string} url
 */
function linkTo(card, url) {
  const next = new URL(url, window.location.origin);
  card.querySelectorAll('a[href]').forEach((link) => {
    const href = new URL(/** @type {HTMLAnchorElement} */ (link).href, window.location.origin);
    if (href.pathname === next.pathname) /** @type {HTMLAnchorElement} */ (link).href = next.pathname + next.search;
  });
  card.querySelectorAll('[data-quick-view]').forEach((button) => button.setAttribute('data-quick-view', next.pathname + next.search));
}

document.addEventListener('click', (event) => {
  const swatch = swatchFrom(event.target);
  const card = swatch?.closest(CARD);
  if (!swatch || !card) return;
  // The swatch sits inside a card that is a link: choosing a shade must not open the product
  event.preventDefault();
  event.stopPropagation();
  card.querySelectorAll(SWATCH).forEach((other) => other.setAttribute('aria-pressed', String(other === swatch)));
  showImage(card, swatch.dataset.imageSrc, swatch.dataset.imageSrcset);
  if (swatch.dataset.variantUrl) linkTo(card, swatch.dataset.variantUrl);
});

/*
 * Other variant pickers on a card (e.g. the bundle builder's) show their variant's image the same way:
 * card.dispatchEvent(new CustomEvent('card:variant-image', { bubbles: true, detail: { src, srcset } }))
 */
document.addEventListener('card:variant-image', (event) => {
  const card = event.target instanceof Element ? event.target.closest(CARD) : null;
  const detail = /** @type {CustomEvent} */ (event).detail || {};
  if (card) showImage(card, detail.src, detail.srcset);
});
