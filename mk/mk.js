/* =====================================================================
   PROPOSAL WEBSITE — SCRIPT.JS
   Vanilla JavaScript only. No dependencies.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ===================================================================
     1. CUSTOM CURSOR + SPARKLE TRAIL
     =================================================================== */
  const cursor = document.getElementById('customCursor');
  const sparkleContainer = document.getElementById('cursorSparkles');
  const isTouchDevice = window.matchMedia('(max-width: 768px)').matches;
  let lastSparkleTime = 0;

  if (!isTouchDevice) {
    window.addEventListener('mousemove', (e) => {
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;

      // Throttle sparkle creation for performance
      const now = Date.now();
      if (now - lastSparkleTime > 60) {
        spawnCursorSparkle(e.clientX, e.clientY);
        lastSparkleTime = now;
      }
    });

    document.addEventListener('mousedown', () => cursor.classList.add('cursor-active'));
    document.addEventListener('mouseup', () => cursor.classList.remove('cursor-active'));
  }

  function spawnCursorSparkle(x, y) {
    const sparkle = document.createElement('span');
    sparkle.className = 'cursor-sparkle';
    sparkle.textContent = Math.random() > 0.5 ? '✨' : '💫';
    sparkle.style.left = `${x}px`;
    sparkle.style.top = `${y}px`;
    sparkle.style.setProperty('--sx', `${(Math.random() - 0.5) * 40}px`);
    sparkle.style.setProperty('--sy', `${-20 - Math.random() * 30}px`);
    sparkleContainer.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 900);
  }

  /* ===================================================================
     2. FLOATING BACKGROUND ELEMENTS (hearts, petals, glow particles)
     =================================================================== */
  const floatingWrap = document.getElementById('floatingElements');
  const HEART_EMOJIS = ['❤️', '💖', '💕', '💗'];
  const PETAL_EMOJIS = ['🌹', '🌸'];

  function createFloatingItem(type) {
    const el = document.createElement('span');
    el.classList.add('floating-item');

    const left = Math.random() * 100;
    const duration = 8 + Math.random() * 10;
    const delay = Math.random() * 6;
    const drift = `${(Math.random() - 0.5) * 160}px`;

    el.style.left = `${left}vw`;
    el.style.fontSize = `${14 + Math.random() * 18}px`;
    el.style.animationDuration = `${duration}s`;
    el.style.animationDelay = `${delay}s`;
    el.style.setProperty('--drift', drift);

    if (type === 'heart') {
      el.textContent = HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)];
    } else if (type === 'petal') {
      el.classList.add('petal');
      el.textContent = PETAL_EMOJIS[Math.floor(Math.random() * PETAL_EMOJIS.length)];
      el.style.top = '-5%';
    } else if (type === 'sparkle') {
      el.textContent = '✨';
    } else if (type === 'glow') {
      el.classList.add('glow-particle');
    }

    floatingWrap.appendChild(el);

    // Clean up after animation completes (accounting for delay)
    setTimeout(() => el.remove(), (duration + delay) * 1000 + 1000);
  }

  function seedFloatingElements() {
    for (let i = 0; i < 10; i++) createFloatingItem('heart');
    for (let i = 0; i < 6; i++) createFloatingItem('petal');
    for (let i = 0; i < 8; i++) createFloatingItem('sparkle');
    for (let i = 0; i < 8; i++) createFloatingItem('glow');
  }

  seedFloatingElements();

  // Continuously replenish floating elements
  setInterval(() => createFloatingItem('heart'), 1400);
  setInterval(() => createFloatingItem('petal'), 2200);
  setInterval(() => createFloatingItem('sparkle'), 1800);
  setInterval(() => createFloatingItem('glow'), 1600);

  /* ===================================================================
     3. BACKGROUND MUSIC TOGGLE
     =================================================================== */
  const musicBtn = document.getElementById('musicToggle');
  const bgMusic = document.getElementById('bgMusic');
  let isPlaying = false;

  musicBtn.addEventListener('click', () => {
    if (isPlaying) {
      bgMusic.pause();
      musicBtn.classList.remove('playing');
      musicBtn.setAttribute('aria-label', 'Play background music');
    } else {
      bgMusic.play().catch(() => {
        // Autoplay restrictions or missing file — fail silently
        console.info('Music could not be played. Add a real file at assets/music.mp3.');
      });
      musicBtn.classList.add('playing');
      musicBtn.setAttribute('aria-label', 'Pause background music');
    }
    isPlaying = !isPlaying;
  });

  /* ===================================================================
     5. THE "NO" BUTTON THAT RUNS AWAY
     =================================================================== */
  const noBtn = document.getElementById('noBtn');
  const proposalCard = document.getElementById('proposalCard');
  let dodgeCount = 0;
  let noBtnActive = true;

  const NO_MESSAGES = [
    'No 😅',
    'Are you sure? 🥺',
    'Please? ❤️',
    'Think again 😭',
  ];

  function getViewportSafeZone() {
    const rect = noBtn.getBoundingClientRect();
    return {
      maxX: window.innerWidth - rect.width - 20,
      maxY: window.innerHeight - rect.height - 20,
    };
  }

  function moveNoButtonRandomly() {
    if (!noBtnActive) return;

    // Switch to fixed positioning the first time it flees
    if (!noBtn.classList.contains('fleeing')) {
      const rect = noBtn.getBoundingClientRect();
      noBtn.classList.add('fleeing');
      noBtn.style.left = `${rect.left}px`;
      noBtn.style.top = `${rect.top}px`;
    }

    const { maxX, maxY } = getViewportSafeZone();
    const newX = Math.max(20, Math.random() * maxX);
    const newY = Math.max(20, Math.random() * maxY);

    noBtn.style.left = `${newX}px`;
    noBtn.style.top = `${newY}px`;

    dodgeCount++;
    updateNoButtonMessage();
  }

  function updateNoButtonMessage() {
    if (dodgeCount >= 15 && dodgeCount < 25) {
      noBtn.textContent = NO_MESSAGES[1];
      noBtn.classList.add('warning-1');
    } else if (dodgeCount >= 25 && dodgeCount < 35) {
      noBtn.textContent = NO_MESSAGES[2];
      noBtn.classList.add('warning-2');
    } else if (dodgeCount >= 35 && dodgeCount < 45) {
      noBtn.textContent = NO_MESSAGES[3];
      noBtn.classList.add('warning-3');
    } else if (dodgeCount >= 45) {
      vanishNoButton();
    }
  }

  function vanishNoButton() {
    noBtnActive = false;
    noBtn.classList.add('vanish');
    setTimeout(() => {
      noBtn.style.display = 'none';
    }, 600);
  }

  // Desktop: dodge on hover/mouse proximity
  noBtn.addEventListener('mouseenter', () => {
    if (noBtnActive) moveNoButtonRandomly();
  });

  // Mobile: dodge on touch attempt (touchstart fires before click)
  noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (noBtnActive) moveNoButtonRandomly();
  }, { passive: false });

  // Fallback: if somehow clicked, still dodge instead of doing anything else
  noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (noBtnActive) moveNoButtonRandomly();
  });

  // Keep the button inside the viewport if the window is resized
  window.addEventListener('resize', () => {
    if (noBtn.classList.contains('fleeing')) {
      const { maxX, maxY } = getViewportSafeZone();
      const rect = noBtn.getBoundingClientRect();
      noBtn.style.left = `${Math.min(rect.left, maxX)}px`;
      noBtn.style.top = `${Math.min(rect.top, maxY)}px`;
    }
  });

  /* ===================================================================
     6. THE "YES" BUTTON — CELEBRATION SEQUENCE
     =================================================================== */
  const yesBtn = document.getElementById('yesBtn');
  const mainView = document.getElementById('mainView');
  const successScreen = document.getElementById('successScreen');
  const replayBtn = document.getElementById('replayBtn');

  yesBtn.addEventListener('click', () => {
    triggerCelebration();
  });

  function triggerCelebration() {
    // Hide the main proposal view
    mainView.classList.add('hidden-view');

    // Show the success screen
    setTimeout(() => {
      successScreen.classList.add('visible');
    }, 300);

    // Launch confetti, fireworks and floating hearts
    launchConfetti();
    startFireworks();
    launchCelebrationHearts();
  }

  replayBtn.addEventListener('click', () => {
    successScreen.classList.remove('visible');
    mainView.classList.remove('hidden-view');
    stopFireworks();
  });

  /* ---------------- CONFETTI ---------------- */
  const confettiContainer = document.getElementById('confettiContainer');
  const CONFETTI_COLORS = ['#8B0000', '#C1121F', '#E63946', '#FFD700', '#FFFFFF'];

  function launchConfetti() {
    for (let i = 0; i < 120; i++) {
      setTimeout(() => spawnConfettiPiece(), i * 12);
    }
  }

  function spawnConfettiPiece() {
    const piece = document.createElement('div');
    piece.classList.add('confetti-piece');

    const size = 6 + Math.random() * 8;
    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    const left = Math.random() * 100;
    const duration = 2.5 + Math.random() * 2.5;

    piece.style.left = `${left}vw`;
    piece.style.width = `${size}px`;
    piece.style.height = `${size * 0.4}px`;
    piece.style.background = color;
    piece.style.animationDuration = `${duration}s`;

    confettiContainer.appendChild(piece);
    setTimeout(() => piece.remove(), duration * 1000 + 200);
  }

  /* ---------------- CELEBRATION FLOATING HEARTS ---------------- */
  function launchCelebrationHearts() {
    let count = 0;
    const heartInterval = setInterval(() => {
      createFloatingItem('heart');
      createFloatingItem('sparkle');
      count++;
      if (count > 40) clearInterval(heartInterval);
    }, 100);
  }

  /* ---------------- CANVAS FIREWORKS ---------------- */
  const canvas = document.getElementById('fireworksCanvas');
  const ctx = canvas.getContext('2d');
  let fireworkParticles = [];
  let fireworksAnimationId = null;
  let fireworksLaunchInterval = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function startFireworks() {
    canvas.style.display = 'block';
    fireworksLaunchInterval = setInterval(() => {
      launchFireworkBurst(
        Math.random() * canvas.width,
        canvas.height * 0.25 + Math.random() * canvas.height * 0.3
      );
    }, 500);
    animateFireworks();
  }

  function stopFireworks() {
    clearInterval(fireworksLaunchInterval);
    cancelAnimationFrame(fireworksAnimationId);
    fireworkParticles = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.display = 'none';
  }

  function launchFireworkBurst(x, y) {
    const particleCount = 40;
    const hue = Math.random() > 0.5 ? '45, 100%, 60%' : '0, 70%, 45%'; // gold or red family

    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount;
      const speed = 2 + Math.random() * 3;

      fireworkParticles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        color: `hsla(${hue}, ${1})`,
        size: 2 + Math.random() * 2,
      });
    }
  }

  function animateFireworks() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    fireworkParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04; // gravity
      p.alpha -= 0.012;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color.replace(/, 1\)$/, `, ${Math.max(p.alpha, 0)})`);
      ctx.fill();
    });

    fireworkParticles = fireworkParticles.filter((p) => p.alpha > 0);

    fireworksAnimationId = requestAnimationFrame(animateFireworks);
  }

  /* ===================================================================
     7. LOVE LETTER MODAL + TYPEWRITER EFFECT
     =================================================================== */
  const letterTrigger = document.getElementById('letterTrigger');
  const letterModal = document.getElementById('letterModal');
  const letterClose = document.getElementById('letterClose');
  const typewriterText = document.getElementById('typewriterText');
  const typewriterCursor = document.getElementById('typewriterCursor');

  const LOVE_LETTER = `My Dearest,

From the very first time we spoke, I knew there was something different about you — a warmth, a light, a way of making the ordinary feel extraordinary.

Since then, every sunrise has felt like a new page in the best story I've ever been part of. You have shown me what it means to be truly understood, to laugh until it hurts, and to feel completely at home in someone else's presence.

I love the way you see the world. I love our quiet mornings and our silly arguments about nothing. I love how you make even the hardest days feel lighter, just by being near.

I don't have all the answers, and I can't promise a life without bumps along the way. But I can promise this: my hand to hold, my heart fully yours, and my whole self devoted to building a life together — one built on trust, laughter, and love that only grows.

So here I am, laying it all on the table, more certain of this than anything else in my life.

Thank you for choosing me, every single day. Now I'm asking you to choose me for all the days still to come.

Forever yours.`;

  let typewriterInterval = null;
  let hasTypedOnce = false;

  function openLetterModal() {
    letterModal.classList.add('open');
    if (!hasTypedOnce) {
      runTypewriter();
      hasTypedOnce = true;
    }
  }

  function closeLetterModal() {
    letterModal.classList.remove('open');
  }

  function runTypewriter() {
    let index = 0;
    typewriterText.textContent = '';
    typewriterCursor.style.display = 'inline';

    typewriterInterval = setInterval(() => {
      typewriterText.textContent += LOVE_LETTER.charAt(index);
      index++;
      if (index >= LOVE_LETTER.length) {
        clearInterval(typewriterInterval);
        typewriterCursor.style.display = 'none';
      }
    }, 22);
  }

  letterTrigger.addEventListener('click', openLetterModal);
  letterClose.addEventListener('click', closeLetterModal);
  letterModal.addEventListener('click', (e) => {
    if (e.target === letterModal) closeLetterModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && letterModal.classList.contains('open')) closeLetterModal();
  });

  /* ===================================================================
     8. PARALLAX EFFECT ON HERO GLOW / RING
     =================================================================== */
  const ringWrapper = document.querySelector('.ring-wrapper');
  const heroGlow = document.querySelector('.hero-glow');

  if (!isTouchDevice) {
    window.addEventListener('mousemove', (e) => {
      const xRatio = (e.clientX / window.innerWidth) - 0.5;
      const yRatio = (e.clientY / window.innerHeight) - 0.5;

      if (ringWrapper) {
        ringWrapper.style.transform = `translate(${xRatio * 18}px, ${yRatio * 18}px)`;
      }
      if (heroGlow) {
        heroGlow.style.transform = `translate(${xRatio * -30}px, ${yRatio * -30}px)`;
      }
    });
  }

});