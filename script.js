(() => {
  "use strict";

  const STORAGE_KEY = "birthday_template_config_v1";
  const defaultConfig = window.BIRTHDAY_CONFIG || {};
  function loadInitialConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return {
          ...structuredCloneSafe(defaultConfig),
          ...JSON.parse(saved),
          SHOW_CUSTOMIZER: defaultConfig.SHOW_CUSTOMIZER
        };
      }
    } catch {
      // Ignore storage errors
    }
    return structuredCloneSafe(defaultConfig);
  }
  const state = {
    config: loadInitialConfig(),
    confettiParticles: [],
    confettiRaf: null,
    scratchRevealed: false,
    scratchStarted: false,
    scratchDrawing: false,
    scratchLastPoint: null,
    audioPlaying: false,
    musicBoxTimer: null,
    audioCtx: null,
    countdownTimer: null,
    usingCustomAudio: false
  };

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function $(id) {
    return document.getElementById(id);
  }

  function setText(id, value) {
    const el = $(id);
    if (el && value !== undefined && value !== null) {
      el.textContent = String(value);
    }
  }

  function parseLocalDate(isoDate) {
    const parts = String(isoDate || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      return new Date();
    }
    return new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0);
  }

  function formatDisplayDate(isoDate, longFormat = false) {
    const d = parseLocalDate(isoDate);
    if (Number.isNaN(d.getTime())) return String(isoDate || "");
    if (longFormat) {
      return d
        .toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
        .toUpperCase();
    }
    return d
      .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      .toUpperCase();
  }

  /* ============================================================
     1. RENDER CONTENT FROM CONFIG
     ============================================================ */
  function renderConfig() {
    const c = state.config;
    document.title = `Happy Birthday, ${c.RECIPIENT_NAME || "You"} — Keepsake`;

    // Cover
    setText("cover-eyebrow", c.COVER_EYEBROW);
    setText("cover-edition-label", c.EDITION_LABEL);
    setText("cover-age", c.AGE_OR_CHAPTER);
    setText("cover-title", c.COVER_TITLE);
    setText("cover-subtitle", c.COVER_SUBTITLE);
    setText("cover-monogram", c.MONOGRAM || (c.RECIPIENT_NAME || "B").charAt(0).toUpperCase());
    setText("cover-button-label", c.COVER_BUTTON_LABEL);

    // Nav
    setText("nav-edition", c.EDITION_LABEL);
    setText("nav-age", c.AGE_OR_CHAPTER);

    // Hero
    setText("hero-edition-meta", c.EDITION_LABEL);
    setText("hero-date-meta", formatDisplayDate(c.BIRTHDAY_DATE, false));
    setText("hero-headline-top", c.HERO_HEADLINE_TOP);
    setText("hero-recipient-name", c.RECIPIENT_NAME);
    setText("hero-tagline", c.HERO_TAGLINE);
    setText("hero-photo-caption", c.HERO_PHOTO_CAPTION);
    setText("hero-photo-no", String(c.AGE_OR_CHAPTER || "").toUpperCase());

    const heroPhoto = $("hero-photo");
    if (heroPhoto && c.HERO_PHOTO) {
      heroPhoto.src = c.HERO_PHOTO;
      heroPhoto.alt = c.HERO_PHOTO_ALT || `${c.RECIPIENT_NAME} birthday portrait`;
    }

    // Letter
    setText("letter-eyebrow", c.LETTER_EYEBROW);
    setText("letter-date", formatDisplayDate(c.BIRTHDAY_DATE, true));
    setText("letter-greeting", c.LETTER_GREETING);
    setText("letter-closing", c.LETTER_CLOSING);
    setText("letter-sender", c.SENDER_NAME);
    setText("letter-postscript", c.LETTER_POSTSCRIPT);

    const letterBody = $("letter-body");
    if (letterBody) {
      letterBody.textContent = "";
      const paragraphs = Array.isArray(c.LETTER_PARAGRAPHS) ? c.LETTER_PARAGRAPHS : [];
      paragraphs.forEach((text) => {
        if (!String(text).trim()) return;
        const p = document.createElement("p");
        p.textContent = text;
        letterBody.appendChild(p);
      });
    }

    // Notes
    setText("notes-eyebrow", c.NOTES_EYEBROW);
    setText("notes-title", c.NOTES_TITLE);
    renderNotes(Array.isArray(c.NOTES) ? c.NOTES : []);

    // Gallery
    setText("gallery-eyebrow", c.GALLERY_EYEBROW);
    setText("gallery-title", c.GALLERY_TITLE);
    renderGallery(Array.isArray(c.GALLERY) ? c.GALLERY : []);
    renderWishInlineGallery();

    // Wish
    setText("wish-eyebrow", c.WISH_EYEBROW);
    setText("wish-title", c.WISH_TITLE);
    setText("wish-revealed-title", c.WISH_REVEALED_TITLE);
    setText("wish-revealed-text", c.WISH_REVEALED_TEXT);

    // Scratch Voucher
    setText("gift-eyebrow", c.GIFT_EYEBROW);
    setText("gift-title", c.GIFT_TITLE);
    setText("gift-subtitle", c.GIFT_SUBTITLE);
    setText("voucher-tag", c.GIFT_VOUCHER_TAG);
    setText("voucher-age", c.AGE_OR_CHAPTER);
    setText("voucher-name", c.GIFT_VOUCHER_NAME);
    setText("voucher-detail", c.GIFT_VOUCHER_DETAIL);
    setText("voucher-code", c.GIFT_VOUCHER_CODE);
    setText("voucher-redeem", c.GIFT_REDEEM_NOTE);

    // Footer
    setText("footer-note", c.FOOTER_NOTE);
    setText("footer-sender", c.SENDER_NAME);
    setText("footer-year", parseLocalDate(c.BIRTHDAY_DATE).getFullYear());

    const musicBtn = $("header-music-btn");
    if (musicBtn && c.MUSIC_LABEL) {
      musicBtn.title = c.MUSIC_LABEL;
      musicBtn.setAttribute("aria-label", `Toggle music: ${c.MUSIC_LABEL}`);
    }

    // Customizer visibility
    const toggle = $("customizer-toggle");
    if (toggle) {
      toggle.hidden = !c.SHOW_CUSTOMIZER;
    }

    updateCountdown();
  }

  function renderNotes(notes) {
    const grid = $("notes-grid");
    if (!grid) return;
    grid.textContent = "";

    notes.forEach((note, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "note-card reveal is-visible";
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", `Open note ${note.index || idx + 1}: ${note.title || ""}`);

      const inner = document.createElement("div");
      inner.className = "note-card-inner";

      // Front face
      const front = document.createElement("div");
      front.className = "note-face note-front";

      const frontTop = document.createElement("span");
      frontTop.className = "note-index mono";
      frontTop.textContent = `NOTE ${note.index || String(idx + 1).padStart(2, "0")}`;

      const frontMid = document.createElement("div");
      frontMid.className = "note-front-middle";
      const label = document.createElement("span");
      label.className = "note-label mono";
      label.textContent = note.label || "";
      const title = document.createElement("h3");
      title.textContent = note.title || "";
      frontMid.append(label, title);

      const tap = document.createElement("span");
      tap.className = "note-tap mono";
      tap.textContent = "Tap to read →";

      front.append(frontTop, frontMid, tap);

      // Back face
      const back = document.createElement("div");
      back.className = "note-face note-back";

      const backTop = document.createElement("span");
      backTop.className = "note-index mono";
      backTop.textContent = `${note.index || String(idx + 1).padStart(2, "0")} · ${note.label || "NOTE"}`;

      const body = document.createElement("p");
      body.textContent = note.body || "";

      const backFoot = document.createElement("span");
      backFoot.className = "note-tap mono";
      backFoot.textContent = "← Tap to fold";

      back.append(backTop, body, backFoot);

      inner.append(front, back);
      btn.appendChild(inner);

      btn.addEventListener("click", () => {
        const flipped = btn.classList.toggle("is-flipped");
        btn.setAttribute("aria-pressed", String(flipped));
      });

      grid.appendChild(btn);
    });
  }

  function renderGallery(items) {
    const grid = $("gallery-grid");
    if (!grid) return;
    grid.textContent = "";

    items.forEach((item, idx) => {
      const fig = document.createElement("figure");
      fig.className = item.wide ? "film-frame is-wide" : "film-frame";

      const meta = document.createElement("div");
      meta.className = "film-frame-meta mono";
      const frameNo = document.createElement("span");
      frameNo.textContent = item.frame || `${String(idx + 1).padStart(2, "0")}A`;
      const frameDate = document.createElement("span");
      frameDate.textContent = item.date || "";
      meta.append(frameNo, frameDate);

      let slot;
      if (item.src && String(item.src).trim() !== "") {
        slot = document.createElement("button");
        slot.type = "button";
        slot.className = "film-slot is-photo";
        slot.setAttribute("aria-label", `Open photo ${frameNo.textContent}`);

        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.caption || `Gallery frame ${frameNo.textContent}`;
        img.loading = "lazy";
        if (item.position) {
          img.style.objectPosition = item.position;
        }
        img.addEventListener("error", () => {
          slot.classList.remove("is-photo");
          slot.replaceChildren(createPlaceholder(frameNo.textContent, item.caption));
        });

        slot.appendChild(img);
        slot.addEventListener("click", () => openLightbox(item.src, frameNo.textContent, item.caption));
      } else {
        slot = document.createElement("div");
        slot.className = "film-slot";
        slot.appendChild(createPlaceholder(frameNo.textContent, item.caption));
      }

      const cap = document.createElement("figcaption");
      cap.className = "film-caption";
      cap.textContent = item.caption || "";

      fig.append(meta, slot, cap);
      grid.appendChild(fig);
    });
  }

  function renderWishInlineGallery() {
    const imgEl = $("story-img");
    const back1El = $("story-img-back1");
    const back2El = $("story-img-back2");
    const captionEl = $("story-caption");
    const counterEl = $("story-counter");
    const nextBtn = $("story-next");
    if (!imgEl || !nextBtn) return;

    const c = state.config;
    const photos = [];
    if (c.HERO_PHOTO) {
      photos.push({
        src: c.HERO_PHOTO,
        caption: c.HERO_PHOTO_CAPTION || "Portrait",
        position: "center 18%"
      });
    }
    if (Array.isArray(c.GALLERY)) {
      c.GALLERY.forEach((item) => {
        if (item && item.src && String(item.src).trim() !== "") {
          photos.push(item);
        }
      });
    }
    if (photos.length === 0) return;

    let current = 0;
    let isAnimating = false;

    // Preload all card photos for instant transitions
    photos.forEach((p) => {
      const preload = new Image();
      preload.src = p.src;
    });

    const showCard = (index) => {
      current = (index + photos.length) % photos.length;
      const item = photos[current];
      imgEl.src = item.src;
      imgEl.alt = item.caption || `Birthday moment ${current + 1}`;
      imgEl.style.objectPosition = item.position || "center center";

      const next1 = photos[(current + 1) % photos.length];
      const next2 = photos[(current + 2) % photos.length];
      if (back1El && next1) {
        back1El.src = next1.src;
        back1El.style.objectPosition = next1.position || "center center";
      }
      if (back2El && next2) {
        back2El.src = next2.src;
        back2El.style.objectPosition = next2.position || "center center";
      }

      if (captionEl) captionEl.textContent = item.caption || "";
      if (counterEl) {
        counterEl.textContent = `${String(current + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
      }
    };

    nextBtn.onclick = () => {
      if (isAnimating) return;
      isAnimating = true;
      nextBtn.classList.add("is-leaving");
      window.setTimeout(() => {
        showCard(current + 1);
        nextBtn.classList.remove("is-leaving");
        window.setTimeout(() => {
          isAnimating = false;
        }, 240);
      }, 160);
    };

    showCard(0);
  }

  function createPlaceholder(frameLabel, caption) {
    const box = document.createElement("div");
    box.className = "film-placeholder";
    const heading = document.createElement("strong");
    heading.textContent = `Frame ${frameLabel}`;
    const note = document.createElement("span");
    note.className = "mono";
    note.textContent = caption || "Drop photo into assets/";
    box.append(heading, note);
    return box;
  }

  /* ============================================================
     2. COUNTDOWN / BIRTHDAY DAY BANNER
     ============================================================ */
  function updateCountdown() {
    const target = parseLocalDate(state.config.BIRTHDAY_DATE);
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffMs = target.getTime() - now.getTime();
    const labelEl = $("countdown-label");
    const valuesEl = $("countdown-values");

    if (!labelEl || !valuesEl) return;

    const isSameDay =
      target.getFullYear() === todayStart.getFullYear() &&
      target.getMonth() === todayStart.getMonth() &&
      target.getDate() === todayStart.getDate();

    if (isSameDay) {
      labelEl.textContent = "IT IS YOUR DAY";
      setCountdownValues(now.getHours(), now.getMinutes(), now.getSeconds(), target.getDate(), [
        "DAY",
        "HRS",
        "MIN",
        "SEC"
      ]);
      return;
    }

    if (diffMs > 0) {
      labelEl.textContent = "COUNTING DOWN";
      const totalSec = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      setCountdownValues(hours, mins, secs, days, ["DAYS", "HRS", "MIN", "SEC"]);
    } else {
      labelEl.textContent = "CELEBRATING SINCE";
      const totalSec = Math.floor(Math.abs(diffMs) / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      setCountdownValues(hours, mins, secs, days, ["DAYS", "HRS", "MIN", "SEC"]);
    }
  }

  function setCountdownValues(hours, mins, secs, days, labels) {
    const pad = (n) => String(n).padStart(2, "0");
    setText("cd-days", pad(days));
    setText("cd-hours", pad(hours));
    setText("cd-mins", pad(mins));
    setText("cd-secs", pad(secs));

    const spans = document.querySelectorAll("#countdown-values span");
    labels.forEach((lbl, i) => {
      if (spans[i]) spans[i].textContent = lbl;
    });
  }

  /* ============================================================
     3. COVER OPEN / REPLAY & STARDUST BURST
     ============================================================ */
  function openGiftCover(evt) {
    const cover = $("gift-cover");
    if (!cover) return;
    const bx = evt && evt.clientX ? evt.clientX : window.innerWidth / 2;
    const by = evt && evt.clientY ? evt.clientY : window.innerHeight / 2;
    spawnInteractiveBurst(bx, by, "gold", 12);
    spawnBalloonWave(5);
    launchShootingStar();
    window.scrollTo({ top: 0, behavior: "instant" });
    cover.classList.add("is-open");
    document.body.classList.remove("is-locked");
    launchStardust(65);
    if (state.config.AUTO_PLAY_ON_OPEN !== false && !state.audioPlaying) {
      startMusic($("bg-audio"));
    }
    initScratchCanvas(false);
    setTimeout(() => {
      triggerScrollReveals();
    }, 120);
  }

  function replayGiftCover() {
    const cover = $("gift-cover");
    if (!cover) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    cover.classList.remove("is-open");
    document.body.classList.add("is-locked");
  }

  function launchStardust(count = 60) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = $("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = ["#edf4fb", "#9ec5f0", "#6fa3d4", "#c5ddf7", "#4f81bc"];
    const w = window.innerWidth;
    const h = window.innerHeight;

    for (let i = 0; i < count; i++) {
      state.confettiParticles.push({
        x: w * (0.2 + Math.random() * 0.6),
        y: h * (0.18 + Math.random() * 0.25),
        vx: (Math.random() - 0.5) * 4.2,
        vy: -1.6 - Math.random() * 3.8,
        size: 1.6 + Math.random() * 3.4,
        alpha: 0.9,
        life: 0,
        maxLife: 95 + Math.random() * 80,
        color: palette[i % palette.length],
        shape: Math.random() > 0.45 ? "circle" : "line",
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.1
      });
    }

    if (!state.confettiRaf) {
      stepStardust();
    }
  }

  function stepStardust() {
    const canvas = $("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    state.confettiParticles = state.confettiParticles.filter((p) => {
      p.life += 1;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.055;
      p.vx *= 0.992;
      p.angle += p.spin;
      const progress = p.life / p.maxLife;
      const opacity = Math.max(0, p.alpha * (1 - progress));

      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;

      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size * 1.4, -p.size * 0.35, p.size * 2.8, p.size * 0.7);
      }
      ctx.restore();

      return p.life < p.maxLife && p.y < window.innerHeight + 30;
    });

    if (state.confettiParticles.length > 0) {
      state.confettiRaf = requestAnimationFrame(stepStardust);
    } else {
      state.confettiRaf = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  /* ============================================================
     4. INTERACTIVE BIRTHDAY CANDLE
     ============================================================ */
  function setupCandle() {
    const btn = $("candle-btn");
    const relight = $("relight-btn");
    const card = $("wish-card");
    const instruction = $("wish-instruction");
    const msg = $("wish-message");
    const letterSection = $("letter");

    if (!btn || !card) return;

    btn.addEventListener("click", () => {
      if (card.classList.contains("is-blown")) return;
      card.classList.add("is-blown");
      btn.setAttribute("aria-label", "Birthday candle blown out");
      if (instruction) instruction.hidden = true;
      renderWishInlineGallery();
      if (msg) msg.hidden = false;
      if (letterSection) {
        letterSection.hidden = false;
        letterSection.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
        const stack = letterSection.querySelector(".letter-stack");
        if (stack) {
          stack.classList.remove("is-letter-animated");
          void stack.offsetWidth;
          stack.classList.add("is-letter-animated");
        }
      }
      launchStardust(52);
      spawnBalloonWave(3);
    });

    if (relight) {
      relight.addEventListener("click", () => {
        card.classList.remove("is-blown");
        btn.setAttribute("aria-label", "Blow out birthday candle");
        if (instruction) instruction.hidden = false;
        if (msg) msg.hidden = true;
        if (letterSection) {
          letterSection.hidden = true;
          const stack = letterSection.querySelector(".letter-stack");
          if (stack) stack.classList.remove("is-letter-animated");
        }
      });
    }
  }

  /* ============================================================
     4B. A LITTLE GIFT PHOTO REVEAL & CELEBRATION SEQUENCE
     ============================================================ */
  function setupLittleGift() {
    const btn = $("little-gift-btn");
    const boxWrap = $("little-gift-box-wrap");
    const reveal = $("little-gift-reveal");
    const rewrapBtn = $("rewrap-gift-btn");
    if (!btn || !boxWrap || !reveal) return;

    btn.addEventListener("click", (evt) => {
      boxWrap.hidden = true;
      reveal.hidden = false;
      reveal.classList.remove("is-celebrating");
      void reveal.offsetWidth;
      reveal.classList.add("is-celebrating");

      const rect = btn.getBoundingClientRect();
      const cx = evt.clientX || rect.left + rect.width / 2;
      const cy = evt.clientY || rect.top + rect.height / 2;
      triggerBirthdayCelebration(cx, cy);
    });

    if (rewrapBtn) {
      rewrapBtn.addEventListener("click", () => {
        reveal.hidden = true;
        reveal.classList.remove("is-celebrating");
        boxWrap.hidden = false;
        const photoPeek = $("stitch-photo-peek");
        if (photoPeek) photoPeek.classList.remove("is-peeking");
      });
    }

    const birthdayNote = reveal.querySelector(".little-gift-note");
    if (birthdayNote) {
      birthdayNote.addEventListener("click", (evt) => {
        const rect = birthdayNote.getBoundingClientRect();
        const cx = evt.clientX || rect.left + rect.width / 2;
        const cy = evt.clientY || rect.top + rect.height / 2;
        spawnInteractiveBurst(cx, cy, "mixed", 10);
        playMagicalChime();
      });
    }
  }

  function triggerBirthdayCelebration(x, y) {
    // 1. Soft golden screen glow
    const glow = $("celebration-glow");
    if (glow) {
      glow.classList.remove("is-active");
      void glow.offsetWidth;
      glow.classList.add("is-active");
    }

    // 2. Sparkle + heart burst & stardust
    spawnInteractiveBurst(x, y, "gold", 14);
    launchStardust(72);

    // 3. Rising blue & champagne-gold balloons
    spawnBalloonWave(window.innerWidth <= 640 ? 4 : 7);

    // 4. Shooting stars across the night sky
    launchShootingStar();
    window.setTimeout(launchShootingStar, 900);

    // 5. Stitch peeks behind the photo frame & balloon Stitch floats up
    triggerPhotoStitchPeek();
    window.setTimeout(() => launchBalloonStitch(true), 700);
  }

  /* ============================================================
     4D. ULTIMATE ANIMATION ENGINE (BALLOONS, MAGIC CANVAS, BURSTS)
     ============================================================ */
  const shootingStars = [];

  function launchShootingStar() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    shootingStars.push({
      x: w * (0.15 + Math.random() * 0.65),
      y: h * (0.04 + Math.random() * 0.25),
      vx: (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 5),
      vy: 3.5 + Math.random() * 3,
      len: 70 + Math.random() * 55,
      alpha: 1,
      life: 0,
      maxLife: 44 + Math.random() * 20
    });
  }

  function setupMagicAtmosphere() {
    const canvas = $("magic-canvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    const isMobile = window.innerWidth <= 640;
    const particleCount = isMobile ? 26 : 54;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const particles = Array.from({ length: particleCount }, (_, i) => {
      const kind = i % 5 === 0 ? "star" : i % 2 === 0 ? "gold" : "blue";
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: kind === "star" ? 1.2 + Math.random() * 1.4 : 0.9 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -(0.08 + Math.random() * 0.22),
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.012 + Math.random() * 0.025,
        kind
      };
    });

    const step = () => {
      if (document.hidden) {
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.twinkle;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const alpha = 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase));
        ctx.save();
        ctx.globalAlpha = alpha;
        if (p.kind === "gold") {
          ctx.fillStyle = "#f7dfa0";
          ctx.shadowColor = "rgba(247, 223, 160, 0.7)";
          ctx.shadowBlur = 6;
        } else if (p.kind === "blue") {
          ctx.fillStyle = "#8bc8ff";
          ctx.shadowColor = "rgba(139, 200, 255, 0.65)";
          ctx.shadowBlur = 7;
        } else {
          ctx.fillStyle = "#fff8e2";
          ctx.shadowColor = "rgba(255, 244, 210, 0.9)";
          ctx.shadowBlur = 8;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Shooting stars
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life += 1;
        s.alpha = Math.max(0, 1 - s.life / s.maxLife);

        const tailX = s.x - s.vx * (s.len / 12);
        const tailY = s.y - s.vy * (s.len / 12);
        const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 246, 216, ${s.alpha})`);
        grad.addColorStop(0.5, `rgba(146, 206, 255, ${s.alpha * 0.55})`);
        grad.addColorStop(1, "rgba(146, 206, 255, 0)");

        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
        ctx.restore();

        if (s.life >= s.maxLife) {
          shootingStars.splice(i, 1);
        }
      }

      rafId = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(step);
      }
    };

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) startLoop();
    });

    startLoop();

    // Occasional gentle ambient shooting star
    window.setInterval(() => {
      if (!document.hidden && Math.random() < 0.65) {
        launchShootingStar();
      }
    }, isMobile ? 16000 : 11000);
  }

  let balloonSeq = 0;

  function createBalloonElement(layerType = "bg") {
    const isMobile = window.innerWidth <= 640;
    const uid = `bln${++balloonSeq}`;
    const styles = [
      { c0: "#4b79c6", c1: "#1a3c78", c2: "#0a1a3a", knot: "#132c5c", op: 0.92 }, // midnight blue
      { c0: "#79beff", c1: "#2d6cdf", c2: "#153d8c", knot: "#1c4da8", op: 0.9 },  // royal blue
      { c0: "#a4d4ff", c1: "#4d8ee0", c2: "#1d4b94", knot: "#2a60b0", op: 0.92 }, // metallic blue
      { c0: "rgba(194,230,255,0.65)", c1: "rgba(96,170,248,0.34)", c2: "rgba(38,88,168,0.45)", knot: "rgba(120,185,250,0.6)", op: 0.8 }, // glossy transparent blue
      { c0: "#fff1c9", c1: "#d8b062", c2: "#8f6929", knot: "#a87e35", op: 0.9 }   // champagne gold accent
    ];
    // 80% blue shades, 20% champagne gold
    const pick = Math.random() < 0.2 ? styles[4] : styles[Math.floor(Math.random() * 4)];

    const wrap = document.createElement("div");
    wrap.className = `b-balloon b-balloon--${layerType}`;

    // Keep foreground balloons along outer left/right margins so they never block central text/photos
    let leftPct;
    if (layerType === "fg") {
      leftPct = Math.random() < 0.5 ? 2 + Math.random() * 12 : 84 + Math.random() * 11;
    } else {
      leftPct = 4 + Math.random() * 90;
    }

    const size =
      layerType === "fg"
        ? isMobile
          ? 34 + Math.random() * 16
          : 44 + Math.random() * 24
        : isMobile
          ? 22 + Math.random() * 12
          : 28 + Math.random() * 16;

    const dur = layerType === "fg" ? 13 + Math.random() * 6 : 19 + Math.random() * 9;
    const sway = 3.2 + Math.random() * 2.4;
    const drift = (Math.random() - 0.5) * 46;
    const op = layerType === "fg" ? pick.op * 0.84 : pick.op * 0.52;

    wrap.style.setProperty("--bx", `${leftPct.toFixed(1)}%`);
    wrap.style.setProperty("--bsize", `${size.toFixed(0)}px`);
    wrap.style.setProperty("--bdur", `${dur.toFixed(1)}s`);
    wrap.style.setProperty("--bsway", `${sway.toFixed(1)}s`);
    wrap.style.setProperty("--bdrift", `${drift.toFixed(0)}px`);
    wrap.style.setProperty("--bop", op.toFixed(2));

    wrap.innerHTML = `
      <span class="b-balloon-sway">
        <svg viewBox="0 0 60 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}" cx="34%" cy="28%" r="72%">
              <stop offset="0%" stop-color="${pick.c0}" />
              <stop offset="56%" stop-color="${pick.c1}" />
              <stop offset="100%" stop-color="${pick.c2}" />
            </radialGradient>
          </defs>
          <path class="b-balloon-string" d="M30 67 Q25 84 32 98 Q36 108 29 120" stroke="rgba(218,234,252,0.45)" stroke-width="1.1" fill="none" />
          <ellipse cx="30" cy="33" rx="23" ry="29" fill="url(#${uid})" />
          <ellipse cx="21" cy="22" rx="5.5" ry="10.5" transform="rotate(-20 21 22)" fill="rgba(255,255,255,0.34)" />
          <circle cx="17" cy="34" r="2.1" fill="rgba(255,255,255,0.28)" />
          <polygon points="27,62 33,62 30,68" fill="${pick.knot}" />
        </svg>
      </span>
    `;

    return { el: wrap, dur };
  }

  function spawnBalloon(layerType = "bg") {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bgLayer = $("balloon-layer-bg");
    const fgLayer = $("balloon-layer-fg");
    const target = layerType === "fg" ? fgLayer : bgLayer;
    if (!target) return;

    const maxTotal = window.innerWidth <= 640 ? 4 : 8;
    const activeCount =
      (bgLayer ? bgLayer.childElementCount : 0) + (fgLayer ? fgLayer.childElementCount : 0);
    if (activeCount >= maxTotal) return;

    const { el, dur } = createBalloonElement(layerType);
    target.appendChild(el);
    window.setTimeout(() => el.remove(), (dur + 0.6) * 1000);
  }

  function spawnBalloonWave(count = 4) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bgLayer = $("balloon-layer-bg");
    const fgLayer = $("balloon-layer-fg");
    if (!bgLayer || !fgLayer) return;

    for (let i = 0; i < count; i++) {
      window.setTimeout(() => {
        const layerType = i % 2 === 0 ? "fg" : "bg";
        const { el, dur } = createBalloonElement(layerType);
        (layerType === "fg" ? fgLayer : bgLayer).appendChild(el);
        window.setTimeout(() => el.remove(), (dur + 0.6) * 1000);
      }, i * 320);
    }
  }

  function setupBalloonSystem() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const isMobile = window.innerWidth <= 640;

    // Gentle initial balloons on the opening birthday screen
    window.setTimeout(() => spawnBalloon("bg"), 1200);
    window.setTimeout(() => spawnBalloon("fg"), 2400);
    if (!isMobile) {
      window.setTimeout(() => spawnBalloon("bg"), 3800);
    }

    // Ongoing ambient balloons at gentle intervals
    window.setInterval(() => {
      if (document.hidden) return;
      spawnBalloon(Math.random() < 0.35 ? "fg" : "bg");
    }, isMobile ? 5400 : 3600);
  }

  function launchBalloonStitch(forceRight = false) {
    const flyer = $("stitch-balloon-flyer");
    if (!flyer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (flyer.classList.contains("is-flying")) return;

    flyer.classList.toggle("is-right", forceRight || Math.random() < 0.45);
    flyer.classList.remove("is-flying");
    void flyer.offsetWidth;
    flyer.classList.add("is-flying");
    window.setTimeout(() => flyer.classList.remove("is-flying"), 14500);
  }

  function spawnInteractiveBurst(x, y, palette = "mixed", count = 7) {
    const layer = $("click-burst-layer");
    if (!layer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const total = window.innerWidth <= 640 ? Math.max(3, Math.ceil(count * 0.6)) : count;
    const pools = {
      gold: [
        { ch: "✦", cls: "is-gold" },
        { ch: "♥", cls: "is-gold" },
        { ch: "♥", cls: "is-blue" }
      ],
      mixed: [
        { ch: "♥", cls: "is-blue" },
        { ch: "♥", cls: "is-pink" },
        { ch: "✦", cls: "is-gold" }
      ]
    };
    const pool = pools[palette] || pools.mixed;

    for (let i = 0; i < total; i++) {
      const item = pool[i % pool.length];
      const el = document.createElement("span");
      el.className = `burst-particle ${item.cls}`;
      el.textContent = item.ch;

      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.5;
      const dist = 28 + Math.random() * 46;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 24;
      const rot = (Math.random() - 0.5) * 44;
      const dur = 0.85 + Math.random() * 0.55;
      const size = 10 + Math.random() * 6;

      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.fontSize = `${size.toFixed(1)}px`;
      el.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      el.style.setProperty("--dy", `${dy.toFixed(1)}px`);
      el.style.setProperty("--rot", `${rot.toFixed(1)}deg`);
      el.style.setProperty("--dur", `${dur.toFixed(2)}s`);

      layer.appendChild(el);
      window.setTimeout(() => el.remove(), (dur + 0.2) * 1000);
    }
  }

  function setupGlobalMicroInteractions() {
    // Subtle heart/sparkle burst when clicking interactive buttons
    document.addEventListener("click", (evt) => {
      const btn = evt.target.closest(".btn-primary, .btn-ghost, .music-pill");
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const x = evt.clientX || rect.left + rect.width / 2;
      const y = evt.clientY || rect.top + rect.height / 2;
      spawnInteractiveBurst(x, y, "mixed", 5);
    });

    // Smooth cinematic section focus when using nav or hero links
    document.querySelectorAll('.site-nav a[href^="#"], .hero-actions a[href^="#"]').forEach((link) => {
      link.addEventListener("click", () => {
        const id = link.getAttribute("href").slice(1);
        const target = $(id);
        if (!target) return;
        target.classList.remove("is-section-focus");
        void target.offsetWidth;
        target.classList.add("is-section-focus");
        window.setTimeout(() => target.classList.remove("is-section-focus"), 800);
      });
    });

    // Occasional surprise floating balloon Stitch
    window.setInterval(() => {
      if (!document.hidden && !$("gift-cover")?.classList.contains("is-open")) return;
      if (!document.hidden && Math.random() < 0.45) {
        launchBalloonStitch(false);
      }
    }, 34000);
  }

  /* ============================================================
     4C. STITCH-INSPIRED COMPANION & SURPRISE ANIMATIONS
     ============================================================ */
  function triggerPhotoStitchPeek() {
    const photoPeek = $("stitch-photo-peek");
    if (!photoPeek) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    photoPeek.classList.remove("is-peeking");
    void photoPeek.offsetWidth;
    photoPeek.classList.add("is-peeking");
  }

  function playMagicalChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = state.stitchAudioCtx || new AudioCtx();
      state.stitchAudioCtx = ctx;
      if (ctx.state === "suspended") ctx.resume();

      const now = ctx.currentTime;
      const notes = [659.25, 880, 1046.5, 1318.5]; // E5, A5, C6, E6 gentle chime
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.065);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.065 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.065);
        osc.stop(now + idx * 0.065 + 0.45);
      });
    } catch (_) {
      // Ignore Web Audio errors on restricted devices
    }
  }

  function spawnStitchParticles(count = 6) {
    const layer = $("stitch-particle-layer");
    if (!layer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const isMobile = window.innerWidth <= 640;
    const total = isMobile ? Math.max(2, Math.ceil(count * 0.6)) : count;
    const types = [
      { char: "♥", cls: "is-blue", size: [11, 16] },
      { char: "♥", cls: "is-pink", size: [11, 15] },
      { char: "✦", cls: "is-star", size: [9, 13] }
    ];

    for (let i = 0; i < total; i++) {
      const pick = types[i % types.length];
      const el = document.createElement("span");
      el.className = `stitch-float-particle ${pick.cls}`;
      el.textContent = pick.char;
      const size = pick.size[0] + Math.random() * (pick.size[1] - pick.size[0]);
      const x0 = (Math.random() - 0.5) * 34;
      const x1 = x0 + (Math.random() - 0.5) * 44;
      const y1 = -(55 + Math.random() * 58);
      const rot = (Math.random() - 0.5) * 36;
      const dur = 1.8 + Math.random() * 1.1;

      el.style.fontSize = `${size.toFixed(1)}px`;
      el.style.setProperty("--x0", `${x0.toFixed(1)}px`);
      el.style.setProperty("--x1", `${x1.toFixed(1)}px`);
      el.style.setProperty("--y1", `${y1.toFixed(1)}px`);
      el.style.setProperty("--rot", `${rot.toFixed(1)}deg`);
      el.style.setProperty("--dur", `${dur.toFixed(2)}s`);
      el.style.animationDelay = `${(i * 0.06).toFixed(2)}s`;

      layer.appendChild(el);
      window.setTimeout(() => el.remove(), (dur + 0.5) * 1000);
    }
  }

  function setupStitchCompanion() {
    const intro = $("stitch-intro-peek");
    const wrap = $("stitch-companion-wrap");
    const btn = $("stitch-companion");
    if (!wrap || !btn) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      wrap.classList.add("is-ready");
    } else {
      // 1. Opening Stitch surprise peek
      if (intro) {
        intro.classList.add("is-peeking");
        window.setTimeout(() => {
          intro.classList.remove("is-peeking");
          wrap.classList.add("is-ready");
        }, 5400);
      } else {
        wrap.classList.add("is-ready");
      }

      // 2. Occasional ambient floating heart beside Stitch
      const ambientMs = window.innerWidth <= 640 ? 5200 : 3800;
      window.setInterval(() => {
        if (!wrap.classList.contains("is-ready") || document.hidden) return;
        spawnStitchParticles(1);
      }, ambientMs);
    }

    // 3. Interactive click/tap heart burst + happy expression + magical chime
    let happyTimer = null;
    btn.addEventListener("click", () => {
      btn.classList.remove("is-happy");
      void btn.offsetWidth;
      btn.classList.add("is-happy");
      spawnStitchParticles(7);
      playMagicalChime();
      window.clearTimeout(happyTimer);
      happyTimer = window.setTimeout(() => {
        btn.classList.remove("is-happy");
      }, 1150);
    });
  }

  /* ============================================================
     5. SCRATCH-OFF SILVER FOIL CARD
     ============================================================ */
  function initScratchCanvas(forceReset = false) {
    const canvas = $("scratch-canvas");
    const card = $("voucher-card");
    if (!canvas || !card) return;

    if (state.scratchRevealed && !forceReset) return;

    const rect = card.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    canvas.classList.remove("is-revealed");

    state.scratchRevealed = false;
    state.scratchStarted = false;
    const resetBtn = $("reset-scratch-btn");
    const revealBtn = $("reveal-gift-btn");
    if (resetBtn) resetBtn.hidden = true;
    if (revealBtn) revealBtn.hidden = false;

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";

    // Brushed metallic glacier blue-silver foil gradient
    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, "#c7d9ec");
    grad.addColorStop(0.28, "#9eb8d4");
    grad.addColorStop(0.54, "#dce9f6");
    grad.addColorStop(0.78, "#86a5c7");
    grad.addColorStop(1, "#bcd2e8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Subtle brushed foil grain lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 1;
    for (let y = 0; y < rect.height; y += 4) {
      if (Math.random() > 0.35) continue;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(rect.width, y + (Math.random() - 0.5) * 3);
      ctx.stroke();
    }

    // Inner hairline border
    ctx.strokeStyle = "rgba(14, 26, 43, 0.25)";
    ctx.strokeRect(14, 14, rect.width - 28, rect.height - 28);

    // Crisp foil lettering
    ctx.fillStyle = "rgba(14, 26, 43, 0.82)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '300 11px "JetBrains Mono", monospace';
    ctx.fillText("SILVER BLUE EDITION · BIRTHDAY SURPRISE", rect.width / 2, rect.height / 2 - 22);

    ctx.fillStyle = "#0e1a2b";
    ctx.font = 'italic 300 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("Scratch to Reveal Your Gift", rect.width / 2, rect.height / 2 + 12);
  }

  function setupScratchEvents() {
    const canvas = $("scratch-canvas");
    const revealBtn = $("reveal-gift-btn");
    const resetBtn = $("reset-scratch-btn");
    if (!canvas) return;

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const scratchTo = (pos) => {
      const ctx = canvas.getContext("2d");
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 48;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      if (state.scratchLastPoint) {
        ctx.moveTo(state.scratchLastPoint.x, state.scratchLastPoint.y);
      } else {
        ctx.moveTo(pos.x, pos.y);
      }
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      state.scratchLastPoint = pos;
    };

    let moveCounter = 0;

    canvas.addEventListener("pointerdown", (e) => {
      if (state.scratchRevealed) return;
      state.scratchDrawing = true;
      state.scratchStarted = true;
      state.scratchLastPoint = null;
      canvas.setPointerCapture(e.pointerId);
      scratchTo(getPos(e));
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!state.scratchDrawing || state.scratchRevealed) return;
      scratchTo(getPos(e));
      moveCounter += 1;
      if (moveCounter % 10 === 0) {
        checkScratchProgress();
      }
    });

    const endStroke = () => {
      if (!state.scratchDrawing) return;
      state.scratchDrawing = false;
      state.scratchLastPoint = null;
      checkScratchProgress();
    };

    canvas.addEventListener("pointerup", endStroke);
    canvas.addEventListener("pointercancel", endStroke);

    if (revealBtn) {
      revealBtn.addEventListener("click", revealVoucher);
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => initScratchCanvas(true));
    }

    window.addEventListener("resize", () => {
      if (!state.scratchRevealed && !state.scratchStarted) {
        initScratchCanvas(true);
      }
    });
  }

  function checkScratchProgress() {
    const canvas = $("scratch-canvas");
    if (!canvas || state.scratchRevealed) return;
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;
    if (!width || !height) return;

    const imageData = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let total = 0;
    const step = 16; // Fast sampling stride
    for (let i = 3; i < imageData.length; i += 4 * step) {
      total += 1;
      if (imageData[i] < 128) cleared += 1;
    }

    if (total > 0 && cleared / total > 0.42) {
      revealVoucher();
    }
  }

  function revealVoucher() {
    if (state.scratchRevealed) return;
    state.scratchRevealed = true;
    const canvas = $("scratch-canvas");
    const revealBtn = $("reveal-gift-btn");
    const resetBtn = $("reset-scratch-btn");
    if (canvas) canvas.classList.add("is-revealed");
    if (revealBtn) revealBtn.hidden = true;
    if (resetBtn) resetBtn.hidden = false;
    launchStardust(75);
  }

  /* ============================================================
     6. LIGHTBOX VIEWER
     ============================================================ */
  function openLightbox(src, frame, caption) {
    const box = $("lightbox");
    const img = $("lightbox-img");
    if (!box || !img) return;
    img.src = src;
    img.alt = caption || `Frame ${frame}`;
    setText("lightbox-frame", frame ? `FRAME ${frame}` : "");
    setText("lightbox-text", caption || "");
    box.hidden = false;
  }

  function closeLightbox() {
    const box = $("lightbox");
    if (box) box.hidden = true;
  }

  /* ============================================================
     7. MUSIC PLAYER (CUSTOM MP3 OR BUILT-IN MUSIC BOX)
     ============================================================ */
  function setupMusic() {
    const btn = $("header-music-btn");
    const audio = $("bg-audio");
    if (!btn) return;

    btn.addEventListener("click", () => {
      if (state.audioPlaying) {
        state.userPausedMusic = true;
        stopMusic();
      } else {
        state.userPausedMusic = false;
        startMusic(audio);
      }
    });

    if (state.config.AUTO_PLAY_ON_OPEN !== false) {
      tryAutoplayOnLoad(audio);
    }
  }

  function armFirstInteractionAudio(audio) {
    if (state.audioUnlockArmed) return;
    state.audioUnlockArmed = true;

    const unlockEvents = ["pointerdown", "touchstart", "click", "keydown"];
    const onFirstInteraction = () => {
      unlockEvents.forEach((evt) =>
        window.removeEventListener(evt, onFirstInteraction, true)
      );
      state.audioUnlockArmed = false;
      if (!state.audioPlaying && !state.userPausedMusic) {
        startMusic(audio);
      }
    };

    unlockEvents.forEach((evt) =>
      window.addEventListener(evt, onFirstInteraction, { capture: true, passive: true })
    );
  }

  function tryAutoplayOnLoad(audio) {
    const customSrc = String(state.config.MUSIC_SRC || "").trim();

    if (customSrc && audio) {
      state.usingCustomAudio = true;
      if (audio.dataset.loadedSrc !== customSrc) {
        audio.src = customSrc;
        audio.dataset.loadedSrc = customSrc;
      }
      audio.volume = 0.55;
      audio
        .play()
        .then(() => {
          state.audioPlaying = true;
          $("header-music-btn")?.setAttribute("aria-pressed", "true");
          const label = $("music-status-label");
          if (label) label.textContent = "Playing";
        })
        .catch(() => {
          state.usingCustomAudio = false;
          tryAutoplayMusicBox(audio);
        });
      return;
    }

    tryAutoplayMusicBox(audio);
  }

  function tryAutoplayMusicBox(audio) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!state.audioCtx) {
      state.audioCtx = new AudioCtx();
    }

    const startIfRunning = () => {
      if (state.audioCtx && state.audioCtx.state === "running") {
        if (!state.audioPlaying && !state.userPausedMusic) {
          startMusicBox();
        }
      } else {
        // Browser blocked unmuted autoplay until first user gesture
        armFirstInteractionAudio(audio);
      }
    };

    if (state.audioCtx.state === "running") {
      startIfRunning();
    } else {
      state.audioCtx.resume().then(startIfRunning).catch(() => {
        armFirstInteractionAudio(audio);
      });
    }
  }

  function startMusic(audio) {
    const btn = $("header-music-btn");
    const label = $("music-status-label");
    const customSrc = String(state.config.MUSIC_SRC || "").trim();

    if (customSrc && audio) {
      state.usingCustomAudio = true;
      if (audio.dataset.loadedSrc !== customSrc) {
        audio.src = customSrc;
        audio.dataset.loadedSrc = customSrc;
      }
      audio.volume = 0.55;
      audio
        .play()
        .then(() => {
          state.audioPlaying = true;
          btn?.setAttribute("aria-pressed", "true");
          if (label) label.textContent = "Playing";
        })
        .catch(() => {
          // Graceful fallback to built-in music box if MP3 missing or blocked
          state.usingCustomAudio = false;
          startMusicBox();
        });
      return;
    }

    startMusicBox();
  }

  function startMusicBox() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!state.audioCtx) {
      state.audioCtx = new AudioCtx();
    }
    if (state.audioCtx.state === "suspended") {
      state.audioCtx.resume();
    }

    // Gentle Happy Birthday music-box melody in F major [freq Hz, beats]
    const melody = [
      [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [349.23, 1], [329.63, 2],
      [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [392.00, 1], [349.23, 2],
      [261.63, 0.75], [261.63, 0.25], [523.25, 1], [440.00, 1], [349.23, 1], [329.63, 1], [293.66, 1.8],
      [466.16, 0.75], [466.16, 0.25], [440.00, 1], [349.23, 1], [392.00, 1], [349.23, 2.6]
    ];

    state.audioPlaying = true;
    $("header-music-btn")?.setAttribute("aria-pressed", "true");
    const label = $("music-status-label");
    if (label) label.textContent = "Playing";

    let idx = 0;
    const playNext = () => {
      if (!state.audioPlaying || !state.audioCtx) return;
      const [freq, beats] = melody[idx % melody.length];
      playChime(freq, beats * 0.52);
      idx += 1;
      const delayMs = beats * 540 + (idx % melody.length === 0 ? 1100 : 0);
      state.musicBoxTimer = window.setTimeout(playNext, delayMs);
    };
    playNext();
  }

  function playChime(freq, duration) {
    const ctx = state.audioCtx;
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.06, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.9);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 1.0);
    overtone.stop(now + duration + 1.0);
  }

  function stopMusic() {
    state.audioPlaying = false;
    if (state.musicBoxTimer) {
      clearTimeout(state.musicBoxTimer);
      state.musicBoxTimer = null;
    }
    const audio = $("bg-audio");
    if (audio && state.usingCustomAudio) {
      audio.pause();
    }
    $("header-music-btn")?.setAttribute("aria-pressed", "false");
    const label = $("music-status-label");
    if (label) label.textContent = "Play";
  }

  /* ============================================================
     8. SCROLL REVEAL & STICKY HEADER
     ============================================================ */
  function triggerScrollReveals() {
    const nodes = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    nodes.forEach((node) => observer.observe(node));
  }

  function setupScrollHeader() {
    const header = $("site-header");
    if (!header) return;
    window.addEventListener(
      "scroll",
      () => {
        header.classList.toggle("is-scrolled", window.scrollY > 40);
      },
      { passive: true }
    );
  }

  /* ============================================================
     9. DISCREET LIVE CUSTOMIZER & CONFIG EXPORT
     ============================================================ */
  function setupCustomizer() {
    const toggle = $("customizer-toggle");
    const drawer = $("customizer-drawer");
    const closeBtn = $("customizer-close");
    const saveBtn = $("save-config-btn");
    const downloadBtn = $("download-config-btn");
    const copyBtn = $("copy-config-btn");
    const status = $("export-status");

    if (!toggle || !drawer) return;

    const populateFields = () => {
      const c = state.config;
      $("edit-recipient").value = c.RECIPIENT_NAME || "";
      $("edit-sender").value = c.SENDER_NAME || "";
      $("edit-monogram").value = c.MONOGRAM || "";
      $("edit-age").value = c.AGE_OR_CHAPTER || "";
      $("edit-date").value = c.BIRTHDAY_DATE || "";
      $("edit-tagline").value = c.HERO_TAGLINE || "";
      $("edit-greeting").value = c.LETTER_GREETING || "";
      $("edit-letter").value = (c.LETTER_PARAGRAPHS || []).join("\n\n");
      $("edit-voucher-name").value = c.GIFT_VOUCHER_NAME || "";
      $("edit-voucher-detail").value = c.GIFT_VOUCHER_DETAIL || "";
      $("edit-voucher-code").value = c.GIFT_VOUCHER_CODE || "";
      $("edit-hide-customizer").checked = false;
    };

    const applyFields = () => {
      state.config.RECIPIENT_NAME = $("edit-recipient").value;
      state.config.SENDER_NAME = $("edit-sender").value;
      state.config.MONOGRAM = $("edit-monogram").value.trim() || "B";
      state.config.AGE_OR_CHAPTER = $("edit-age").value;
      state.config.BIRTHDAY_DATE = $("edit-date").value;
      state.config.HERO_TAGLINE = $("edit-tagline").value;
      state.config.LETTER_GREETING = $("edit-greeting").value;
      state.config.LETTER_PARAGRAPHS = $("edit-letter")
        .value.split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      state.config.GIFT_VOUCHER_NAME = $("edit-voucher-name").value;
      state.config.GIFT_VOUCHER_DETAIL = $("edit-voucher-detail").value;
      state.config.GIFT_VOUCHER_CODE = $("edit-voucher-code").value;
      renderConfig();
    };

    const buildConfigSource = () => {
      const exportObj = structuredCloneSafe(state.config);
      if ($("edit-hide-customizer").checked) {
        exportObj.SHOW_CUSTOMIZER = false;
      }
      return `// Generated by the Birthday Gift Template editor\nwindow.BIRTHDAY_CONFIG = ${JSON.stringify(
        exportObj,
        null,
        2
      )};\n`;
    };

    toggle.addEventListener("click", () => {
      populateFields();
      drawer.hidden = false;
    });

    closeBtn?.addEventListener("click", () => {
      drawer.hidden = true;
    });

    drawer.querySelectorAll("input, textarea").forEach((el) => {
      el.addEventListener("input", () => {
        if (el.id !== "edit-hide-customizer") applyFields();
      });
    });

    saveBtn?.addEventListener("click", () => {
      applyFields();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.config));
        if (status) status.textContent = "Saved! Your edits will stay after refresh.";
      } catch {
        if (status) status.textContent = "Could not save to browser — use Download config.js.";
      }
    });

    downloadBtn?.addEventListener("click", () => {
      const blob = new Blob([buildConfigSource()], { type: "text/javascript" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "config.js";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      if (status) status.textContent = "Downloaded config.js — replace it in your folder.";
    });

    copyBtn?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(buildConfigSource());
        if (status) status.textContent = "Copied config.js to clipboard.";
      } catch {
        if (status) status.textContent = "Clipboard blocked — use Download instead.";
      }
    });
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    renderConfig();
    triggerScrollReveals();
    setupScrollHeader();
    setupCandle();
    setupLittleGift();
    setupStitchCompanion();
    setupMagicAtmosphere();
    setupBalloonSystem();
    setupGlobalMicroInteractions();
    setupScratchEvents();
    setupMusic();
    setupCustomizer();

    $("open-gift-btn")?.addEventListener("click", openGiftCover);
    $("open-gift-text-btn")?.addEventListener("click", openGiftCover);
    $("replay-cover-btn")?.addEventListener("click", replayGiftCover);

    $("lightbox-close")?.addEventListener("click", closeLightbox);
    $("lightbox")?.addEventListener("click", (e) => {
      if (e.target.id === "lightbox") closeLightbox();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeLightbox();
        const drawer = $("customizer-drawer");
        if (drawer && !drawer.hidden) drawer.hidden = true;
      }
    });

    state.countdownTimer = window.setInterval(updateCountdown, 1000);
    initScratchCanvas(false);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!state.scratchRevealed && !state.scratchStarted) initScratchCanvas(true);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
