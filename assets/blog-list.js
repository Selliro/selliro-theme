/**
 * Whispo — blog page grid / list switch (<blog-list-view>, sections/blog.liquid).
 * Styles: assets/section-blog-list.css ("List view").
 *
 * [data-blog-view] buttons set data-view="grid" | "list" on the element; aria-pressed marks the current one. The
 * choice is remembered in this browser (localStorage); without one the section's "Default view" is used.
 * Where the browser supports view transitions, each card on screen glides to its new place (not with reduced
 * motion).
 */
import { Component } from '@whispo/component';

const STORAGE_KEY = 'whispo:blog-view';
const VIEWS = ['grid', 'list'];

const readStored = () => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value && VIEWS.includes(value) ? value : null;
  } catch {
    return null;
  }
};

class BlogListView extends Component {
  setup() {
    const hasSwitch = Boolean(this.querySelector('[data-blog-view]'));
    this.#apply((hasSwitch && readStored()) || this.dataset.defaultView || 'grid');
    this.on('click', '[data-blog-view]', (_event, button) => this.#switchTo(button.dataset.blogView || 'grid'));
  }

  /** @param {string} view */
  #switchTo(view) {
    if (!VIEWS.includes(view) || view === this.dataset.view) return;
    try {
      localStorage.setItem(STORAGE_KEY, view);
    } catch {
      /* Storage unavailable: the switch still works for this visit */
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof document.startViewTransition !== 'function' || reduceMotion) {
      this.#apply(view);
      return;
    }

    // Name the cards near the screen so each one morphs from its old box to its new one
    const cards = /** @type {HTMLElement[]} */ (Array.from(this.querySelectorAll('.blog-card'))).filter((card) => {
      const rect = card.getBoundingClientRect();
      return rect.bottom > -200 && rect.top < window.innerHeight + 200;
    });
    cards.forEach((card, index) => card.style.setProperty('view-transition-name', `blog-card-${index}`));
    const transition = document.startViewTransition(() => this.#apply(view));
    transition.finished.finally(() => cards.forEach((card) => card.style.removeProperty('view-transition-name')));
  }

  /** @param {string} view */
  #apply(view) {
    this.dataset.view = VIEWS.includes(view) ? view : 'grid';
    this.querySelectorAll('[data-blog-view]').forEach((button) => {
      button.setAttribute('aria-pressed', String(/** @type {HTMLElement} */ (button).dataset.blogView === this.dataset.view));
    });
  }
}

Component.define('blog-list-view', BlogListView);
