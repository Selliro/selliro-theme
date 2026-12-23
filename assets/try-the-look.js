/**
 * Try the look — <try-the-look>
 *
 * A ring (or line) of look images driven by a critically damped spring. Drag, swipe, arrow keys, ticks and the
 * arrows move it; autoplay advances it until the shopper takes over. The front look's pieces show in the panel,
 * where shoppers pick options and add one piece or the whole look to the cart (one /cart/add.js request, then a
 * "cart:update" event so the header count and cart drawer refresh). "View look" opens a dialog with pins.
 * The bundle discount is display only; a real discount needs an automatic discount in Shopify admin.
 */
(() => {
  if (customElements.get('try-the-look')) return;

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = (n) => String(n).padStart(2, '0');

  /** Shopify money format → string. Amounts are in the smallest currency unit. */
  function formatMoney(cents, format) {
    const fmt = format || '${{amount}}';
    const value = Number(cents) || 0;
    const group = (number, precision, thousands = ',', decimal = '.') => {
      const [whole, frac] = (number / 100).toFixed(precision).split('.');
      const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, thousands);
      return frac ? grouped + decimal + frac : grouped;
    };
    return fmt.replace(/\{\{\s*(\w+)\s*\}\}/, (_, key) => {
      switch (key) {
        case 'amount_no_decimals':
          return group(value, 0);
        case 'amount_with_comma_separator':
          return group(value, 2, '.', ',');
        case 'amount_no_decimals_with_comma_separator':
          return group(value, 0, '.', ',');
        case 'amount_with_apostrophe_separator':
          return group(value, 2, "'", '.');
        case 'amount_with_space_separator':
          return group(value, 2, ' ', ',');
        default:
          return group(value, 2);
      }
    });
  }

  const SPRING_K = 95;
  const SPRING_C = 2 * Math.sqrt(SPRING_K);
  const MIN_FIGURES = 6;

  class TryTheLook extends HTMLElement {
    connectedCallback() {
      this.stage = this.querySelector('.ttl__stage');
      this.ring = this.querySelector('.ttl__ring');
      if (!this.stage || !this.ring) return;

      this.looks = Array.from(this.ring.querySelectorAll('.ttl__fig'));
      this.n = this.looks.length;
      this.panels = Array.from(this.querySelectorAll('[data-look-panel]'));
      this.views = Array.from(this.querySelectorAll('[data-look-view]'));
      this.ticks = Array.from(this.querySelectorAll('[data-ttl-go]'));
      this.dialog = this.querySelector('.ttl__dialog');
      this.nameEl = this.querySelector('[data-ttl-name]');
      this.countEl = this.querySelector('[data-ttl-count]');
      this.sweep = this.querySelector('.ttl__sweep');
      this.playBtn = this.querySelector('[data-ttl-play]');
      this.cursor = this.querySelector('.ttl__cursor');
      this.cursorLabel = this.querySelector('[data-ttl-cursor]');
      this.names = this.looks.map((fig) => fig.dataset.name || '');
      this.discount = Number(this.dataset.discount) || 0;
      this.required = (this.dataset.required || '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);

      this.figs = this.looks.slice();
      if (this.n > 1 && this.n < MIN_FIGURES) {
        const reps = Math.ceil(MIN_FIGURES / this.n);
        for (let r = 1; r < reps; r++) {
          this.looks.forEach((fig) => {
            const clone = /** @type {HTMLElement} */ (fig.cloneNode(true));
            clone.setAttribute('aria-hidden', 'true');
            clone.tabIndex = -1;
            clone.removeAttribute('data-shopify-editor-block');
            clone.classList.remove('is-front');
            clone.dataset.clone = 'true';
            this.ring.appendChild(clone);
            this.figs.push(clone);
          });
        }
      }
      this.count = this.figs.length;

      this.pos = 0;
      this.target = 0;
      this.vel = 0;
      this.active = 0;
      this.duration = (Number(this.dataset.speed) || 5) * 1000;
      this.remaining = this.duration;
      this.autoplay = this.dataset.autoplay === 'true' && this.n > 1 && !reducedMotion();
      this.stopped = !this.autoplay;
      this.hoverPaused = false;
      this.visible = false;

      this.setupItems();
      this.bind();
      this.measure();
      this.render();

      this.resizeObserver = new ResizeObserver(() => {
        this.measure();
        this.render();
      });
      this.resizeObserver.observe(this.stage);

      this.io = new IntersectionObserver(
        (entries) => {
          this.visible = entries[0].isIntersecting;
          if (this.visible) this.play();
          else this.pause();
        },
        { threshold: 0.35 }
      );
      this.io.observe(this.stage);

      if (this.playBtn && !this.autoplay) this.playBtn.hidden = true;
      if (this.stopped) this.classList.add('is-stopped');
    }

    disconnectedCallback() {
      if (this.resizeObserver) this.resizeObserver.disconnect();
      if (this.io) this.io.disconnect();
      cancelAnimationFrame(this.raf);
      clearTimeout(this.timer);
      if (this.onVisibility) document.removeEventListener('visibilitychange', this.onVisibility);
    }

    /* ---------------- layout ---------------- */

    measure() {
      this.W = this.stage.clientWidth;
      this.H = this.stage.clientHeight;
      this.isLine = this.dataset.layout === 'line' || window.matchMedia('(max-width: 749px)').matches;
      this.unit = this.isLine ? this.W * 0.42 : this.W * 0.3;
      this.blur = this.classList.contains('ttl--blur') && !reducedMotion();
    }

    render() {
      const C = this.count;
      const W = this.W;
      const H = this.H;
      for (let i = 0; i < C; i++) {
        const fig = this.figs[i];
        let d = mod(i - this.pos, C);
        if (d > C / 2) d -= C;
        let x;
        let y = 0;
        let s;
        let o;
        let b;
        let z;
        if (this.n === 1) {
          x = 0;
          s = 1;
          o = 1;
          b = 0;
          z = 100;
        } else if (this.isLine) {
          const a = Math.abs(d);
          x = d * W * (W < 750 ? 0.56 : 0.42);
          s = 1 - Math.min(a, 2) * 0.18;
          o = clamp(1.5 - a * 0.55, 0, 1);
          b = Math.min(a, 2) * 2;
          z = 100 - Math.round(a * 10);
        } else {
          const theta = (d * 2 * Math.PI) / C;
          const R = W * 0.38;
          const depth = (1 - Math.cos(theta)) * R;
          const P = W * 0.75;
          x = Math.sin(theta) * R;
          s = P / (P + depth);
          y = -(1 - s) * H * 0.5;
          const front = (Math.cos(theta) + 1) / 2;
          o = 0.3 + 0.7 * front;
          b = (1 - front) * 5;
          z = 1000 - Math.round(depth);
        }
        fig.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
        fig.style.opacity = o.toFixed(3);
        fig.style.zIndex = String(z);
        fig.style.filter = this.blur && b > 0.15 ? `blur(${b.toFixed(2)}px)` : '';
        fig.style.pointerEvents = o < 0.35 ? 'none' : '';
        fig.classList.toggle('is-front', Math.abs(d) < 0.5);
        if (!fig.dataset.clone) fig.tabIndex = Math.abs(d) < 0.5 ? 0 : -1;
      }
    }

    /* ---------------- motion ---------------- */

    kick() {
      if (reducedMotion()) {
        this.pos = this.target;
        this.vel = 0;
        this.render();
        return;
      }
      if (this.raf) return;
      let last = performance.now();
      const frame = (now) => {
        const dt = Math.min(0.032, (now - last) / 1000);
        last = now;
        if (!this.dragging) {
          const acc = SPRING_K * (this.target - this.pos) - SPRING_C * this.vel;
          this.vel += acc * dt;
          this.pos += this.vel * dt;
        }
        this.render();
        if (!this.dragging && Math.abs(this.target - this.pos) < 0.0005 && Math.abs(this.vel) < 0.0005) {
          this.pos = this.target;
          this.vel = 0;
          this.render();
          this.raf = 0;
          return;
        }
        this.raf = requestAnimationFrame(frame);
      };
      this.raf = requestAnimationFrame(frame);
    }

    lookAt(position) {
      return mod(Math.round(position), this.count) % this.n;
    }

    setTarget(t) {
      this.target = t;
      this.kick();
      this.syncActive();
    }

    step(dir) {
      this.setTarget(Math.round(this.target) + dir);
    }

    goTo(index) {
      const c = Math.round(this.target);
      let diff = index - this.lookAt(c);
      if (diff > this.n / 2) diff -= this.n;
      if (diff < -this.n / 2) diff += this.n;
      this.setTarget(c + diff);
    }

    syncActive() {
      const idx = this.lookAt(this.target);
      if (idx === this.active) return;
      this.active = idx;
      this.ticks.forEach((tick, i) => {
        tick.classList.toggle('is-active', i === idx);
        if (i === idx) tick.setAttribute('aria-current', 'true');
        else tick.removeAttribute('aria-current');
      });
      this.panels.forEach((panel, i) => {
        panel.hidden = i !== idx;
      });
      if (this.countEl) this.countEl.textContent = pad(idx + 1);
      if (this.nameEl) {
        this.nameEl.classList.add('is-swapping');
        clearTimeout(this.nameTimer);
        this.nameTimer = setTimeout(() => {
          this.nameEl.textContent = this.names[idx] || '';
          this.nameEl.classList.remove('is-swapping');
        }, reducedMotion() ? 0 : 180);
      }
      if (this.sweep && !reducedMotion()) {
        this.sweep.classList.remove('is-on');
        void this.sweep.offsetWidth;
        this.sweep.classList.add('is-on');
      }
      this.restartTimer();
    }

    /* ---------------- autoplay ---------------- */

    restartTimer() {
      this.remaining = this.duration;
      if (this.stopped) return;
      this.classList.remove('is-playing');
      void this.offsetWidth;
      this.play();
    }

    play() {
      if (this.stopped || this.hoverPaused || !this.visible || document.hidden) return;
      clearTimeout(this.timer);
      this.style.setProperty('--ttl-dur', `${this.duration}ms`);
      this.classList.add('is-playing');
      this.classList.remove('is-paused');
      this.startedAt = performance.now();
      this.timer = setTimeout(() => {
        this.timer = 0;
        this.step(1);
      }, this.remaining);
    }

    pause() {
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = 0;
        this.remaining = Math.max(200, this.remaining - (performance.now() - this.startedAt));
      }
      this.classList.add('is-paused');
    }

    stop() {
      if (this.stopped) return;
      this.stopped = true;
      this.pause();
      this.classList.remove('is-playing', 'is-paused');
      this.classList.add('is-stopped');
      if (this.playBtn) {
        this.playBtn.setAttribute('aria-pressed', 'true');
        this.playBtn.setAttribute('aria-label', this.playBtn.dataset.labelPlay || '');
      }
      if (this.countEl) this.countEl.parentElement.setAttribute('aria-live', 'polite');
    }

    resume() {
      this.stopped = false;
      this.classList.remove('is-stopped');
      if (this.playBtn) {
        this.playBtn.setAttribute('aria-pressed', 'false');
        this.playBtn.setAttribute('aria-label', this.playBtn.dataset.labelPause || '');
      }
      if (this.countEl) this.countEl.parentElement.setAttribute('aria-live', 'off');
      this.restartTimer();
    }

    /* ---------------- events ---------------- */

    bind() {
      const stage = this.stage;

      stage.addEventListener('pointerdown', (e) => {
        if (this.n < 2 || e.button > 0 || e.target.closest('.ttl__ui')) return;
        this.dragging = true;
        this.moved = false;
        this.startX = e.clientX;
        this.startPos = this.pos;
        this.lastX = e.clientX;
        this.lastT = performance.now();
        this.dragVel = 0;
        this.pointerId = e.pointerId;
        this.stop();
      });

      stage.addEventListener('pointermove', (e) => {
        this.moveCursor(e);
        if (!this.dragging || e.pointerId !== this.pointerId) return;
        const dx = e.clientX - this.startX;
        if (!this.moved && Math.abs(dx) > 6) {
          this.moved = true;
          this.classList.add('is-dragging');
          try {
            stage.setPointerCapture(e.pointerId);
          } catch (_) {
            /* pointer already released */
          }
          this.kick();
        }
        if (!this.moved) return;
        const now = performance.now();
        const dt = Math.max(1, now - this.lastT) / 1000;
        this.dragVel = 0.8 * (-(e.clientX - this.lastX) / this.unit / dt) + 0.2 * this.dragVel;
        this.lastX = e.clientX;
        this.lastT = now;
        this.pos = this.startPos - dx / this.unit;
        this.target = this.pos;
        if (reducedMotion()) this.render();
        this.syncActive();
      });

      const release = (e) => {
        if (!this.dragging || (e && e.pointerId !== this.pointerId)) return;
        this.dragging = false;
        this.classList.remove('is-dragging');
        if (this.moved) {
          this.suppressClick = true;
          setTimeout(() => (this.suppressClick = false), 50);
          const fling = clamp(this.dragVel * 0.18, -2, 2);
          this.vel = reducedMotion() ? 0 : this.dragVel * 0.5;
          this.setTarget(Math.round(this.pos + fling));
        }
      };
      stage.addEventListener('pointerup', release);
      stage.addEventListener('pointercancel', release);
      stage.addEventListener('lostpointercapture', release);

      this.ring.addEventListener('click', (e) => {
        const fig = e.target.closest('.ttl__fig');
        if (!fig || this.suppressClick) return;
        this.stop();
        if (fig.classList.contains('is-front')) this.openView(this.active);
        else this.goTo(Number(fig.dataset.index));
      });

      stage.addEventListener('keydown', (e) => {
        if (this.n < 2 || e.target.closest('.ttl__ticks, .ttl__view-btn, .ttl__play')) return;
        const map = { ArrowLeft: -1, ArrowRight: 1 };
        if (e.key in map) {
          e.preventDefault();
          this.stop();
          this.step(map[e.key]);
        } else if (e.key === 'Home' || e.key === 'End') {
          e.preventDefault();
          this.stop();
          this.goTo(e.key === 'Home' ? 0 : this.n - 1);
        }
      });

      stage.addEventListener(
        'wheel',
        (e) => {
          if (this.n < 2 || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 4) return;
          e.preventDefault();
          this.stop();
          const now = performance.now();
          if (now - (this.lastWheel || 0) < 380) return;
          this.lastWheel = now;
          this.step(e.deltaX > 0 ? 1 : -1);
        },
        { passive: false }
      );

      this.querySelector('[data-ttl-prev]')?.addEventListener('click', () => {
        this.stop();
        this.step(-1);
      });
      this.querySelector('[data-ttl-next]')?.addEventListener('click', () => {
        this.stop();
        this.step(1);
      });
      this.ticks.forEach((tick) =>
        tick.addEventListener('click', () => {
          this.stop();
          this.goTo(Number(tick.dataset.ttlGo));
        })
      );
      this.playBtn?.addEventListener('click', () => {
        if (this.stopped) this.resume();
        else this.stop();
      });
      this.querySelector('[data-ttl-open]')?.addEventListener('click', () => {
        this.stop();
        this.openView(this.active);
      });

      const panel = this.querySelector('.ttl__panel');
      const hoverPause = (on) => {
        this.hoverPaused = on;
        if (on) this.pause();
        else this.play();
      };
      [panel, stage].forEach((el) => {
        if (!el) return;
        el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && hoverPause(true));
        el.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && hoverPause(false));
      });
      panel?.addEventListener('focusin', () => this.stop());

      this.onVisibility = () => (document.hidden ? this.pause() : this.play());
      document.addEventListener('visibilitychange', this.onVisibility);

      // Custom cursor
      this.cursorOn = this.dataset.cursor === 'true' && !!this.cursor && finePointer();
      if (this.cursorOn) {
        this.classList.add('has-cursor');
        stage.addEventListener('pointerleave', () => this.classList.remove('cursor-on', 'cursor-view'));
      }

      // Dialog
      if (this.dialog) {
        this.dialog.addEventListener('click', (e) => {
          if (e.target === this.dialog) this.dialog.close();
          const closer = e.target.closest('[data-ttl-close]');
          if (closer) {
            this.dialog.close();
            if (closer.hasAttribute('data-ttl-focus-panel')) this.focusPanel();
          }
          const pin = e.target.closest('[data-pin]');
          if (pin && !closer) {
            this.dialog.close();
            this.focusItem(Number(pin.dataset.pin));
          }
        });
        const hot = (e, on) => {
          const el = e.target.closest('[data-pin]');
          if (el) this.setHot(Number(el.dataset.pin), on);
        };
        ['pointerover', 'focusin'].forEach((t) => this.dialog.addEventListener(t, (e) => hot(e, true)));
        ['pointerout', 'focusout'].forEach((t) => this.dialog.addEventListener(t, (e) => hot(e, false)));
        this.dialog.addEventListener('close', () => {
          this.setHot(0, false);
          if (this.returnFocus && !this.focusedAfterClose) this.returnFocus.focus({ preventScroll: true });
          this.focusedAfterClose = false;
        });
      }

      // Theme editor
      document.addEventListener('shopify:block:select', (e) => {
        if (!this.contains(e.target)) return;
        const fig = e.target.closest('.ttl__fig');
        if (!fig) return;
        this.stop();
        this.goTo(Number(fig.dataset.index));
      });
    }

    moveCursor(e) {
      if (!this.cursorOn || e.pointerType !== 'mouse') return;
      const r = this.stage.getBoundingClientRect();
      this.cursor.style.setProperty('--cx', `${e.clientX - r.left}px`);
      this.cursor.style.setProperty('--cy', `${e.clientY - r.top}px`);
      const overUi = !!e.target.closest('.ttl__ui');
      const view = !this.dragging && !!e.target.closest('.ttl__fig.is-front');
      this.classList.toggle('cursor-on', !overUi);
      this.classList.toggle('cursor-view', view);
      const label = view || this.n < 2 ? this.dataset.textView : this.dataset.textDrag;
      if (this.cursorLabel && this.cursorLabel.textContent !== label) this.cursorLabel.textContent = label;
    }

    /* ---------------- view dialog ---------------- */

    openView(index) {
      if (!this.dialog) return;
      this.views.forEach((v, i) => (v.hidden = i !== index));
      this.returnFocus = document.activeElement;
      const from = this.figs.find((f) => f.classList.contains('is-front'));
      const fromRect = from ? from.getBoundingClientRect() : null;
      this.dialog.showModal();
      const img = this.views[index]?.querySelector('.ttl__view-img');
      if (!img || !fromRect || reducedMotion() || !img.animate) return;
      const to = img.getBoundingClientRect();
      if (!to.width || !to.height) return;
      const sx = fromRect.width / to.width;
      const sy = fromRect.height / to.height;
      const dx = fromRect.left + fromRect.width / 2 - (to.left + to.width / 2);
      const dy = fromRect.top + fromRect.height / 2 - (to.top + to.height / 2);
      img.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, opacity: 0.6 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
    }

    setHot(pin, on) {
      const scope = [this.panels[this.active], this.views[this.active]].filter(Boolean);
      scope.forEach((root) =>
        root.querySelectorAll('[data-pin]').forEach((el) => {
          el.classList.toggle('is-hot', on && Number(el.dataset.pin) === pin);
        })
      );
    }

    focusPanel() {
      this.focusedAfterClose = true;
      const panel = this.panels[this.active];
      if (!panel) return;
      panel.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
      const first = panel.querySelector('.ttl__item-title');
      if (first) first.focus({ preventScroll: true });
    }

    focusItem(pin) {
      this.focusedAfterClose = true;
      const panel = this.panels[this.active];
      const item = panel && panel.querySelector(`[data-ttl-item][data-pin="${pin}"]`);
      if (!item) return;
      item.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
      this.setHot(pin, true);
      setTimeout(() => this.setHot(pin, false), 1600);
      const toggle = item.querySelector('[data-ttl-toggle]');
      if (toggle) {
        this.openOptions(item, true);
        const pill = item.querySelector('.ttl__pill');
        (pill || toggle).focus({ preventScroll: true });
      } else {
        (item.querySelector('[data-ttl-add]') || item.querySelector('.ttl__item-title'))?.focus({ preventScroll: true });
      }
    }

    /* ---------------- items + cart ---------------- */

    setupItems() {
      this.querySelectorAll('[data-ttl-item]').forEach((item) => {
        const data = item.querySelector('[data-ttl-variants]');
        const state = { item, variant: null, selected: [], variants: [], fieldsets: [] };
        item._ttl = state;

        if (!data) {
          const btn = item.querySelector('[data-ttl-add]');
          state.variant = btn && !btn.disabled ? { id: Number(btn.dataset.variantId), available: true, price: Number(item.dataset.price) } : null;
          state.single = true;
          state.soldOut = !state.variant;
          btn?.addEventListener('click', () => this.addItems([state], btn));
          return;
        }

        let json = { selected: [], variants: [] };
        try {
          json = JSON.parse(data.textContent);
        } catch (_) {
          /* malformed JSON — leave pickers inert */
        }
        state.variants = json.variants || [];
        state.fieldsets = Array.from(item.querySelectorAll('.ttl__opt'));
        state.selected = state.fieldsets.map((fs, i) => {
          const name = (fs.dataset.optionName || '').trim().toLowerCase();
          const needsChoice = this.required.includes(name) && fs.querySelectorAll('.ttl__pill').length > 1;
          return needsChoice ? null : (json.selected || [])[i] ?? null;
        });

        state.fieldsets.forEach((fs, i) => {
          fs.addEventListener('click', (e) => {
            const pill = e.target.closest('.ttl__pill');
            if (!pill) return;
            state.selected[i] = pill.dataset.value;
            this.updateItem(state);
          });
        });
        item.querySelector('[data-ttl-toggle]')?.addEventListener('click', () => this.openOptions(item));
        const add = item.querySelector('.ttl__opts-add');
        add?.addEventListener('click', () => this.addItems([state], add));
        this.updateItem(state, true);
      });
    }

    openOptions(item, force) {
      const toggle = item.querySelector('[data-ttl-toggle]');
      const opts = item.querySelector('.ttl__opts');
      if (!toggle || !opts) return;
      const open = force === true ? true : toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      opts.hidden = !open;
    }

    updateItem(state, initial) {
      const { item, selected, variants, fieldsets } = state;
      fieldsets.forEach((fs, i) => {
        fs.querySelectorAll('.ttl__pill').forEach((pill) => {
          const value = pill.dataset.value;
          pill.setAttribute('aria-pressed', String(selected[i] === value));
          const possible = variants.some(
            (v) => v.available && v.options[i] === value && v.options.every((o, j) => j === i || selected[j] == null || selected[j] === o)
          );
          pill.classList.toggle('is-unavailable', !possible);
        });
      });

      const complete = selected.every((v) => v != null);
      const match = complete ? variants.find((v) => v.options.every((o, j) => o === selected[j])) : null;
      state.variant = match && match.available ? match : null;
      state.soldOut = !!match && !match.available;

      const priceEl = item.querySelector('[data-ttl-price]');
      if (match && priceEl) {
        priceEl.textContent = formatMoney(match.price, this.dataset.moneyFormat);
        item.dataset.price = String(match.price);
      }
      const choice = item.querySelector('[data-ttl-choice]');
      if (choice) {
        const picked = selected.filter((v, i) => v != null && fieldsets[i].querySelectorAll('.ttl__pill').length > 1);
        choice.textContent = picked.join(' · ');
      }
      const add = item.querySelector('.ttl__opts-add');
      if (add) {
        add.disabled = !state.variant;
        if (state.soldOut) add.textContent = this.dataset.textSoldOut;
        else if (!add.classList.contains('is-done')) add.textContent = add.dataset.label || (add.dataset.label = add.textContent.trim());
      }
      if (state.variant) item.classList.remove('needs-choice');
      if (!initial) this.updateBundle(item.closest('[data-look-panel]'));
    }

    updateBundle(panel) {
      if (!panel) return;
      const totalEl = panel.querySelector('[data-ttl-total]');
      const bundleEl = panel.querySelector('[data-ttl-bundle]');
      const saveEl = panel.querySelector('[data-ttl-save]');
      if (!bundleEl) return;
      const total = Array.from(panel.querySelectorAll('[data-ttl-item]')).reduce((sum, el) => sum + (Number(el.dataset.price) || 0), 0);
      const off = Math.floor((total * this.discount) / 100);
      const fmt = this.dataset.moneyFormat;
      if (totalEl) totalEl.textContent = formatMoney(total, fmt);
      bundleEl.textContent = formatMoney(total - off, fmt);
      if (saveEl) saveEl.textContent = (this.dataset.textSave || '').replace('[amount]', formatMoney(off, fmt));
    }

    async addItems(states, button) {
      const panel = button.closest('[data-look-panel]');
      const msg = panel && panel.querySelector('[data-ttl-msg]');
      const items = states.filter((s) => s.variant);
      if (!items.length) return;
      await this.post(items, button, msg, panel, false);
    }

    async addLook(panel, button) {
      const states = Array.from(panel.querySelectorAll('[data-ttl-item]'))
        .map((el) => el._ttl)
        .filter(Boolean);
      const missing = states.filter((s) => !s.variant && !s.soldOut);
      const msg = panel.querySelector('[data-ttl-msg]');
      if (missing.length) {
        missing.forEach((s, i) => {
          s.item.classList.add('needs-choice');
          this.openOptions(s.item, true);
          if (i === 0) {
            s.item.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
            const fs = s.fieldsets[s.selected.findIndex((v) => v == null)];
            fs?.querySelector('.ttl__pill:not(.is-unavailable)')?.focus({ preventScroll: true });
          }
        });
        if (msg) msg.textContent = (this.dataset.textPick || '').replace('[items]', missing.map((s) => s.item.dataset.title).join(', '));
        return;
      }
      const ready = states.filter((s) => s.variant);
      if (!ready.length) {
        if (msg) msg.textContent = this.dataset.textSoldOut;
        return;
      }
      await this.post(ready, button, msg, panel, true);
    }

    async post(states, button, msg, panel, whole) {
      const form = new FormData();
      states.forEach((s, i) => {
        form.append(`items[${i}][id]`, String(s.variant.id));
        form.append(`items[${i}][quantity]`, '1');
      });
      const label = button.querySelector('[data-ttl-add-all-label]') || button;
      if (!button.dataset.label) button.dataset.label = label.textContent.trim();
      button.setAttribute('aria-busy', 'true');
      button.disabled = true;
      if (msg) msg.textContent = '';
      const addUrl = `${(this.dataset.cartAddUrl || '/cart/add').replace(/\.js$/, '')}.js`;
      try {
        const res = await fetch(addUrl, {
          method: 'POST',
          headers: { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' },
          body: form,
        });
        const json = await res.json();
        if (!res.ok || json.status) throw new Error(json.description || json.message || this.dataset.textError);
        document.dispatchEvent(
          new CustomEvent('cart:update', {
            bubbles: true,
            detail: {
              resource: json,
              sourceId: 'try-the-look',
              data: { source: 'product-form-component', itemCount: states.length },
            },
          })
        );
        button.classList.add('is-done');
        label.textContent = whole ? this.dataset.textAddedAll : this.dataset.textAdded;
        if (whole && msg) msg.textContent = this.dataset.textAddedAll;
        const link = panel && panel.querySelector('[data-ttl-cart-link]');
        if (link) link.hidden = false;
        clearTimeout(button._ttlTimer);
        button._ttlTimer = setTimeout(() => {
          button.classList.remove('is-done');
          label.textContent = button.dataset.label;
        }, 2600);
      } catch (error) {
        if (msg) msg.textContent = (error && error.message) || this.dataset.textError;
      } finally {
        button.removeAttribute('aria-busy');
        button.disabled = false;
      }
    }

  }

  customElements.define('try-the-look', TryTheLook);

  // "Add full look" buttons (delegated once for every section on the page).
  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('[data-ttl-add-all]');
    if (!btn) return;
    const host = btn.closest('try-the-look');
    const panel = btn.closest('[data-look-panel]');
    if (host && panel) host.addLook(panel, btn);
  });
})();
