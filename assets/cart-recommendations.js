/**
 * Whispo cart drawer suggestions (<cart-recommendations>, snippets/cart-recommendations.liquid).
 *
 *   Automatic (data-url): loads sections/cart-recommendations.liquid through the Product Recommendations API
 *     and puts its list in the [data-ref="slot"]. The drawer content is re-rendered after every cart change,
 *     so responses are kept per URL for the visit: the row comes back at once, at the same scroll position,
 *     instead of flashing empty. Cards for products already in the cart (data-exclude) are dropped here,
 *     because a kept response may predate the latest add. With no cards left the row stays hidden.
 *   Picked products: already rendered in the list; only the arrows and "Add" need wiring.
 *   Row: a native scroll-snap list (touch, trackpad and keyboard scrolling work without script); the arrows
 *     move by one card and are disabled at either end; they hide when every card fits.
 *   Add: products with one variant are added in place (source "cart-drawer", so the drawer stays as it is and
 *     re-renders with the new line); a failure shows under the card.
 */
import { Component } from '@whispo/component';
import { addToCart } from '@whispo/cart';
import { parseHTML } from '@whispo/utilities';

const MAX_CARDS = 6;

/** @type {Map<string, Promise<string>>} response HTML per URL, for this page view */
const responses = new Map();

/** @type {Map<string, number>} last scroll position per URL, kept across re-renders */
const scrollPositions = new Map();

class CartRecommendations extends Component {
  #frame = 0;

  setup() {
    this.on('click', '[data-step]', (_event, button) => this.#step(Number(/** @type {HTMLElement} */ (button).dataset.step)));
    this.on('click', '[data-add-variant]', (_event, button) => this.#add(/** @type {HTMLButtonElement} */ (button)));
    this.addEventListener('scroll', () => this.#queue(), { capture: true, passive: true, signal: this.signal });

    const resize = new ResizeObserver(() => this.#queue());
    resize.observe(this);
    this.signal.addEventListener('abort', () => {
      resize.disconnect();
      cancelAnimationFrame(this.#frame);
    });

    if (this.dataset.url) this.#load(this.dataset.url);
    else this.#update();
  }

  /** @returns {HTMLElement | null} */
  get #list() {
    return this.querySelector('.cart-recs__list');
  }

  /** @param {string} url */
  async #load(url) {
    let response = responses.get(url);
    if (!response) {
      response = fetch(url).then((result) => (result.ok ? result.text() : ''));
      responses.set(url, response);
      response.catch(() => responses.delete(url));
    }

    let html = '';
    try {
      html = await response;
    } catch {
      return;
    }
    if (this.signal.aborted || !this.isConnected) return;

    const list = parseHTML(html).querySelector('[data-recommendations] .cart-recs__list');
    const slot = this.refs.slot;
    if (!list || !slot) return;

    const exclude = new Set((this.dataset.exclude || '').split(',').filter(Boolean));
    Array.from(list.children).forEach((card) => {
      if (exclude.has(/** @type {HTMLElement} */ (card).dataset.productId || '')) card.remove();
    });
    Array.from(list.children).slice(MAX_CARDS).forEach((card) => card.remove());
    if (!list.children.length) return;

    const fresh = /** @type {HTMLElement} */ (document.importNode(list, true));
    slot.replaceWith(fresh);
    this.refresh();
    this.hidden = false;

    const position = scrollPositions.get(url);
    if (position) fresh.scrollLeft = position;
    this.#update();
  }

  /** @param {number} direction 1 = next, -1 = previous */
  #step(direction) {
    const list = this.#list;
    const card = list?.firstElementChild;
    if (!list || !card) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const rtl = getComputedStyle(list).direction === 'rtl' ? -1 : 1;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollBy({ left: direction * rtl * (card.getBoundingClientRect().width + gap), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  #queue() {
    if (!this.#frame) {
      this.#frame = requestAnimationFrame(() => {
        this.#frame = 0;
        this.#update();
      });
    }
  }

  /** Arrow state from the scroll position; remember the position for the next re-render */
  #update() {
    const list = this.#list;
    const nav = this.refs.nav;
    if (!list || !nav) return;
    const max = list.scrollWidth - list.clientWidth;
    const position = Math.abs(list.scrollLeft);
    nav.hidden = max <= 2;
    const [previous, next] = /** @type {HTMLButtonElement[]} */ (Array.from(nav.querySelectorAll('[data-step]')));
    if (previous) previous.disabled = position <= 2;
    if (next) next.disabled = position >= max - 2;
    if (this.dataset.url) scrollPositions.set(this.dataset.url, list.scrollLeft);
  }

  /** @param {HTMLButtonElement} button */
  async #add(button) {
    if (button.getAttribute('aria-busy') === 'true') return;
    const card = button.closest('.cart-recs__item');
    const error = /** @type {HTMLElement | null} */ (card?.querySelector('.cart-recs__error') || null);
    if (error) error.hidden = true;
    button.setAttribute('aria-busy', 'true');
    try {
      await addToCart({ items: [{ id: Number(button.dataset.addVariant), quantity: 1 }] }, { source: 'cart-drawer' });
    } catch (failure) {
      if (error) {
        error.textContent = /** @type {Error} */ (failure).message;
        error.hidden = false;
      }
    } finally {
      button.removeAttribute('aria-busy');
    }
  }
}

Component.define('cart-recommendations', CartRecommendations);
