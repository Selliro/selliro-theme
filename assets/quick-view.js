/**
 * Whispo quick view: [data-quick-view="{product url}"] buttons (product cards, New arrivals cards) open the product in
 * a drawer from the right (styles: assets/component-product-card.css, "Quick view").
 *
 * The content is sections/quick-view.liquid rendered for that product (Section Rendering API), so the variant
 * picker, price and add to cart behave exactly as on the product page (assets/product-info.js). One dialog is
 * created on first use and reused; responses are cached per product while the page is open. If loading fails,
 * the button falls back to the product page.
 *
 * With a mouse, a round close badge follows the pointer while it is outside the drawer (over the dimmed page),
 * where a click closes the drawer (assets/dialog.js handles backdrop clicks).
 */
import { openDialog } from '@whispo/dialog';
import { parseHTML } from '@whispo/utilities';
import '@whispo/product-info';
import '@whispo/quantity-input';

/** @type {Map<string, string>} */
const cache = new Map();

const closeIcon =
  '<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>';

/** @returns {HTMLDialogElement} */
function getDialog() {
  let dialog = /** @type {HTMLDialogElement | null} */ (document.getElementById('QuickView'));
  if (dialog) return dialog;
  const strings = window.Whispo?.strings || {};
  dialog = document.createElement('dialog');
  dialog.id = 'QuickView';
  dialog.className = 'dialog drawer drawer--right quick-view';
  dialog.setAttribute('aria-labelledby', 'QuickViewTitle');
  dialog.innerHTML = `
    <div class="dialog__panel quick-view__panel color-scheme-1">
      <div class="dialog__header quick-view__header">
        <p class="quick-view__label"></p>
        <button type="button" class="icon-button quick-view__close" data-dialog-close>
          ${closeIcon}
          <span class="visually-hidden"></span>
        </button>
      </div>
      <div class="quick-view__body" data-quick-view-body></div>
    </div>
    <span class="quick-view__cursor" aria-hidden="true">${closeIcon}</span>`;
  /** @type {HTMLElement} */ (dialog.querySelector('.quick-view__label')).textContent = strings.quickView || 'Quick view';
  /** @type {HTMLElement} */ (dialog.querySelector('.visually-hidden')).textContent = strings.close || 'Close';
  document.body.append(dialog);
  followPointer(dialog);
  return dialog;
}

/**
 * Close badge that follows the mouse outside the drawer. Pointer events over the dimmed page target the
 * <dialog> itself (its ::backdrop); over the drawer they target the panel's contents.
 * @param {HTMLDialogElement} dialog
 */
function followPointer(dialog) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const badge = /** @type {HTMLElement} */ (dialog.querySelector('.quick-view__cursor'));
  const hide = () => dialog.classList.remove('is-pointer-outside');
  dialog.addEventListener('pointermove', (event) => {
    const outside = event.pointerType === 'mouse' && event.target === dialog;
    dialog.classList.toggle('is-pointer-outside', outside);
    if (outside) badge.style.translate = `${event.clientX}px ${event.clientY}px`;
  });
  dialog.addEventListener('pointerleave', hide);
  dialog.addEventListener('close', hide);
}

/**
 * Moves the stylesheets the quick view content brings (product page styles for the variant picker and buy
 * buttons) into <head> once, and waits for them so the drawer never opens unstyled.
 * @param {Element} content
 */
function loadStyles(content) {
  const links = [...content.querySelectorAll('link[rel="stylesheet"]')];
  return Promise.all(
    links.map((link) => {
      link.remove();
      const href = link.getAttribute('href') || '';
      const loaded = [...document.querySelectorAll('link[rel="stylesheet"]')].some(
        (existing) => existing.getAttribute('href') === href
      );
      if (loaded) return Promise.resolve();
      return new Promise((resolve) => {
        link.addEventListener('load', resolve, { once: true });
        link.addEventListener('error', resolve, { once: true });
        document.head.append(link);
      });
    })
  );
}

/** @param {string} url @param {HTMLElement} button */
async function show(url, button) {
  button.setAttribute('aria-busy', 'true');
  try {
    let html = cache.get(url);
    if (!html) {
      const target = new URL(url, window.location.origin);
      target.searchParams.set('section_id', 'quick-view');
      const response = await fetch(target);
      if (!response.ok) throw new Error(String(response.status));
      html = await response.text();
      cache.set(url, html);
    }
    const content = parseHTML(html).querySelector('.quick-view__content');
    if (!content) throw new Error('No content');
    await loadStyles(content);
    const dialog = getDialog();
    /** @type {HTMLElement} */ (dialog.querySelector('[data-quick-view-body]')).replaceChildren(content);
    openDialog(dialog, button);
    // 3D models need Shopify's model viewer UI
    if (dialog.querySelector('model-viewer') && window.Shopify?.loadFeatures) {
      window.Shopify.loadFeatures([
        {
          name: 'model-viewer-ui',
          version: '1.0',
          onLoad: (error) => {
            if (error || !window.Shopify?.ModelViewerUI) return;
            dialog.querySelectorAll('model-viewer').forEach((element) => new window.Shopify.ModelViewerUI(element));
          },
        },
      ]);
    }
  } catch (_) {
    window.location.href = url;
  } finally {
    button.removeAttribute('aria-busy');
  }
}

document.addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest('[data-quick-view]') : null;
  if (!(button instanceof HTMLElement)) return;
  event.preventDefault();
  show(button.dataset.quickView || '', button);
});

// Drop the cached copy after a cart change, so stock and "in cart" quantities are current next time
document.addEventListener('whispo:cart-updated', () => cache.clear());
