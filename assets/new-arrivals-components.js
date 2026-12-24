/**
 * New Arrivals Showcase — product card shell + image gallery scrub (horizontal hover / touch).
 * Gallery images after the first load on the first hover, touch or focus of the card.
 */
(function () {
  class NewArrivalsProductCard extends HTMLElement {
    connectedCallback() {
      if (this.hasAttribute('data-new-arrivals-card-ready')) return;
      this.setAttribute('data-new-arrivals-card-ready', '1');
    }
  }

  class NewArrivalsProductGallery extends HTMLElement {
    connectedCallback() {
      if (this.hasAttribute('data-new-arrivals-gallery-ready')) return;

      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      var imgs = this.querySelectorAll('.new-arrivals-card__gallery-img');
      if (imgs.length < 2) {
        var bar = this.querySelector('.new-arrivals-card__gallery-bar');
        if (bar) bar.setAttribute('hidden', '');
        return;
      }

      this.setAttribute('data-new-arrivals-gallery-ready', '1');

      var link = this.closest('.new-arrivals-card__media-link');
      if (!link) return;

      var segs = this.querySelectorAll('.new-arrivals-card__gallery-bar-seg');

      // The images after the first are written with data-src / data-srcset (snippets/new-arrivals-card.liquid):
      // they load on the first hover, touch or keyboard focus, not with the page.
      var gallery = this;
      function loadRest() {
        gallery.querySelectorAll('img[data-srcset], img[data-src]').forEach(function (img) {
          if (img.dataset.srcset) img.srcset = img.dataset.srcset;
          if (img.dataset.src) img.src = img.dataset.src;
          img.removeAttribute('data-srcset');
          img.removeAttribute('data-src');
        });
      }
      ['pointerenter', 'touchstart', 'focusin'].forEach(function (type) {
        link.addEventListener(type, loadRest, { once: true, passive: true });
      });

      function setActive(i) {
        var n = imgs.length;
        var ix = Math.max(0, Math.min(i, n - 1));
        for (var j = 0; j < n; j++) {
          imgs[j].classList.toggle('is-active', j === ix);
          if (segs[j]) segs[j].classList.toggle('is-active', j === ix);
        }
      }

      function pickIndex(clientX) {
        var rect = link.getBoundingClientRect();
        var w = rect.width;
        if (w < 2) return 0;
        var ratio = Math.max(0, Math.min(1, (clientX - rect.left) / w));
        return Math.min(imgs.length - 1, Math.floor(ratio * imgs.length));
      }

      // [data-scrubbing] while the images are being scrubbed: a chosen swatch's image (assets/card-swatches.js)
      // steps aside so the scrub shows, and comes back when it ends
      function stop() {
        link.removeAttribute('data-scrubbing');
        setActive(0);
      }
      link.addEventListener('mousemove', function (e) {
        link.setAttribute('data-scrubbing', '');
        setActive(pickIndex(e.clientX));
      });
      link.addEventListener('mouseleave', stop);
      link.addEventListener(
        'touchmove',
        function (e) {
          // Cards in a swipe carousel: the finger moves the carousel, not the images
          if (link.closest('[data-no-touch-scrub]')) return;
          link.setAttribute('data-scrubbing', '');
          if (e.touches && e.touches[0]) setActive(pickIndex(e.touches[0].clientX));
        },
        { passive: true }
      );
      link.addEventListener('touchend', stop);
      link.addEventListener('touchcancel', stop);
    }
  }

  if (!customElements.get('new-arrivals-product-card')) {
    customElements.define('new-arrivals-product-card', NewArrivalsProductCard);
  }
  if (!customElements.get('new-arrivals-product-gallery')) {
    customElements.define('new-arrivals-product-gallery', NewArrivalsProductGallery);
  }
})();
