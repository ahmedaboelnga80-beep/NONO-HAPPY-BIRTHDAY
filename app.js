/* ==========================================================================
   NONO HAPPY BIRTHDAY • 29 MARCH
   Interactive Engine: Vault PIN, Starfield, Fireworks, Music Box,
   Constellation, 45-Photo Lightbox, Envelope, Cake (Tap + Mic), Wish Jar
   ========================================================================== */

(() => {
  'use strict';

  const ACCEPTED_PINS = ['2903', '0329'];
  const SESSION_KEY = 'nono_vault_unlocked_v1';
  const FAVS_KEY = 'nono_favorite_photos_v1';
  const STARS_KEY = 'nono_lit_stars_v1';

  const photos = window.NONO_PHOTOS || [];
  const starsData = window.CONSTELLATION_STARS || [];
  const reasonsData = window.NONO_REASONS || [];
  const jarNotes = window.JAR_NOTES || [];

  // DOM References
  const lockScreen = document.getElementById('lock-screen');
  const lockCard = document.getElementById('lock-card');
  const pinDots = Array.from(document.querySelectorAll('.pin-dot'));
  const lockFeedback = document.getElementById('lock-feedback');
  const lockHintBox = document.getElementById('lock-hint-box');
  const mainExperience = document.getElementById('main-experience');
  const toastEl = document.getElementById('toast');

  let enteredPin = '';
  let toastTimer = null;

  // ========================================================================
  // TOAST HELPER
  // ========================================================================
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
  }

  // ========================================================================
  // WEB AUDIO ENGINE (ROMANTIC MUSIC BOX + CHIMES — 100% SELF-CONTAINED)
  // ========================================================================
  const AudioEngine = (() => {
    let ctx = null;
    let isPlaying = false;
    let loopTimer = null;
    let stepIndex = 0;

    // Gentle Happy Birthday waltz melody in F Major (frequency Hz, beats)
    const MELODY = [
      [261.63, 0.75], [261.63, 0.25], [293.66, 1.0], [261.63, 1.0], [349.23, 1.0], [329.63, 2.0],
      [261.63, 0.75], [261.63, 0.25], [293.66, 1.0], [261.63, 1.0], [392.00, 1.0], [349.23, 2.0],
      [261.63, 0.75], [261.63, 0.25], [523.25, 1.0], [440.00, 1.0], [349.23, 1.0], [329.63, 1.0], [293.66, 2.0],
      [466.16, 0.75], [466.16, 0.25], [440.00, 1.0], [349.23, 1.0], [392.00, 1.0], [349.23, 2.6]
    ];

    const BASS_HARMONY = [
      174.61, 174.61, 196.00, 174.61, 174.61, 164.81,
      196.00, 196.00, 196.00, 196.00, 130.81, 174.61,
      174.61, 174.61, 220.00, 174.61, 233.08, 196.00, 196.00,
      233.08, 233.08, 174.61, 174.61, 130.81, 174.61
    ];

    function ensureContext() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    function playBell(freq, duration = 1.4, volume = 0.08, delay = 0) {
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime + delay;

      const osc = c.createOscillator();
      const overtone = c.createOscillator();
      const gain = c.createGain();
      const filter = c.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, now);

      const overGain = c.createGain();
      overGain.gain.setValueAtTime(0.16, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      overtone.connect(overGain);
      overGain.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + duration + 0.05);
      overtone.stop(now + duration + 0.05);
    }

    function playUnlockChime() {
      [349.23, 440.0, 523.25, 698.46].forEach((f, i) => playBell(f, 1.8, 0.075, i * 0.11));
    }

    function playStarChime(idx) {
      const scale = [349.23, 392.0, 440.0, 523.25, 587.33, 659.25, 698.46, 783.99, 880.0];
      playBell(scale[idx % scale.length], 1.3, 0.07, 0);
    }

    function playCelebrationChord() {
      [261.63, 349.23, 440.0, 523.25, 698.46, 880.0].forEach((f, i) => playBell(f, 2.4, 0.065, i * 0.08));
    }

    function scheduleNext() {
      if (!isPlaying) return;
      const [freq, beats] = MELODY[stepIndex];
      const bass = BASS_HARMONY[stepIndex];
      const ms = beats * 560;

      playBell(freq * 2, Math.max(1.1, beats * 0.9), 0.055, 0);
      if (stepIndex % 2 === 0 && bass) {
        playBell(bass, 1.9, 0.032, 0.02);
      }

      stepIndex = (stepIndex + 1) % MELODY.length;
      loopTimer = setTimeout(scheduleNext, ms);
    }

    function startMusic() {
      if (isPlaying) return;
      ensureContext();
      isPlaying = true;
      stepIndex = 0;
      scheduleNext();
      updateMusicButton();
    }

    function stopMusic() {
      isPlaying = false;
      clearTimeout(loopTimer);
      updateMusicButton();
    }

    function toggleMusic() {
      if (isPlaying) {
        stopMusic();
        showToast('تم إيقاف الموسيقى 🔇');
      } else {
        startMusic();
        showToast('تم تشغيل موسيقى عيد ميلاد نونو 🎵✨');
      }
    }

    function updateMusicButton() {
      const btn = document.getElementById('music-toggle');
      if (!btn) return;
      btn.classList.toggle('playing', isPlaying);
    }

    return { playUnlockChime, playStarChime, playCelebrationChord, toggleMusic, startMusic, stopMusic };
  })();

  // ========================================================================
  // BACKGROUND STARFIELD + SHOOTING STARS ENGINE
  // ========================================================================
  const SkyCanvas = (() => {
    const canvas = document.getElementById('starfield-canvas');
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;
    let stars = [];
    let shootingStars = [];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(130, Math.floor((w * h) / 11000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.35,
        alpha: Math.random() * 0.7 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.005,
        gold: Math.random() > 0.35
      }));
    }

    function launchShootingStar(label = '') {
      shootingStars.push({
        x: w * (0.65 + Math.random() * 0.28),
        y: h * (0.08 + Math.random() * 0.2),
        vx: -(7 + Math.random() * 4),
        vy: 3.2 + Math.random() * 2.2,
        life: 1,
        label
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        s.phase += s.speed;
        const a = s.alpha * (0.55 + 0.45 * Math.sin(s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.gold ? `rgba(250, 232, 188, ${a})` : `rgba(241, 166, 198, ${a})`;
        ctx.fill();
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.014;

        const tailX = st.x - st.vx * 14;
        const tailY = st.y - st.vy * 14;
        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 248, 224, ${st.life})`);
        grad.addColorStop(1, 'rgba(232, 197, 142, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(st.x, st.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${st.life})`;
        ctx.fill();

        if (st.life <= 0) shootingStars.splice(i, 1);
      }

      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw();

    return { launchShootingStar };
  })();

  // ========================================================================
  // CELEBRATION FIREWORKS & GOLDEN CONFETTI ENGINE
  // ========================================================================
  const Fireworks = (() => {
    const canvas = document.getElementById('fireworks-canvas');
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;
    let particles = [];
    let running = false;

    const COLORS = ['#faeccb', '#e8c58e', '#f194b4', '#d95282', '#ffffff', '#ffd166'];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    function burst(cx = w * (0.2 + Math.random() * 0.6), cy = h * (0.18 + Math.random() * 0.42), count = 52) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 2.2 + Math.random() * 5.6;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          size: Math.random() * 3.2 + 1.4,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.012,
          gravity: 0.08
        });
      }
      if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
    }

    function celebrateWaves(waves = 5) {
      for (let i = 0; i < waves; i++) {
        setTimeout(() => burst(), i * 280);
      }
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (particles.length > 0) {
        requestAnimationFrame(tick);
      } else {
        running = false;
      }
    }

    resize();
    window.addEventListener('resize', resize);
    return { burst, celebrateWaves };
  })();

  // ========================================================================
  // CHAPTER 0: PASSWORD VAULT LOCK SCREEN
  // ========================================================================
  function updatePinUI(isError = false) {
    pinDots.forEach((dot, idx) => {
      dot.classList.toggle('filled', idx < enteredPin.length);
      dot.classList.toggle('error', isError);
    });
  }

  function unlockSite(animate = true) {
    sessionStorage.setItem(SESSION_KEY, '1');
    mainExperience.hidden = false;
    document.body.classList.remove('locked');

    if (animate) {
      lockFeedback.textContent = 'أهلاً بيكي يا نونو... كل سنة وإنتِ طيبة ✨💛';
      lockFeedback.classList.add('success');
      AudioEngine.playUnlockChime();
      Fireworks.celebrateWaves(4);
      lockScreen.classList.add('unlocking');
      setTimeout(() => {
        lockScreen.hidden = true;
        lockScreen.classList.remove('unlocking');
        initConstellationCanvas();
        setupRevealObserver();
      }, 820);
    } else {
      lockScreen.hidden = true;
      initConstellationCanvas();
      setupRevealObserver();
    }
  }

  function relockSite() {
    sessionStorage.removeItem(SESSION_KEY);
    enteredPin = '';
    updatePinUI(false);
    lockFeedback.textContent = '';
    lockFeedback.classList.remove('success');
    lockScreen.hidden = false;
    document.body.classList.add('locked');
    window.scrollTo({ top: 0 });
    showToast('تم قفل المفاجأة 🔒');
  }

  function handlePinDigit(digit) {
    if (enteredPin.length >= 4) return;
    enteredPin += digit;
    lockFeedback.textContent = '';
    updatePinUI(false);

    if (enteredPin.length === 4) {
      if (ACCEPTED_PINS.includes(enteredPin)) {
        unlockSite(true);
      } else {
        updatePinUI(true);
        lockCard.classList.remove('shake');
        void lockCard.offsetWidth;
        lockCard.classList.add('shake');
        lockFeedback.textContent = 'الرقم السري مش مظبوط... جربي تاني واستعيني بالتلميح (؟) ✨';
        setTimeout(() => {
          enteredPin = '';
          updatePinUI(false);
        }, 620);
      }
    }
  }

  function handleBackspace() {
    if (!enteredPin.length) return;
    enteredPin = enteredPin.slice(0, -1);
    updatePinUI(false);
  }

  document.getElementById('keypad').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.key !== undefined) handlePinDigit(btn.dataset.key);
    else if (btn.id === 'backspace-btn') handleBackspace();
    else if (btn.id === 'hint-toggle-btn') lockHintBox.hidden = !lockHintBox.hidden;
  });

  window.addEventListener('keydown', (e) => {
    if (!lockScreen.hidden) {
      if (/^[0-9]$/.test(e.key)) handlePinDigit(e.key);
      else if (e.key === 'Backspace') handleBackspace();
    }
  });

  document.getElementById('relock-btn').addEventListener('click', relockSite);
  document.getElementById('music-toggle').addEventListener('click', () => AudioEngine.toggleMusic());
  document.getElementById('fireworks-btn').addEventListener('click', () => {
    Fireworks.celebrateWaves(4);
    AudioEngine.playCelebrationChord();
  });
  document.getElementById('footer-celebrate-btn').addEventListener('click', () => {
    Fireworks.celebrateWaves(6);
    AudioEngine.playCelebrationChord();
    showToast('كل سنة وإنتِ طيبة يا نونو! 🎉✨');
  });

  // ========================================================================
  // SMART 29 MARCH COUNTDOWN
  // ========================================================================
  function updateCountdown() {
    const now = new Date();
    const isBirthdayToday = now.getMonth() === 2 && now.getDate() === 29; // Month 2 = March
    const labelEl = document.getElementById('countdown-label');
    const gridEl = document.getElementById('countdown-grid');

    if (isBirthdayToday) {
      labelEl.textContent = '🎉 النهارده 29 مارس — عيد ميلاد أحلى نونو في الدنيا! كل سنة وإنتِ بخير 🎂💛';
      gridEl.hidden = true;
      return;
    }

    gridEl.hidden = false;
    let targetYear = now.getFullYear();
    const thisYearBirthday = new Date(targetYear, 2, 29, 0, 0, 0);
    if (now > thisYearBirthday) targetYear += 1;

    const target = new Date(targetYear, 2, 29, 0, 0, 0);
    const diff = Math.max(0, target - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById('cd-days').textContent = String(days).padStart(2, '0');
    document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('cd-mins').textContent = String(mins).padStart(2, '0');
    document.getElementById('cd-secs').textContent = String(secs).padStart(2, '0');
    labelEl.textContent = `العد التنازلي لعيد ميلاد نونو • 29 مارس ${targetYear} ✨`;
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Clicking hero collage photos opens them in lightbox
  document.querySelectorAll('[data-open-photo]').forEach((el) => {
    el.addEventListener('click', () => {
      const src = el.dataset.openPhoto;
      const idx = photos.findIndex((p) => p.src === src);
      if (idx >= 0) openLightbox(photos, idx);
    });
  });

  // ========================================================================
  // CHAPTER 2: RENDER 6 FLIP REASON CARDS
  // ========================================================================
  const reasonsGrid = document.getElementById('reasons-grid');
  reasonsData.forEach((item) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'flip-card reveal';
    card.setAttribute('aria-pressed', 'false');
    card.innerHTML = `
      <div class="flip-inner">
        <div class="flip-front">
          <img src="${item.photo}" alt="${item.title}" loading="lazy" />
          <div class="flip-front-overlay">
            <span class="flip-num">${item.num}</span>
            <div class="flip-front-foot">
              <h3>${item.title}</h3>
              <span class="flip-tap-hint">اضغطي لقلب الكارت ↻</span>
            </div>
          </div>
        </div>
        <div class="flip-back">
          <div class="flip-back-icon">${item.icon}</div>
          <h3>${item.title}</h3>
          <p>${item.text}</p>
          <span class="flip-back-foot">اضغطي للعودة ↺</span>
        </div>
      </div>
    `;
    card.addEventListener('click', () => {
      const flipped = card.classList.toggle('flipped');
      card.setAttribute('aria-pressed', String(flipped));
    });
    reasonsGrid.appendChild(card);
  });

  // ========================================================================
  // CHAPTER 3: INTERACTIVE 9-STAR CONSTELLATION
  // ========================================================================
  const litStars = new Set(JSON.parse(localStorage.getItem(STARS_KEY) || '[]'));
  const constCanvas = document.getElementById('constellation-canvas');
  const constCtx = constCanvas.getContext('2d');
  const constWrap = document.getElementById('constellation-wrap');
  const constButtonsWrap = document.getElementById('constellation-buttons');
  const starsCountEl = document.getElementById('stars-count');
  const constCompleteEl = document.getElementById('constellation-complete');

  // Heart-shaped constellation path connecting the 9 stars
  const CONSTELLATION_EDGES = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0]
  ];

  let activeStarIdx = -1;

  function drawConstellation() {
    const rect = constWrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    constCanvas.width = rect.width * dpr;
    constCanvas.height = rect.height * dpr;
    constCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;
    constCtx.clearRect(0, 0, w, h);

    // Subtle background micro-stars inside sky box
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 97) % 100) / 100 * w;
      const sy = ((i * 53 + 17) % 100) / 100 * h;
      constCtx.fillStyle = 'rgba(250, 236, 203, 0.25)';
      constCtx.beginPath();
      constCtx.arc(sx, sy, (i % 2) + 0.7, 0, Math.PI * 2);
      constCtx.fill();
    }

    // Draw constellation lines
    CONSTELLATION_EDGES.forEach(([a, b]) => {
      const sa = starsData[a];
      const sb = starsData[b];
      if (!sa || !sb) return;
      const bothLit = litStars.has(a) && litStars.has(b);

      constCtx.beginPath();
      constCtx.moveTo(sa.x * w, sa.y * h);
      constCtx.lineTo(sb.x * w, sb.y * h);
      constCtx.strokeStyle = bothLit ? 'rgba(250, 232, 184, 0.85)' : 'rgba(232, 197, 142, 0.16)';
      constCtx.lineWidth = bothLit ? 2.2 : 1;
      if (bothLit) {
        constCtx.shadowColor = 'rgba(232, 197, 142, 0.85)';
        constCtx.shadowBlur = 12;
      } else {
        constCtx.shadowBlur = 0;
      }
      constCtx.stroke();
    });
    constCtx.shadowBlur = 0;
  }

  function renderConstellationButtons() {
    constButtonsWrap.innerHTML = '';
    starsData.forEach((star, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'star-node' + (litStars.has(idx) ? ' lit' : '') + (activeStarIdx === idx ? ' active' : '');
      btn.style.left = `${star.x * 100}%`;
      btn.style.top = `${star.y * 100}%`;
      btn.setAttribute('aria-label', star.title);
      btn.innerHTML = `<span class="star-node-label">${star.title}</span>`;

      btn.addEventListener('click', () => selectStar(idx));
      constButtonsWrap.appendChild(btn);
    });
    updateConstellationStatus();
  }

  function selectStar(idx) {
    const star = starsData[idx];
    const wasNew = !litStars.has(idx);
    litStars.add(idx);
    activeStarIdx = idx;
    localStorage.setItem(STARS_KEY, JSON.stringify([...litStars]));

    AudioEngine.playStarChime(idx);

    document.getElementById('star-memory-empty').hidden = true;
    const content = document.getElementById('star-memory-content');
    content.hidden = false;
    const imgEl = document.getElementById('star-mem-img');
    imgEl.src = star.photo;
    imgEl.alt = star.title;
    imgEl.onclick = () => {
      const pIdx = photos.findIndex((p) => p.src === star.photo);
      if (pIdx >= 0) openLightbox(photos, pIdx);
    };
    document.getElementById('star-mem-tag').textContent = `✦ نجمة ${idx + 1} من 9`;
    document.getElementById('star-mem-title').textContent = star.title;
    document.getElementById('star-mem-note').textContent = star.note;

    renderConstellationButtons();
    drawConstellation();

    if (wasNew && litStars.size === starsData.length) {
      Fireworks.celebrateWaves(5);
      AudioEngine.playCelebrationChord();
      showToast('🌟 مبروك! نورتي كل الـ 9 نجوم وكملتي قلب نونو السماوي!');
    }
  }

  function updateConstellationStatus() {
    starsCountEl.textContent = `${litStars.size} / ${starsData.length}`;
    constCompleteEl.hidden = litStars.size < starsData.length;
  }

  function initConstellationCanvas() {
    renderConstellationButtons();
    drawConstellation();
  }

  window.addEventListener('resize', () => {
    if (!mainExperience.hidden) drawConstellation();
  });

  // ========================================================================
  // CHAPTER 4: ALL 45 PHOTOS GALLERY + FAVORITES + CINEMA LIGHTBOX
  // ========================================================================
  const favorites = new Set(JSON.parse(localStorage.getItem(FAVS_KEY) || '[]'));
  const galleryGrid = document.getElementById('gallery-grid');
  const favCountEl = document.getElementById('fav-count');
  let activeFilter = 'all';
  let currentFilteredList = photos;

  function saveFavs() {
    localStorage.setItem(FAVS_KEY, JSON.stringify([...favorites]));
    favCountEl.textContent = String(favorites.size);
  }

  function toggleFavorite(photoId) {
    if (favorites.has(photoId)) {
      favorites.delete(photoId);
    } else {
      favorites.add(photoId);
      Fireworks.burst(window.innerWidth * 0.5, window.innerHeight * 0.45, 22);
    }
    saveFavs();
    renderGallery();
    syncLightboxFav();
  }

  function renderGallery() {
    if (activeFilter === 'all') {
      currentFilteredList = photos;
    } else if (activeFilter === 'favorites') {
      currentFilteredList = photos.filter((p) => favorites.has(p.id));
    } else {
      currentFilteredList = photos.filter((p) => p.chapter === activeFilter);
    }

    galleryGrid.innerHTML = '';

    if (!currentFilteredList.length) {
      galleryGrid.innerHTML = `
        <div class="gallery-empty">
          <p>لسه مفيش صور في المفضلة ❤️ اضغطي على علامة القلب فوق أي صورة عشان تضيفيها هنا!</p>
        </div>
      `;
      return;
    }

    currentFilteredList.forEach((photo, idx) => {
      const isFav = favorites.has(photo.id);
      const card = document.createElement('article');
      card.className = 'photo-card';
      card.style.animationDelay = `${Math.min(idx * 30, 360)}ms`;
      card.innerHTML = `
        <img src="${photo.src}" alt="${photo.caption}" loading="lazy" style="object-position: ${photo.pos};" />
        <div class="photo-card-overlay">
          <div class="photo-card-top">
            <span class="photo-chapter-chip">${photo.chapterLabel}</span>
            <button type="button" class="card-fav-btn ${isFav ? 'is-fav' : ''}" aria-label="إضافة للمفضلة">${isFav ? '❤️' : '🤍'}</button>
          </div>
          <p class="photo-card-caption">${photo.caption}</p>
        </div>
      `;

      card.querySelector('.card-fav-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(photo.id);
      });

      card.addEventListener('click', () => openLightbox(currentFilteredList, idx));
      galleryGrid.appendChild(card);
    });
  }

  document.getElementById('filter-pills').addEventListener('click', (e) => {
    const pill = e.target.closest('.filter-pill');
    if (!pill) return;
    document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    activeFilter = pill.dataset.filter;
    renderGallery();
  });

  saveFavs();
  renderGallery();

  // --- Fullscreen Cinema Lightbox ---
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCounter = document.getElementById('lb-counter');
  const lbChapter = document.getElementById('lb-chapter');
  const lbCaption = document.getElementById('lb-caption');
  const lbFavBtn = document.getElementById('lb-fav-btn');
  const lbPlayBtn = document.getElementById('lb-play-btn');

  let lbList = photos;
  let lbIndex = 0;
  let slideshowTimer = null;
  let touchStartX = 0;

  function syncLightboxFav() {
    const p = lbList[lbIndex];
    if (!p) return;
    const isFav = favorites.has(p.id);
    lbFavBtn.textContent = isFav ? '❤️' : '🤍';
    lbFavBtn.classList.toggle('active', isFav);
  }

  function renderLightboxSlide() {
    const p = lbList[lbIndex];
    if (!p) return;
    lbImg.style.opacity = '0.25';
    setTimeout(() => {
      lbImg.src = p.src;
      lbImg.alt = p.caption;
      lbCounter.textContent = `${lbIndex + 1} / ${lbList.length}`;
      lbChapter.textContent = `✦ ${p.chapterLabel}`;
      lbCaption.textContent = p.caption;
      syncLightboxFav();
      lbImg.style.opacity = '1';
    }, 110);
  }

  function openLightbox(list, index, autoPlay = false) {
    lbList = list.length ? list : photos;
    lbIndex = index;
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    renderLightboxSlide();
    if (autoPlay) startSlideshow();
  }

  function closeLightbox() {
    stopSlideshow();
    lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
  }

  function nextSlide() {
    lbIndex = (lbIndex + 1) % lbList.length;
    renderLightboxSlide();
  }

  function prevSlide() {
    lbIndex = (lbIndex - 1 + lbList.length) % lbList.length;
    renderLightboxSlide();
  }

  function startSlideshow() {
    stopSlideshow();
    lbPlayBtn.textContent = '⏸ إيقاف';
    lbPlayBtn.classList.add('active');
    slideshowTimer = setInterval(nextSlide, 3200);
  }

  function stopSlideshow() {
    clearInterval(slideshowTimer);
    slideshowTimer = null;
    lbPlayBtn.textContent = '▶ تلقائي';
    lbPlayBtn.classList.remove('active');
  }

  document.getElementById('start-slideshow-btn').addEventListener('click', () => {
    openLightbox(photos, 0, true);
    showToast('🎬 عرض سينمائي لكل الـ 45 لحظة');
  });

  document.getElementById('lb-close-btn').addEventListener('click', closeLightbox);
  document.getElementById('lb-backdrop').addEventListener('click', closeLightbox);
  document.getElementById('lb-next').addEventListener('click', nextSlide);
  document.getElementById('lb-prev').addEventListener('click', prevSlide);
  lbFavBtn.addEventListener('click', () => {
    const p = lbList[lbIndex];
    if (p) toggleFavorite(p.id);
  });
  lbPlayBtn.addEventListener('click', () => {
    if (slideshowTimer) stopSlideshow();
    else startSlideshow();
  });

  // Swipe gestures in lightbox
  const lbStage = document.getElementById('lb-stage');
  lbStage.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lbStage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 45) {
      if (dx > 0) prevSlide();
      else nextSlide();
    }
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') nextSlide();
    else if (e.key === 'ArrowRight') prevSlide();
  });

  // ========================================================================
  // CHAPTER 5: WAX-SEALED LOVE LETTER ENVELOPE
  // ========================================================================
  const envelope = document.getElementById('envelope');
  const envelopeWrapper = document.getElementById('envelope-wrapper');
  const letterPaper = document.getElementById('letter-paper');
  const closeLetterBtn = document.getElementById('close-letter-btn');

  function openLetter() {
    if (envelope.classList.contains('opening')) return;
    envelope.classList.add('opening');
    envelope.setAttribute('aria-expanded', 'true');
    AudioEngine.playUnlockChime();
    setTimeout(() => {
      envelopeWrapper.hidden = true;
      letterPaper.hidden = false;
      letterPaper.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 640);
  }

  envelope.addEventListener('click', openLetter);
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLetter();
    }
  });

  closeLetterBtn.addEventListener('click', () => {
    letterPaper.hidden = true;
    envelopeWrapper.hidden = false;
    envelope.classList.remove('opening');
    envelope.setAttribute('aria-expanded', 'false');
  });

  // ========================================================================
  // CHAPTER 6: INTERACTIVE BIRTHDAY CAKE (TAP + MICROPHONE BLOW + WISH STAR)
  // ========================================================================
  const candles = Array.from(document.querySelectorAll('.candle'));
  const cakeStatus = document.getElementById('cake-status');
  const blowAllBtn = document.getElementById('blow-all-btn');
  const micBlowBtn = document.getElementById('mic-blow-btn');
  const relightBtn = document.getElementById('relight-btn');
  const wishBox = document.getElementById('wish-box');
  let micStream = null;
  let micAnimId = null;

  function stopMic() {
    if (micAnimId) cancelAnimationFrame(micAnimId);
    micAnimId = null;
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    micBlowBtn.textContent = 'انفخي بالمايك 🎤';
  }

  function extinguishCandle(candleEl) {
    if (!candleEl.classList.contains('lit')) return;
    candleEl.classList.remove('lit');
    candleEl.classList.add('just-blown');
    setTimeout(() => candleEl.classList.remove('just-blown'), 1500);
    checkCakeDone();
  }

  function checkCakeDone() {
    const remaining = candles.filter((c) => c.classList.contains('lit')).length;
    if (remaining > 0) {
      cakeStatus.textContent = `فاضل ${remaining} ${remaining === 1 ? 'شمعة واحدة' : 'شمعات'}... كمّلي ✨`;
      return;
    }

    stopMic();
    cakeStatus.textContent = '🎉 كل سنة وإنتِ طيبة يا نونو! أمنيتك مقبولة بإذن الله 💛✨';
    blowAllBtn.hidden = true;
    micBlowBtn.hidden = true;
    relightBtn.hidden = false;
    wishBox.hidden = false;

    Fireworks.celebrateWaves(6);
    AudioEngine.playCelebrationChord();
    SkyCanvas.launchShootingStar();
  }

  candles.forEach((c) => {
    c.addEventListener('click', () => extinguishCandle(c));
  });

  blowAllBtn.addEventListener('click', () => {
    candles.forEach((c, idx) => {
      setTimeout(() => extinguishCandle(c), idx * 140);
    });
  });

  relightBtn.addEventListener('click', () => {
    candles.forEach((c) => c.classList.add('lit'));
    cakeStatus.textContent = 'اضغطي على الشمعات واحدة واحدة عشان تطفيها 🕯️';
    blowAllBtn.hidden = false;
    micBlowBtn.hidden = false;
    relightBtn.hidden = true;
    wishBox.hidden = true;
  });

  micBlowBtn.addEventListener('click', async () => {
    if (micStream) {
      stopMic();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('المتصفح مش بيدعم المايك هنا — اضغطي على الشمع عشان تطفيه 🕯️');
      return;
    }

    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const mCtx = new AudioCtx();
      const source = mCtx.createMediaStreamSource(micStream);
      const analyser = mCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      micBlowBtn.textContent = 'انفخي دلوقتي في المايك 💨 (إيقاف)';
      showToast('🎤 المايك شغال! انفخي بقوة على الشاشة عشان تطفي الشمع');

      let blowFrames = 0;
      const detectBlow = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;

        if (avg > 42) {
          blowFrames++;
          if (blowFrames >= 4) {
            const lit = candles.find((c) => c.classList.contains('lit'));
            if (lit) extinguishCandle(lit);
            blowFrames = 0;
          }
        } else {
          blowFrames = Math.max(0, blowFrames - 1);
        }

        if (micStream) micAnimId = requestAnimationFrame(detectBlow);
      };
      detectBlow();
    } catch {
      showToast('مفيش إذن للمايك — تقدري تطفي الشمع بالضغط عليه 🕯️✨');
    }
  });

  // Wish Shooting Star Form → also delivered to WhatsApp
  const WHATSAPP_NUMBER = '201050292410'; // 01050292410 (Egypt, international format)

  function sendWishToWhatsApp(wish) {
    const text = `🌠 أمنية نونو في عيد ميلادها (29 مارس) 🎂\n\n"${wish}"\n\n💛 — مبعوتة من موقع Happy Birthday Nono`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    const win = window.open(url, '_blank');
    if (!win) window.location.href = url;
  }

  document.getElementById('wish-whatsapp-btn').addEventListener('click', () => {
    const input = document.getElementById('wish-input');
    const wish = input.value.trim();
    if (!wish) {
      showToast('اكتبي أمنيتك الحلوة الأول ✨');
      input.focus();
      return;
    }
    sendWishToWhatsApp(wish);
  });

  document.getElementById('wish-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('wish-input');
    const wish = input.value.trim();
    if (!wish) {
      showToast('اكتبي أمنيتك الحلوة الأول ✨');
      return;
    }
    sendWishToWhatsApp(wish);
    SkyCanvas.launchShootingStar(wish);
    setTimeout(() => SkyCanvas.launchShootingStar(), 320);
    Fireworks.celebrateWaves(3);
    AudioEngine.playUnlockChime();

    const msg = document.getElementById('wish-sent-msg');
    msg.hidden = false;
    msg.textContent = `🌠 وصلت أمنيتك للسما: "${wish}" — اضغطي "إرسال" في الواتساب عشان توصلني أنا كمان 💚 يارب تتحقق بأحلى مما تتمني يا نونو 🤍`;
    input.value = '';
  });

  // ========================================================================
  // CHAPTER 7: MAGIC COMPLIMENT & WISH JAR
  // ========================================================================
  const magicJar = document.getElementById('magic-jar');
  const drawNoteBtn = document.getElementById('draw-note-btn');
  const jarNoteText = document.getElementById('jar-note-text');
  const jarCounter = document.getElementById('jar-counter');

  let remainingNotes = [];
  let drawnCount = 0;

  function drawJarNote() {
    if (!remainingNotes.length) {
      remainingNotes = [...jarNotes].sort(() => Math.random() - 0.5);
      drawnCount = 0;
    }
    const note = remainingNotes.pop();
    drawnCount++;

    magicJar.classList.remove('wiggle');
    void magicJar.offsetWidth;
    magicJar.classList.add('wiggle');

    jarNoteText.classList.add('swap');
    AudioEngine.playStarChime(drawnCount);

    setTimeout(() => {
      jarNoteText.textContent = note;
      jarCounter.textContent = `رسالة ${drawnCount} من ${jarNotes.length}`;
      jarNoteText.classList.remove('swap');
    }, 210);
  }

  magicJar.addEventListener('click', drawJarNote);
  drawNoteBtn.addEventListener('click', drawJarNote);

  // ========================================================================
  // SCROLL REVEAL OBSERVER
  // ========================================================================
  function setupRevealObserver() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    items.forEach((el) => observer.observe(el));
  }

  // ========================================================================
  // BOOTSTRAP: RESTORE SESSION OR SHOW VELVET PASSWORD VAULT
  // ========================================================================
  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    unlockSite(false);
  }
})();
