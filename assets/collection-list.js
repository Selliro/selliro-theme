/**
 * Whispo — collections page (<collection-list-page>, sections/collections.liquid).
 * Styles: assets/section-collection-list.css.
 *
 *   [data-coll-find]     "Find a collection": hides the cards whose title doesn't contain the text (Esc clears)
 *   [data-coll-sort]     Featured (page order), Name A–Z / Z–A, Most products
 *   [data-coll-status]   "Showing N collections", kept in step with the search
 *   [data-coll-nomatch]  shown when nothing matches, with a "Clear search" button ([data-coll-clear])
 *
 * While a search or a sort other than Featured is active the grid gets [data-plain], which turns off the
 * Editorial large card so the results read as an even list. Without JavaScript every card simply shows.
 */
import { Component } from '@whispo/component';

class CollectionListPage extends Component {
  setup() {
    const grid = this.querySelector('[data-coll-grid]');
    if (!grid) return;
    this.on('input', '[data-coll-find]', () => this.#update());
    this.on('keydown', '[data-coll-find]', (event, input) => {
      const field = /** @type {HTMLInputElement} */ (input);
      if (/** @type {KeyboardEvent} */ (event).key === 'Escape' && field.value) {
        field.value = '';
        this.#update();
      }
    });
    this.on('change', '[data-coll-sort]', () => {
      this.#reorder();
      this.#update();
    });
    this.on('click', '[data-coll-clear]', () => {
      const field = this.#find;
      if (field) {
        field.value = '';
        field.focus();
      }
      this.#update();
    });
  }

  /** @returns {HTMLInputElement | null} */
  get #find() {
    return this.querySelector('[data-coll-find]');
  }

  /** @returns {HTMLElement[]} */
  get #items() {
    return Array.from(this.querySelectorAll('[data-coll-item]'));
  }

  #reorder() {
    const grid = this.querySelector('[data-coll-grid]');
    const sort = /** @type {HTMLSelectElement | null} */ (this.querySelector('[data-coll-sort]'));
    if (!grid) return;
    const mode = sort?.value || 'featured';
    const byIndex = (/** @type {HTMLElement} */ a, /** @type {HTMLElement} */ b) =>
      Number(a.dataset.index) - Number(b.dataset.index);
    const sorted = this.#items.sort((a, b) => {
      if (mode === 'az') return (a.dataset.title || '').localeCompare(b.dataset.title || '');
      if (mode === 'za') return (b.dataset.title || '').localeCompare(a.dataset.title || '');
      if (mode === 'products') return Number(b.dataset.count) - Number(a.dataset.count) || byIndex(a, b);
      return byIndex(a, b);
    });
    grid.append(...sorted);
  }

  #update() {
    const grid = /** @type {HTMLElement | null} */ (this.querySelector('[data-coll-grid]'));
    const sort = /** @type {HTMLSelectElement | null} */ (this.querySelector('[data-coll-sort]'));
    const noMatch = /** @type {HTMLElement | null} */ (this.querySelector('[data-coll-nomatch]'));
    const status = this.querySelector('[data-coll-status]');
    if (!grid) return;

    const query = (this.#find?.value || '').trim().toLowerCase();
    let visible = 0;
    for (const item of this.#items) {
      const match = !query || (item.dataset.title || '').includes(query);
      item.hidden = !match;
      if (match) visible += 1;
    }

    const sorted = Boolean(sort && sort.value !== 'featured');
    grid.toggleAttribute('data-plain', Boolean(query) || sorted);
    grid.hidden = visible === 0;
    if (noMatch) noMatch.hidden = visible > 0;

    // "Showing [count] collections" → Showing <b>3</b> collections
    const template = visible === 1 ? this.dataset.showingOne : this.dataset.showingOther;
    if (status && template) {
      const [before, after = ''] = template.split('[count]');
      const count = document.createElement('b');
      count.textContent = String(visible);
      status.replaceChildren(before, ...(template.includes('[count]') ? [count, after] : []));
    }
  }
}

Component.define('collection-list-page', CollectionListPage);
