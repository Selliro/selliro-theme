/**
 * Whispo filtering, sorting and pagination (snippets/facets.liquid, sections/main-collection.liquid,
 * sections/main-search.liquid → <facet-filters data-section-id data-form-id>).
 *
 * Any change to a field of the facets form (checkbox, price, sort) waits a moment for further changes, then
 * requests this section for the new URL (Section Rendering API) and swaps every [data-facets-update] region
 * (results, filters, chips, count, badge). Chip, "Clear all" and pagination links ([data-facet-link],
 * .pagination a) load the same way. The URL is pushed to history, and Back / Forward restore the results.
 * Open filter groups (and lists opened with "Show more") stay open and the focused field keeps focus. Without JavaScript the form submits normally.
 *
 * Columns (data-density): the toolbar's [data-columns] buttons set --columns (tablet and desktop) or
 * --columns-mobile (phones, below 750px) on this element, which the product grid inherits. The choice is kept
 * in localStorage for every collection, and aria-pressed marks the current count for the screen size.
 */
import { Component } from '@whispo/component';
import { debounce, parseHTML } from '@whispo/utilities';

const COLUMNS_KEY = 'whispo:collection-columns';
const phone = window.matchMedia('(max-width: 749px)');
const tablet = window.matchMedia('(min-width: 750px) and (max-width: 1199px)');

class FacetFilters extends Component {
  /** @type {AbortController | null} */
  #request = null;

  setup() {
    if (this.hasAttribute('data-density')) this.#setupDensity();

    const formId = this.dataset.formId || '';
    const form = /** @type {HTMLFormElement | null} */ (document.getElementById(formId));
    if (!form) return;

    const submit = debounce(() => this.#load(this.#urlFromForm(form)), 400);

    this.on('change', (event) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement)) return;
      if (field.form !== form) return;
      submit();
    });
    this.on('submit', (event) => {
      event.preventDefault();
      submit.cancel();
      this.#load(this.#urlFromForm(form));
    }, { target: form });

    this.on('click', '[data-facet-link], .pagination a', (event, link) => {
      const pointer = /** @type {MouseEvent} */ (event);
      if (pointer.metaKey || pointer.ctrlKey || pointer.shiftKey) return;
      event.preventDefault();
      const href = /** @type {HTMLAnchorElement} */ (link).href;
      const toTop = link.closest('.pagination') !== null;
      this.#load(href, true, toTop);
    });

    this.on('click', '[data-facet-more]', (_event, button) => {
      const expanded = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(expanded));
    });

    this.on('popstate', () => this.#load(window.location.href, false), { target: window });
  }

  #setupDensity() {
    /** @type {{ desktop?: number, mobile?: number }} */
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(COLUMNS_KEY) || '{}') || {};
    } catch {
      saved = {};
    }
    if (saved.desktop) this.style.setProperty('--columns', String(saved.desktop));
    if (saved.mobile) this.style.setProperty('--columns-mobile', String(saved.mobile));
    this.#markColumns();

    this.on('click', '[data-columns]', (_event, button) => {
      const count = Number(button.dataset.columns);
      if (!count) return;
      const device = phone.matches ? 'mobile' : 'desktop';
      this.style.setProperty(device === 'mobile' ? '--columns-mobile' : '--columns', String(count));
      saved = { ...saved, [device]: count };
      try {
        localStorage.setItem(COLUMNS_KEY, JSON.stringify(saved));
      } catch {
        /* Storage unavailable: the choice lasts for this page only */
      }
      this.#markColumns();
    });
    this.on('change', () => this.#markColumns(), { target: phone });
    this.on('change', () => this.#markColumns(), { target: tablet });
  }

  #markColumns() {
    const property = phone.matches ? '--columns-mobile' : '--columns';
    let current = this.style.getPropertyValue(property).trim();
    /* Tablets show three columns at most (assets/component-facets.css) */
    if (tablet.matches && Number(current) > 3) current = '3';
    this.querySelectorAll('[data-columns]').forEach((button) => {
      button.setAttribute('aria-pressed', String(/** @type {HTMLElement} */ (button).dataset.columns === current));
    });
  }

  /** @param {HTMLFormElement} form */
  #urlFromForm(form) {
    const params = new URLSearchParams();
    new FormData(form).forEach((value, key) => {
      if (typeof value === 'string' && value.trim() !== '') params.append(key, value);
    });
    const url = new URL(form.action, window.location.origin);
    url.search = params.toString();
    return url.toString();
  }

  /**
   * @param {string} href page URL to show
   * @param {boolean} [push] add to history
   * @param {boolean} [toTop] scroll to the top of the results (pagination)
   */
  async #load(href, push = true, toTop = false) {
    const sectionId = this.dataset.sectionId;
    if (!sectionId) return;
    this.#request?.abort();
    const request = (this.#request = new AbortController());
    this.setAttribute('aria-busy', 'true');

    try {
      const url = new URL(href, window.location.origin);
      url.searchParams.set('section_id', sectionId);
      const response = await fetch(url, { signal: request.signal });
      const fresh = parseHTML(await response.text()).querySelector(`facet-filters[data-section-id="${CSS.escape(sectionId)}"]`);
      if (!fresh) return;

      const focused = document.activeElement;
      const focusId = focused instanceof HTMLElement && this.contains(focused) ? focused.id : '';
      const open = new Set(
        Array.from(this.querySelectorAll('details.facet[open]')).map((el) => /** @type {HTMLElement} */ (el).dataset.facetKey)
      );
      const closed = new Set(
        Array.from(this.querySelectorAll('details.facet:not([open])')).map((el) => /** @type {HTMLElement} */ (el).dataset.facetKey)
      );

      const expanded = new Set(
        Array.from(this.querySelectorAll('[data-facet-more][aria-expanded="true"]')).map(
          (el) => /** @type {HTMLElement} */ (el.closest('details.facet'))?.dataset.facetKey
        )
      );

      this.querySelectorAll('[data-facets-update]').forEach((region) => {
        const key = /** @type {HTMLElement} */ (region).dataset.facetsUpdate || '';
        const replacement = fresh.querySelector(`[data-facets-update="${CSS.escape(key)}"]`);
        if (replacement) region.replaceWith(document.importNode(replacement, true));
      });

      this.querySelectorAll('details.facet').forEach((el) => {
        const details = /** @type {HTMLDetailsElement} */ (el);
        if (open.has(details.dataset.facetKey)) details.open = true;
        if (closed.has(details.dataset.facetKey)) details.open = false;
        if (expanded.has(details.dataset.facetKey)) details.querySelector('[data-facet-more]')?.setAttribute('aria-expanded', 'true');
      });
      if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });

      const address = new URL(href, window.location.origin);
      address.searchParams.delete('section_id');
      if (push) window.history.pushState({ facets: true }, '', address.toString());
      if (toTop) this.scrollIntoView({ block: 'start', behavior: 'smooth' });
    } catch (error) {
      if (/** @type {Error} */ (error).name !== 'AbortError') window.location.href = href;
    } finally {
      if (this.#request === request) this.removeAttribute('aria-busy');
    }
  }
}

Component.define('facet-filters', FacetFilters);
