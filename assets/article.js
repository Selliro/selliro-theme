/**
 * Whispo — blog article (sections/article.liquid). Styles: assets/section-article.css.
 *
 *   <article-progress>     a thin bar along the top of the window that fills as the post is read; it shows once
 *                          the text reaches the upper part of the screen and hides at the end
 *   [data-article-copy]    copies the post's link (or opens the share sheet on touch devices) and confirms with a
 *                          short "Link copied" bubble
 */
import { Component } from '@whispo/component';

class ArticleProgress extends Component {
  #frame = 0;

  setup() {
    const bar = /** @type {HTMLElement | null} */ (this.querySelector('.article__progress-bar'));
    const content = document.querySelector('[data-article-content]');
    if (!bar || !content) return;

    const update = () => {
      this.#frame = 0;
      const rect = content.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight * 0.6);
      const read = Math.min(1, Math.max(0, (window.innerHeight * 0.4 - rect.top) / total));
      bar.style.transform = `scaleX(${read})`;
      this.setAttribute('aria-valuenow', String(Math.round(read * 100)));
      this.classList.toggle('is-visible', rect.top < window.innerHeight * 0.4 && read < 1);
    };
    const queue = () => {
      if (!this.#frame) this.#frame = requestAnimationFrame(update);
    };
    this.on('scroll', queue, { target: window, passive: true });
    this.on('resize', queue, { target: window, passive: true });
    update();
  }

  teardown() {
    cancelAnimationFrame(this.#frame);
  }
}

Component.define('article-progress', ArticleProgress);

document.addEventListener('click', async (event) => {
  const button = event.target instanceof Element ? event.target.closest('[data-article-copy]') : null;
  if (!(button instanceof HTMLElement)) return;
  const url = button.dataset.articleCopy || window.location.href;
  try {
    if (navigator.share && window.matchMedia('(hover: none)').matches) {
      await navigator.share({ url, title: document.title });
      return;
    }
    await navigator.clipboard.writeText(url);
  } catch (error) {
    if (/** @type {Error} */ (error).name === 'AbortError') return; // share sheet closed
    window.prompt('', url); // clipboard blocked: the link can still be copied by hand
    return;
  }
  button.classList.add('is-copied');
  button.dataset.tooltip = button.dataset.copiedLabel || 'Link copied';
  window.clearTimeout(Number(button.dataset.timer));
  button.dataset.timer = String(
    window.setTimeout(() => {
      button.classList.remove('is-copied');
      delete button.dataset.tooltip;
    }, 1800)
  );
});
