/**
 * Whispo — spotlight reveal (sections/spotlight-reveal.liquid).
 * Moves the light (--sl-x / --sl-y on the element) towards the pointer with easing. Touch users drag to move it.
 * Without a pointer the light drifts on a slow figure-of-eight. Runs only while the section is on screen.
 * Reduced motion: the light jumps straight to the pointer and never drifts.
 */
class SpotlightReveal extends HTMLElement {
  connectedCallback() {
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.drift = this.dataset.drift === 'true' && !this.reduced;
    this.start = {
      x: parseFloat(this.dataset.startX || '65'),
      y: parseFloat(this.dataset.startY || '50'),
    };
    // Phones: text sits at the bottom and the image is narrow, so the light starts nearer the centre, higher up
    if (window.matchMedia('(max-width: 749px)').matches) {
      this.start.x = 50 + (this.start.x - 50) * 0.5;
      this.start.y = Math.min(this.start.y, 40);
    }
    this.pos = { ...this.start };
    this.target = { ...this.start };
    this.apply();
    this.pointing = false;
    this.visible = false;
    this.resumeAt = 0;
    this.raf = 0;
    this.stage = this.querySelector('.spotlight__stage') || this;

    this.onMove = this.onMove.bind(this);
    this.onLeave = this.onLeave.bind(this);
    this.tick = this.tick.bind(this);

    this.stage.addEventListener('pointermove', this.onMove, { passive: true });
    this.stage.addEventListener('pointerdown', this.onMove, { passive: true });
    this.stage.addEventListener('pointerleave', this.onLeave, { passive: true });
    this.stage.addEventListener('pointercancel', this.onLeave, { passive: true });

    this.observer = new IntersectionObserver(
      ([entry]) => {
        this.visible = entry.isIntersecting;
        if (this.visible) this.play();
        else this.stop();
      },
      { rootMargin: '100px' }
    );
    this.observer.observe(this);
  }

  disconnectedCallback() {
    this.stop();
    this.observer?.disconnect();
    this.stage?.removeEventListener('pointermove', this.onMove);
    this.stage?.removeEventListener('pointerdown', this.onMove);
    this.stage?.removeEventListener('pointerleave', this.onLeave);
    this.stage?.removeEventListener('pointercancel', this.onLeave);
  }

  /** @param {PointerEvent} event */
  onMove(event) {
    // Touch: only follow while the finger is down, so normal scrolling is not hijacked
    if (event.pointerType === 'touch' && event.buttons === 0 && event.type === 'pointermove') return;
    const rect = this.stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.target.x = ((event.clientX - rect.left) / rect.width) * 100;
    this.target.y = ((event.clientY - rect.top) / rect.height) * 100;
    this.pointing = true;
    if (this.reduced) {
      this.pos = { ...this.target };
      this.apply();
    } else {
      this.play();
    }
  }

  onLeave() {
    this.pointing = false;
    this.resumeAt = performance.now() + 1200;
    if (!this.drift) {
      this.target = { ...this.start };
      if (this.reduced) {
        this.pos = { ...this.start };
        this.apply();
      }
    }
  }

  play() {
    if (this.reduced || this.raf || !this.visible) return;
    this.raf = requestAnimationFrame(this.tick);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /** @param {number} now */
  tick(now) {
    this.raf = 0;
    if (!this.pointing && this.drift && now >= this.resumeAt) {
      const t = now / 1000;
      this.target.x = this.start.x + Math.sin(t * 0.35) * 22;
      this.target.y = this.start.y + Math.sin(t * 0.7 + 0.6) * 16;
    }
    const ease = this.pointing ? 0.14 : 0.04;
    this.pos.x += (this.target.x - this.pos.x) * ease;
    this.pos.y += (this.target.y - this.pos.y) * ease;
    this.apply();

    const settled = Math.abs(this.target.x - this.pos.x) < 0.05 && Math.abs(this.target.y - this.pos.y) < 0.05;
    if (this.visible && (!settled || (this.drift && !this.pointing))) {
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  apply() {
    this.style.setProperty('--sl-x', `${this.pos.x.toFixed(2)}%`);
    this.style.setProperty('--sl-y', `${this.pos.y.toFixed(2)}%`);
  }
}

if (!customElements.get('spotlight-reveal')) customElements.define('spotlight-reveal', SpotlightReveal);
