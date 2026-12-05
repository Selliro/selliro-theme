/**
 * Whispo — "Pair it with" carousel (<pair-with-carousel>, snippets/product-pair-with.liquid).
 * Styles: assets/section-main-product.css ("Pair with").
 *
 * The cards sit in a native scroll-snap row (.pair-with__list), so touch swiping, trackpads and keyboard
 * scrolling work without script. This adds the previous / next arrows: each press moves by the number of
 * cards fully in view, and an arrow is disabled at its end. The arrows hide (data-overflow absent) when every
 * card already fits. Complementary products arrive after the page loads, so the state is refreshed whenever
 * the content or size changes.
 */
import { Component } from '@whispo/component';

class PairWithCarousel extends Component {
  #frame = 0;

  setup() {
    this.on('click', '[data-pair-step]', (_event, button) => this.#step(Number(button.dataset.pairStep)));
    // Scroll events don't bubble; a capturing listener on the wrapper still hears the list scroll
    this.addEventListener('scroll', () => this.#queue(), { capture: true, passive: true, signal: this.signal });

    const resize = new ResizeObserver(() => this.#queue());
    resize.observe(this);
    const mutation = new MutationObserver(() => this.#queue());
    mutation.observe(this, { childList: true, subtree: true });
    this.signal.addEventListener('abort', () => {
      resize.disconnect();
      mutation.disconnect();
      cancelAnimationFrame(this.#frame);
    });

    this.#update();
  }

  /** @returns {HTMLElement | null} */
  get #track() {
    return this.querySelector('.pair-with__list');
  }

  /** @param {number} direction 1 = next, -1 = previous */
  #step(direction) {
    const track = this.#track;
    const card = track?.firstElementChild;
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const cardWidth = card.getBoundingClientRect().width + gap;
    const perPage = Math.max(1, Math.floor((track.clientWidth + gap) / cardWidth));
    const rtl = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: direction * rtl * perPage * cardWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  #queue() {
    if (!this.#frame) {
      this.#frame = requestAnimationFrame(() => {
        this.#frame = 0;
        this.#update();
      });
    }
  }

  #update() {
    const track = this.#track;
    const [previous, next] = this.querySelectorAll('[data-pair-step]');
    if (!track || !(previous instanceof HTMLButtonElement) || !(next instanceof HTMLButtonElement)) return;
    const max = track.scrollWidth - track.clientWidth;
    const position = Math.abs(track.scrollLeft);
    this.toggleAttribute('data-overflow', max > 1);
    previous.disabled = position <= 1;
    next.disabled = position >= max - 1;
  }
}

Component.define('pair-with-carousel', PairWithCarousel);
