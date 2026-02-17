/* ============================================================
   TIMEX — Application Logic
   ============================================================ */

(function () {
  'use strict';

  // ─── DOM References ───────────────────────────────────────
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const screens = {
    setup: $('#setup-screen'),
    timer: $('#timer-screen'),
    complete: $('#complete-screen'),
  };

  const els = {
    timerLabel: $('#timer-label'),
    displayLabel: $('#display-label'),
    timerDisplay: $('#timer-display'),
    timerTotal: $('#timer-total'),
    ringProgress: $('#timer-ring-progress'),
    progressFill: $('#progress-bar-fill'),
    iconPause: $('#icon-pause'),
    iconPlay: $('#icon-play'),
    completeLabel: $('#complete-label'),
    confettiCanvas: $('#confetti-canvas'),

    // Buttons
    startCustomBtn: $('#start-custom-btn'),
    btnPause: $('#btn-pause'),
    btnReset: $('#btn-reset'),
    btnPlus: $('#btn-plus'),
    btnMinus: $('#btn-minus'),
    btnFullscreen: $('#btn-fullscreen'),
    btnBack: $('#btn-back'),
    btnRestart: $('#btn-restart'),
    btnNewTimer: $('#btn-new-timer'),

    // Inputs
    customHours: $('#custom-hours'),
    customMinutes: $('#custom-minutes'),
    customSeconds: $('#custom-seconds'),
  };

  // ─── Timer State ──────────────────────────────────────────
  let state = {
    totalSeconds: 0,
    remainingSeconds: 0,
    isRunning: false,
    isPaused: false,
    intervalId: null,
    lastTick: 0,
    label: '',
    theme: localStorage.getItem('timex-theme') || 'minimal',
  };

  // ─── SVG Gradient Definitions (injected into timer ring) ──
  function injectSVGGradients() {
    const svg = $('.timer-ring');
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `
      <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#6366f1"/>
        <stop offset="100%" stop-color="#a855f7"/>
      </linearGradient>
      <linearGradient id="auroraGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#6366f1"/>
        <stop offset="50%" stop-color="#0ea5e9"/>
        <stop offset="100%" stop-color="#14b8a6"/>
      </linearGradient>
    `;
    svg.prepend(defs);
  }

  // ─── Theme Management ─────────────────────────────────────
  function setTheme(theme) {
    state.theme = theme;
    document.body.className = `theme-${theme}`;
    localStorage.setItem('timex-theme', theme);

    // Update active button
    $$('.theme-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === theme);
    });
  }

  // ─── Screen Management ────────────────────────────────────
  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });
  }

  // ─── Timer Display ────────────────────────────────────────
  function formatTime(totalSeconds) {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins
        .toString()
        .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  }

  function updateDisplay() {
    // Update digits
    els.timerDisplay.textContent = formatTime(state.remainingSeconds);

    // Update ring progress
    const circumference = 2 * Math.PI * 180; // r=180
    const progress = state.totalSeconds > 0
      ? state.remainingSeconds / state.totalSeconds
      : 0;
    const offset = circumference * (1 - progress);
    els.ringProgress.setAttribute('stroke-dashoffset', offset);

    // Update progress bar
    if (els.progressFill) {
      const pct = state.totalSeconds > 0
        ? (state.remainingSeconds / state.totalSeconds) * 100
        : 0;
      els.progressFill.style.width = `${pct}%`;
    }

    // Pulse on last 10 seconds
    if (state.remainingSeconds <= 10 && state.remainingSeconds > 0 && state.isRunning) {
      els.timerDisplay.classList.add('pulse');
    } else {
      els.timerDisplay.classList.remove('pulse');
    }

    // Update document title
    document.title = state.isRunning || state.isPaused
      ? `${formatTime(state.remainingSeconds)} — Timex`
      : 'Timex — Training Timer';
  }

  // ─── Timer Engine ─────────────────────────────────────────
  function startTimer(totalSeconds, label) {
    // Clear any existing timer
    stopTimer();

    state.totalSeconds = totalSeconds;
    state.remainingSeconds = totalSeconds;
    state.isRunning = true;
    state.isPaused = false;
    state.label = label || '';

    // Update label displays
    els.displayLabel.textContent = state.label;
    els.timerTotal.textContent = `of ${formatTime(state.totalSeconds)}`;

    // Show timer screen
    showScreen('timer');
    updateDisplay();
    updatePausePlayIcon();

    // Start interval with drift correction
    state.lastTick = Date.now();
    state.intervalId = setInterval(tick, 200); // Check every 200ms for accuracy
  }

  function tick() {
    if (!state.isRunning || state.isPaused) return;

    const now = Date.now();
    const elapsed = (now - state.lastTick) / 1000;

    if (elapsed >= 1) {
      const secondsToSubtract = Math.floor(elapsed);
      state.remainingSeconds = Math.max(0, state.remainingSeconds - secondsToSubtract);
      state.lastTick = now - ((elapsed - secondsToSubtract) * 1000);

      updateDisplay();

      if (state.remainingSeconds <= 0) {
        completeTimer();
      }
    }
  }

  function pauseTimer() {
    state.isPaused = true;
    state.isRunning = true;
    updatePausePlayIcon();
    els.timerDisplay.classList.remove('pulse');
  }

  function resumeTimer() {
    state.isPaused = false;
    state.isRunning = true;
    state.lastTick = Date.now();
    updatePausePlayIcon();
  }

  function stopTimer() {
    if (state.intervalId) {
      clearInterval(state.intervalId);
      state.intervalId = null;
    }
    state.isRunning = false;
    state.isPaused = false;
  }

  function resetTimer() {
    state.remainingSeconds = state.totalSeconds;
    state.lastTick = Date.now();
    state.isRunning = true;
    state.isPaused = false;
    updateDisplay();
    updatePausePlayIcon();
  }

  function addMinute() {
    state.totalSeconds += 60;
    state.remainingSeconds += 60;
    els.timerTotal.textContent = `of ${formatTime(state.totalSeconds)}`;
    updateDisplay();
  }

  function subtractMinute() {
    if (state.remainingSeconds > 60) {
      state.totalSeconds = Math.max(0, state.totalSeconds - 60);
      state.remainingSeconds = Math.max(0, state.remainingSeconds - 60);
      els.timerTotal.textContent = `of ${formatTime(state.totalSeconds)}`;
      updateDisplay();
    }
  }

  function updatePausePlayIcon() {
    els.iconPause.style.display = state.isPaused ? 'none' : 'block';
    els.iconPlay.style.display = state.isPaused ? 'block' : 'none';
  }

  // ─── Timer Completion ─────────────────────────────────────
  function completeTimer() {
    stopTimer();
    els.timerDisplay.classList.remove('pulse');

    // Update completion screen
    els.completeLabel.textContent = state.label;

    // Play sound
    playCompletionSound();

    // Show completion screen
    showScreen('complete');

    // Start confetti
    startConfetti();

    // Update title
    document.title = "⏰ Time's Up! — Timex";
  }

  // ─── Audio (Web Audio API) ────────────────────────────────
  function playCompletionSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();

      // Play a pleasant chime sequence
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      const startTime = ctx.currentTime;

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime + i * 0.15);

        gain.gain.setValueAtTime(0, startTime + i * 0.15);
        gain.gain.linearRampToValueAtTime(0.3, startTime + i * 0.15 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + i * 0.15 + 0.8);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime + i * 0.15);
        osc.stop(startTime + i * 0.15 + 1);
      });

      // Second chime after a short pause
      setTimeout(() => {
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const time = ctx.currentTime;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, time + i * 0.12);

          gain.gain.setValueAtTime(0, time + i * 0.12);
          gain.gain.linearRampToValueAtTime(0.2, time + i * 0.12 + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, time + i * 0.12 + 1);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(time + i * 0.12);
          osc.stop(time + i * 0.12 + 1.2);
        });
      }, 800);
    } catch (e) {
      console.warn('Audio not available:', e);
    }
  }

  // ─── Confetti ─────────────────────────────────────────────
  function startConfetti() {
    const canvas = els.confettiCanvas;
    const ctx = canvas.getContext('2d');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#6366f1', '#a855f7', '#ec4899', '#34d399', '#fbbf24', '#f87171', '#818cf8'];

    for (let i = 0; i < 120; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 200,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 4,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10,
        opacity: 1,
      });
    }

    let frame = 0;
    const maxFrames = 180; // ~3 seconds at 60fps

    function animate() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.vy += 0.05; // gravity
        p.y += p.vy;
        p.rotation += p.rotSpeed;

        if (frame > maxFrames - 60) {
          p.opacity = Math.max(0, p.opacity - 0.02);
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      if (frame < maxFrames) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    animate();
  }

  // ─── Fullscreen ───────────────────────────────────────────
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  // ─── Event Listeners ─────────────────────────────────────

  // Preset buttons
  $$('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const minutes = parseInt(btn.dataset.minutes, 10);
      const label = els.timerLabel.value.trim();
      startTimer(minutes * 60, label);
    });
  });

  // Custom start
  els.startCustomBtn.addEventListener('click', () => {
    const hours = parseInt(els.customHours.value, 10) || 0;
    const minutes = parseInt(els.customMinutes.value, 10) || 0;
    const seconds = parseInt(els.customSeconds.value, 10) || 0;
    const total = hours * 3600 + minutes * 60 + seconds;

    if (total > 0) {
      const label = els.timerLabel.value.trim();
      startTimer(total, label);
    }
  });

  // Theme buttons
  $$('.theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setTheme(btn.dataset.theme);
    });
  });

  // Timer controls
  els.btnPause.addEventListener('click', () => {
    if (state.isPaused) {
      resumeTimer();
    } else {
      pauseTimer();
    }
  });

  els.btnReset.addEventListener('click', resetTimer);
  els.btnPlus.addEventListener('click', addMinute);
  els.btnMinus.addEventListener('click', subtractMinute);
  els.btnFullscreen.addEventListener('click', toggleFullscreen);

  els.btnBack.addEventListener('click', () => {
    stopTimer();
    showScreen('setup');
    document.title = 'Timex — Training Timer';
  });

  // Completion screen buttons
  els.btnRestart.addEventListener('click', () => {
    startTimer(state.totalSeconds, state.label);
  });

  els.btnNewTimer.addEventListener('click', () => {
    stopTimer();
    showScreen('setup');
    document.title = 'Timex — Training Timer';
  });

  // ─── Keyboard Shortcuts ───────────────────────────────────
  document.addEventListener('keydown', (e) => {
    // Don't handle shortcuts when typing in inputs
    if (e.target.tagName === 'INPUT') return;

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        if (screens.timer.classList.contains('active')) {
          if (state.isPaused) resumeTimer();
          else pauseTimer();
        }
        break;

      case 'KeyR':
        if (screens.timer.classList.contains('active')) {
          resetTimer();
        }
        break;

      case 'KeyF':
        toggleFullscreen();
        break;

      case 'Escape':
        if (screens.timer.classList.contains('active') ||
            screens.complete.classList.contains('active')) {
          stopTimer();
          showScreen('setup');
          document.title = 'Timex — Training Timer';
        }
        break;

      case 'ArrowUp':
        if (screens.timer.classList.contains('active')) {
          addMinute();
        }
        break;

      case 'ArrowDown':
        if (screens.timer.classList.contains('active')) {
          subtractMinute();
        }
        break;
    }
  });

  // ─── Window Resize (confetti canvas) ──────────────────────
  window.addEventListener('resize', () => {
    els.confettiCanvas.width = window.innerWidth;
    els.confettiCanvas.height = window.innerHeight;
  });

  // ─── Initialize ───────────────────────────────────────────
  function init() {
    injectSVGGradients();
    setTheme(state.theme);
    showScreen('setup');

    // Focus label input on load
    setTimeout(() => els.timerLabel.focus(), 300);
  }

  init();
})();
