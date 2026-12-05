/**
 * Whispo — search modal extras (snippets/search-modal.liquid). Styles: assets/component-search.css.
 *
 *  <search-recently-viewed>  "Recently viewed" products in the start panel.
 *    - On a product page (data-product-id) the product is remembered in this browser (localStorage, newest
 *      first, up to 4), whether or not the shopper opens search.
 *    - When the search modal opens, the remembered products (minus the one on screen) are fetched once from
 *      /search?q=id:… OR id:…&type=product&section_id=search-recently-viewed and shown in viewing order.
 *      Search returns them in its own order, so the cards are sorted here by data-product-id.
 *    - "Clear" forgets them and hides the group. Storage that isn't available just means no group.
 *
 *  Popular search chips ([data-search-term]) fill in the field and search right in the modal, so the
 *  suggestions appear. Cmd / Ctrl / Shift-click, or a modal without suggestions, follows the link to the
 *  search page instead.
 */
import { EVENTS, subscribe } from '@whispo/events';

const STORAGE_KEY = 'whispo:recently-viewed';
const MAX_PRODUCTS = 4;
const SECTION_ID = 'search-recently-viewed';

/** @returns {string[]} */
const readIds = () => {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(list) ? list.filter((id) => /^\d+$/.test(String(id))).map(String) : [];
  } catch {
    return [];
  }
};

/** @param {string[]} ids */
const writeIds = (ids) => {
  try {
    if (ids.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.slice(0, MAX_PRODUCTS)));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* Private browsing or storage turned off: nothing is remembered. */
  }
};

class SearchRecentlyViewed extends HTMLElement {
  /** Ids of the cards currently shown, so reopening the modal only fetches after a change. */
  #shownKey = '';
  /** @type {AbortController | null} */
  #request = null;
  #controller = new AbortController();

  connectedCallback() {
    const current = this.dataset.productId || '';
    if (current) writeIds([current, ...readIds().filter((id) => id !== current)]);

    const { signal } = this.#controller;
    subscribe(
      EVENTS.DIALOG_OPENED,
      (detail) => {
        if (detail?.id === this.closest('dialog')?.id) this.#render();
      },
      { signal }
    );
    this.querySelector('[data-clear]')?.addEventListener('click', () => this.#clear(), { signal });
  }

  disconnectedCallback() {
    this.#controller.abort();
    this.#request?.abort();
  }

  get #ids() {
    const current = this.dataset.productId || '';
    return readIds().filter((id) => id !== current);
  }

  async #render() {
    const ids = this.#ids;
    const key = ids.join(',');
    if (!ids.length) {
      this.#show(false);
      return;
    }
    if (key === this.#shownKey) return;

    const url = new URL(this.dataset.url || '/search', window.location.origin);
    url.searchParams.set('q', ids.map((id) => `id:${id}`).join(' OR '));
    url.searchParams.set('type', 'product');
    url.searchParams.set('options[prefix]', 'none');
    url.searchParams.set('section_id', SECTION_ID);

    this.#request?.abort();
    this.#request = new AbortController();
    try {
      const response = await fetch(url, { signal: this.#request.signal });
      if (!response.ok) throw new Error(String(response.status));
      const html = new DOMParser().parseFromString(await response.text(), 'text/html');
      const list = html.querySelector('[data-recently-viewed-results]');
      const items = list ? Array.from(list.children) : [];
      const byId = new Map(
        items.map((item) => [item.querySelector('[data-product-id]')?.getAttribute('data-product-id') || '', item])
      );
      const ordered = ids.map((id) => byId.get(id)).filter(Boolean);
      if (!list || !ordered.length) {
        this.#show(false);
        return;
      }
      list.replaceChildren(.../** @type {Element[]} */ (ordered));
      this.querySelector('[data-list]')?.replaceChildren(document.importNode(list, true));
      this.#shownKey = key;
      this.#show(true);
    } catch (error) {
      if (/** @type {Error} */ (error).name !== 'AbortError') this.#show(false);
    }
  }

  #clear() {
    writeIds(this.dataset.productId ? [this.dataset.productId] : []);
    this.#shownKey = '';
    this.#show(false);
    this.closest('dialog')?.querySelector('input[type="search"]')?.focus();
  }

  /** @param {boolean} visible */
  #show(visible) {
    this.hidden = !visible;
    if (!visible) this.querySelector('[data-list]')?.replaceChildren();
  }
}

if (!customElements.get('search-recently-viewed')) customElements.define('search-recently-viewed', SearchRecentlyViewed);

/* Popular search chips: search right in the modal */
document.addEventListener('click', (event) => {
  const mouse = /** @type {MouseEvent} */ (event);
  if (mouse.metaKey || mouse.ctrlKey || mouse.shiftKey || mouse.button !== 0) return;
  const chip = /** @type {Element} */ (event.target).closest?.('[data-search-term]');
  const search = chip?.closest('predictive-search');
  if (!chip || !search || search.hasAttribute('data-static')) return;
  const input = /** @type {HTMLInputElement | null} */ (search.querySelector('input[type="search"]'));
  if (!input) return;
  event.preventDefault();
  input.value = chip.getAttribute('data-search-term') || '';
  input.focus();
  input.dispatchEvent(new Event('input', { bubbles: true }));
});
