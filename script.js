/**
 * ARRIBA LABS - MOTION ENGINE
 * Lenis Smooth Scroll, 3-Arrow Logo Scroll-Stacking Rig, GSAP Counters & Reveals
 */

(function () {
  'use strict';

  // =========================================================================
  // 0. DEFAULT LIGHT THEME ENFORCEMENT (Do not persist or restore theme)
  // =========================================================================
  try {
    localStorage.removeItem('arriba_theme');
  } catch (_) {}
  document.documentElement.setAttribute('data-theme', 'light');

  // =========================================================================
  // 1. LENIS SMOOTH SCROLL & GSAP SYNC
  // =========================================================================
  let lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5
    });

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);

      lenis.on('scroll', ScrollTrigger.update);

      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });

      gsap.ticker.lagSmoothing(500, 33);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  // Smooth Anchor Navigation
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || !targetId.startsWith('#')) return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(targetEl, { offset: -70, duration: 1.1 });
        } else {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
        // Close mobile drawer if open
        const drawer = document.getElementById('mobile-drawer');
        if (drawer && drawer.classList.contains('open')) {
          drawer.classList.remove('open');
        }
      }
    });
  });

  // =========================================================================
  // 2. INITIALIZATION ON DOM READY
  // =========================================================================
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initScrollAnimations();
    });
  } else {
    initScrollAnimations();
  }

  // =========================================================================
  // 3. CINEMATIC SPLASH PRELOADER (Plays once per session on first visit only)
  // =========================================================================
  function initSplashPreloader() {
    const splash = document.getElementById('splash-preloader');
    if (!splash) return;

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem('arriba_splash_seen') === '1';
      if (!alreadySeen) {
        sessionStorage.setItem('arriba_splash_seen', '1');
      }
    } catch (_) {}

    if (alreadySeen) {
      splash.classList.add('is-faded');
      splash.style.display = 'none';
      if (splash.parentNode) {
        splash.parentNode.removeChild(splash);
      }
      return;
    }

    const top = document.getElementById('splash-top');
    const mid = document.getElementById('splash-mid');
    const bot = document.getElementById('splash-bot');
    const wm = document.getElementById('splash-wordmark');
    const cluster = document.getElementById('splash-cluster');
    const glow = document.getElementById('splash-glow');

    if (typeof gsap !== 'undefined') {
      // Set initial hidden states with elegant downward offsets
      gsap.set(bot, { opacity: 0, y: 28, scale: 0.96 });
      gsap.set(mid, { opacity: 0, y: 28, scale: 0.97 });
      gsap.set(top, { opacity: 0, y: 28, scale: 0.98 });
      if (wm) gsap.set(wm, { opacity: 0, y: 16 });

      const tl = gsap.timeline();

      // Logo formation sequence:
      // 1. Smaller Chevron (inner) appears first
      tl.to(bot, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.65,
        ease: 'power3.out'
      }, 0.20);

      // 2. Medium Chevron appears next
      tl.to(mid, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.65,
        ease: 'power3.out'
      }, 0.65);

      // 3. Biggest Chevron (outer) appears third
      tl.to(top, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.65,
        ease: 'power3.out'
      }, 1.10);

      // 4. ARRIBA Wordmark glides up into crisp focus
      if (wm) {
        tl.to(wm, {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: 'power2.out'
        }, 1.55);
      }

      // Fully assembled logo breathes
      tl.to(cluster, {
        scale: 1.045,
        duration: 0.65,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: 1
      }, 2.05);

      if (glow) {
        tl.to(glow, {
          scale: 1.18,
          opacity: 0.95,
          duration: 0.65,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: 1
        }, 2.05);
      }

      // Smooth cinematic fade into the actual website
      tl.to(splash, {
        opacity: 0,
        duration: 0.75,
        ease: 'power2.inOut',
        onComplete: () => {
          splash.classList.add('is-faded');
          if (splash.parentNode) {
            splash.parentNode.removeChild(splash);
          }
        }
      }, 3.35);

    } else {
      // Fallback if GSAP is unavailable
      setTimeout(() => {
        splash.style.transition = 'opacity 0.75s ease';
        splash.style.opacity = '0';
        setTimeout(() => {
          splash.classList.add('is-faded');
          if (splash.parentNode) splash.parentNode.removeChild(splash);
        }, 750);
      }, 3350);
    }
  }

  // =========================================================================
  // 4. COUNTER ANIMATION FOR STATS & NUMBERS
  // =========================================================================
  function initCounterStats() {
    const counterElements = document.querySelectorAll('.counter-stat');
    if (!counterElements.length) return;

    counterElements.forEach((el) => {
      const targetStr = el.getAttribute('data-target');
      if (!targetStr) return;
      const targetNum = parseFloat(targetStr);
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);

      const obj = { val: 0 };

      if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            gsap.to(obj, {
              val: targetNum,
              duration: 1.8,
              ease: 'power2.out',
              onUpdate: () => {
                el.textContent = decimals > 0 ? obj.val.toFixed(decimals) : Math.round(obj.val).toString();
              }
            });
          }
        });
      } else {
        // Fallback IntersectionObserver
        const observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const start = performance.now();
              const duration = 1800;
              function updateCount(time) {
                const elapsed = time - start;
                const progress = Math.min(elapsed / duration, 1);
                const current = targetNum * (1 - Math.pow(1 - progress, 3));
                el.textContent = decimals > 0 ? current.toFixed(decimals) : Math.round(current).toString();
                if (progress < 1) requestAnimationFrame(updateCount);
              }
              requestAnimationFrame(updateCount);
              observer.unobserve(el);
            }
          });
        }, { threshold: 0.2 });
        observer.observe(el);
      }
    });
  }

  // =========================================================================
  // 5. SCROLL-TRIGGERED REVEALS ([data-reveal])
  // =========================================================================
  function initScrollAnimations() {
    // 1. Initialize Splash Preloader
    initSplashPreloader();

    // 2. Initialize Ambient 3D Glass Stack in Hero
    initHeroGlassStack();

    // 3. Initialize Counters
    initCounterStats();

    // 4. Initialize 5-Step Audit Sequential Animation
    initProtocolSequence();

    // 4. Initialize One-Time Typewriter Animation on Right-Column Descriptions
    initTypewriterDescriptions();

    // 5. Batch reveals for sections
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      const revealElements = document.querySelectorAll('[data-reveal]');
      revealElements.forEach((el) => {
        gsap.fromTo(el, 
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              toggleActions: 'play none none none'
            }
          }
        );
      });
    }
  }

  // =========================================================================
  // 5A. HERO 3D AMBIENT GLASS STACK ANIMATION (EMERGE FROM DEPTH TO FRONT)
  // =========================================================================
  function initHeroGlassStack() {
    const scene = document.getElementById('hero-glass-scene');
    if (!scene) return;

    const plates = scene.querySelectorAll('.glass-plate');
    if (!plates.length) return;

    let hasRevealed = false;

    // Set initial dark depth state for all plates immediately
    // plates are in DOM order: plate-3 (layer 2) to plate-1 (layer 0)
    // platesArr reversed: plate-1 (layer 0, base) -> plate-2 (layer 1, mid) -> plate-3 (layer 2, top)
    const platesArr = Array.from(plates).reverse();
    platesArr.forEach((plate) => {
      const layerIdx = parseFloat(plate.style.getPropertyValue('--layer-idx') || '0');
      const tx = 0;
      const ty = layerIdx * -135;
      const tz = layerIdx * -44;
      plate.style.opacity = '0';
      plate.style.filter = 'blur(14px) brightness(0.15)';
      plate.style.transform = `translate3d(${tx}px, ${ty + 45}px, ${tz - 280}px) scale(0.85)`;
    });

    function revealPlatesFromDarkDepth() {
      if (hasRevealed) return;
      hasRevealed = true;

      // Reveal bottom to top: Plate 1 (base) -> Plate 2 (mid) -> Plate 3 (top) stacking upwards with light overlap
      platesArr.forEach((plate, i) => {
        const layerIdx = parseFloat(plate.style.getPropertyValue('--layer-idx') || '0');
        const tx = 0;
        const ty = layerIdx * -135;
        const tz = layerIdx * -44;
        const baseOpacity = 0.88 - (layerIdx * 0.08);

        setTimeout(() => {
          plate.classList.add('is-plate-visible');
          plate.style.transition = 'opacity 1.05s cubic-bezier(0.16, 1, 0.3, 1), transform 1.05s cubic-bezier(0.16, 1, 0.3, 1), filter 1.05s ease';
          plate.style.opacity = baseOpacity.toString();
          plate.style.filter = 'blur(0px) brightness(1)';
          plate.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) scale(1)`;
        }, i * 240); // 240ms stagger: stacks upwards layer by layer
      });

      setTimeout(() => {
        scene.classList.add('is-assembled');
      }, platesArr.length * 240 + 500);
    }

    // Trigger after splash preloader fades, or on load
    const splash = document.getElementById('splash-preloader');
    if (splash && !splash.classList.contains('is-faded')) {
      const checkSplash = setInterval(() => {
        const sp = document.getElementById('splash-preloader');
        if (!sp || sp.classList.contains('is-faded')) {
          clearInterval(checkSplash);
          setTimeout(revealPlatesFromDarkDepth, 200);
        }
      }, 100);
    } else {
      setTimeout(revealPlatesFromDarkDepth, 350);
    }
  }

  // =========================================================================
  // 5B. PRE-ONBOARDING AUDIT: 5-CARD SEQUENTIAL ANIMATION
  // =========================================================================
  function initProtocolSequence() {
    const track = document.getElementById('protocol-track');
    if (!track) return;

    // Enable sequence animation state
    track.classList.add('is-animated');

    const card2 = track.querySelector('.protocol-card[data-step="2"]');
    const card3 = track.querySelector('.protocol-card[data-step="3"]');
    const card4 = track.querySelector('.protocol-card[data-step="4"]');
    const card5 = track.querySelector('.protocol-card[data-step="5"]');
    const conn1 = track.querySelector('.protocol-connector[data-connector="1"]');
    const conn2 = track.querySelector('.protocol-connector[data-connector="2"]');
    const conn3 = track.querySelector('.protocol-connector[data-connector="3"]');
    const conn4 = track.querySelector('.protocol-connector[data-connector="4"]');

    let hasPlayed = false;

    function runStepSequenceOnce() {
      if (hasPlayed) return;
      hasPlayed = true;

      // Step 1: Connector 1 activates (Card 1 points to Card 2)
      setTimeout(() => {
        if (conn1) conn1.classList.add('is-active');

        // Step 2: Card 2 appears
        setTimeout(() => {
          if (card2) card2.classList.add('is-step-active');

          // Step 3: Connector 2 activates (Card 2 points to Card 3)
          setTimeout(() => {
            if (conn2) conn2.classList.add('is-active');

            // Step 4: Card 3 appears
            setTimeout(() => {
              if (card3) card3.classList.add('is-step-active');

              // Step 5: Connector 3 activates (Card 3 points to Card 4)
              setTimeout(() => {
                if (conn3) conn3.classList.add('is-active');

                // Step 6: Card 4 appears
                setTimeout(() => {
                  if (card4) card4.classList.add('is-step-active');

                  // Step 7: Connector 4 activates (Card 4 points to Card 5)
                  setTimeout(() => {
                    if (conn4) conn4.classList.add('is-active');

                    // Step 8: Card 5 appears and all cards remain permanently visible
                    setTimeout(() => {
                      if (card5) card5.classList.add('is-step-active');
                    }, 150);
                  }, 200);
                }, 150);
              }, 200);
            }, 150);
          }, 200);
        }, 150);
      }, 140);
    }

    // Trigger via GSAP ScrollTrigger (synced with Lenis) or IntersectionObserver fallback
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.create({
        trigger: track,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          const splash = document.getElementById('splash-preloader');
          if (splash && !splash.classList.contains('is-faded')) {
            const checkSplash = setInterval(() => {
              const sp = document.getElementById('splash-preloader');
              if (!sp || sp.classList.contains('is-faded')) {
                clearInterval(checkSplash);
                runStepSequenceOnce();
              }
            }, 100);
          } else {
            runStepSequenceOnce();
          }
        }
      });
    } else if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !hasPlayed) {
            runStepSequenceOnce();
            observer.unobserve(track);
          }
        });
      }, { threshold: 0.15 });
      observer.observe(track);
    } else {
      runStepSequenceOnce();
    }
  }

  // =========================================================================
  // 5C. ONE-TIME TYPEWRITER ANIMATION FOR SECTION RIGHT DESCRIPTIONS
  // =========================================================================
  function initTypewriterDescriptions() {
    const elements = document.querySelectorAll('[data-typewriter]');
    if (!elements.length) return;

    elements.forEach((el) => {
      const fullText = el.textContent.replace(/\s+/g, ' ').trim();
      if (!fullText) return;

      el.textContent = '';
      const charSpans = [];

      for (let i = 0; i < fullText.length; i++) {
        const span = document.createElement('span');
        span.className = 'tw-char';
        span.textContent = fullText[i];
        el.appendChild(span);
        charSpans.push(span);
      }

      let hasTyped = false;

      function playTypewriterOnce() {
        if (hasTyped) return;
        hasTyped = true;

        let idx = 0;
        const speedMs = 18;

        function typeNextChar() {
          if (idx > 0) {
            charSpans[idx - 1].classList.remove('is-cursor');
          }
          if (idx < charSpans.length) {
            charSpans[idx].classList.add('is-typed', 'is-cursor');
            idx++;
            setTimeout(typeNextChar, speedMs);
          } else {
            // Keep blinking caret briefly at the end, then remove so text stays clean
            setTimeout(() => {
              if (charSpans.length) {
                charSpans[charSpans.length - 1].classList.remove('is-cursor');
              }
            }, 900);
          }
        }

        typeNextChar();
      }

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !hasTyped) {
              playTypewriterOnce();
              observer.unobserve(el);
            }
          });
        }, { threshold: 0.35 });
        observer.observe(el);
      } else {
        playTypewriterOnce();
      }
    });
  }

  // =========================================================================
  // 6. AMBIENT CHROMATIC CANVAS
  // =========================================================================
  const canvas = document.getElementById('ambient-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let mouseX = width / 2;
    let mouseY = height / 2;
    let targetX = mouseX;
    let targetY = mouseY;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    window.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    });

    const orbs = [
      { x: width * 0.2, y: height * 0.3, r: 420, color: 'rgba(95, 54, 128, 0.22)', vx: 0.3, vy: 0.2 },
      { x: width * 0.8, y: height * 0.4, r: 460, color: 'rgba(81, 67, 148, 0.18)', vx: -0.2, vy: 0.3 },
      { x: width * 0.5, y: height * 0.8, r: 480, color: 'rgba(255, 180, 4, 0.10)', vx: 0.25, vy: -0.2 }
    ];

    function draw() {
      mouseX += (targetX - mouseX) * 0.04;
      mouseY += (targetY - mouseY) * 0.04;

      ctx.clearRect(0, 0, width, height);

      orbs.forEach((orb) => {
        orb.x += orb.vx;
        orb.y += orb.vy;

        if (orb.x < -100 || orb.x > width + 100) orb.vx *= -1;
        if (orb.y < -100 || orb.y > height + 100) orb.vy *= -1;

        const dx = mouseX - orb.x;
        const dy = mouseY - orb.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 550) {
          orb.x += (dx / dist) * 0.6;
          orb.y += (dy / dist) * 0.6;
        }

        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        grad.addColorStop(0, orb.color);
        grad.addColorStop(1, 'rgba(7, 7, 9, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  // =========================================================================
  // 7. EDITORIAL CURSOR & MAGNETIC BUTTONS
  // =========================================================================
  const cursorWrap = document.getElementById('editorial-cursor');
  const cursorDot = cursorWrap ? cursorWrap.querySelector('.cursor-dot') : null;
  const cursorRing = cursorWrap ? cursorWrap.querySelector('.cursor-ring') : null;
  const cursorTag = document.getElementById('cursor-tag');

  if (cursorWrap && window.matchMedia('(hover: hover)').matches) {
    let mouse = { x: -100, y: -100 };
    let pos = { x: -100, y: -100 };
    let ringPos = { x: -100, y: -100 };

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    function loop() {
      pos.x += (mouse.x - pos.x) * 0.35;
      pos.y += (mouse.y - pos.y) * 0.35;
      ringPos.x += (mouse.x - ringPos.x) * 0.15;
      ringPos.y += (mouse.y - ringPos.y) * 0.15;

      if (cursorDot) cursorDot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (cursorRing) cursorRing.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      if (cursorTag) cursorTag.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;

      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    // Hover triggers
    document.querySelectorAll('a, button, input, select, textarea, [data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        document.body.classList.add('cursor-active');
        const tag = el.getAttribute('data-cursor');
        if (tag && cursorTag) {
          cursorTag.textContent = tag;
          document.body.classList.add('cursor-tag-active');
        }
      });
      el.addEventListener('mouseleave', () => {
        document.body.classList.remove('cursor-active', 'cursor-tag-active');
      });
    });

    // Magnetic physics on buttons
    document.querySelectorAll('.magnetic-target').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate3d(${x * 0.22}px, ${y * 0.22}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  // =========================================================================
  // 8. MOBILE DRAWER NAVIGATION
  // =========================================================================
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('drawer-close');

  function openDrawer() {
    if (mobileDrawer) mobileDrawer.classList.add('open');
  }

  function closeDrawer() {
    if (mobileDrawer) mobileDrawer.classList.remove('open');
  }

  if (mobileToggle) mobileToggle.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);

  document.querySelectorAll('.drawer-item, .drawer-action').forEach((item) => {
    item.addEventListener('click', closeDrawer);
  });

  // =========================================================================
  // 9. CONSULTATION FORM WITH BOT DEFENSE & FORMSUBMIT INTEGRATION
  // =========================================================================
  const form = document.getElementById('strategy-form');
  const successBanner = document.getElementById('form-success');
  const formLoadedAt = Date.now();
  let isSubmitting = false;

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (isSubmitting) return;

      // 1. Bot check: Honeypot trap
      const honey = form.querySelector('input[name="_honey"]');
      if (honey && honey.value.trim() !== '') {
        // Drop automated spam submission silently
        return;
      }

      // 2. Bot check: Time-trap (reject submissions completed in < 1.2 seconds)
      if (Date.now() - formLoadedAt < 1200) {
        return;
      }

      let valid = true;
      const name = document.getElementById('full-name');
      const email = document.getElementById('work-email');
      const url = document.getElementById('brand-name');
      const spend = document.getElementById('ad-spend-select');
      const phone = document.getElementById('phone-number');
      const goal = document.getElementById('growth-goal');

      form.querySelectorAll('.input-wrap').forEach((wrap) => wrap.classList.remove('has-error'));

      // Validate Name (2-100 characters)
      const cleanName = name ? name.value.trim().slice(0, 100) : '';
      if (!cleanName || cleanName.length < 2) {
        if (name) name.closest('.input-wrap').classList.add('has-error');
        valid = false;
      }

      // Validate Work Email (strict RFC regex)
      const cleanEmail = email ? email.value.trim().slice(0, 120) : '';
      const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
      if (!cleanEmail || !emailRegex.test(cleanEmail)) {
        if (email) email.closest('.input-wrap').classList.add('has-error');
        valid = false;
      }

      // Validate URL (safe http/https only, no javascript: or data:)
      let cleanUrl = url ? url.value.trim().slice(0, 250) : '';
      let isValidUrl = false;
      if (cleanUrl) {
        if (!/^https?:\/\//i.test(cleanUrl)) {
          cleanUrl = 'https://' + cleanUrl;
        }
        try {
          const parsed = new URL(cleanUrl);
          isValidUrl = (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.includes('.');
        } catch (_) {
          isValidUrl = false;
        }
      }
      if (!cleanUrl || !isValidUrl) {
        if (url) url.closest('.input-wrap').classList.add('has-error');
        valid = false;
      }

      // Validate Monthly Ad Spend
      const cleanSpend = spend ? spend.value.trim().slice(0, 80) : '';
      if (!cleanSpend) {
        if (spend) spend.closest('.input-wrap').classList.add('has-error');
        valid = false;
      }

      // Validate Phone (optional, but if provided check safe format)
      const cleanPhone = phone ? phone.value.trim().slice(0, 30) : '';
      if (cleanPhone && !/^[+\d\s().-]{7,25}$/.test(cleanPhone)) {
        if (phone) phone.closest('.input-wrap').classList.add('has-error');
        valid = false;
      }

      const cleanGoal = goal ? goal.value.trim().slice(0, 2000) : '';

      if (valid) {
        isSubmitting = true;
        const submitBtn = document.getElementById('submit-btn');
        const originalBtnText = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<span>Confirming Session...</span>';
        }

        const payload = {
          "Full Name": cleanName,
          "Work Email": cleanEmail,
          "Brand Website": cleanUrl,
          "Phone / WhatsApp": cleanPhone || 'Not provided',
          "Monthly Ad Spend": cleanSpend,
          "Primary Challenge / Goal": cleanGoal || 'Not specified',
          _subject: `New Growth Consultation Request - ${cleanName} (${cleanUrl})`,
          _template: 'table',
          _captcha: 'false'
        };

        fetch('https://formsubmit.co/ajax/manas.pawar@arribalabs.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        })
        .then((res) => {
          if (!res.ok) throw new Error('Network error');
          return res.json();
        })
        .then(() => {
          if (submitBtn) submitBtn.style.display = 'none';
          if (successBanner) {
            successBanner.classList.add('active');
            successBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          form.reset();
        })
        .catch(() => {
          // Graceful fallback to standard POST submission
          form.submit();
        })
        .finally(() => {
          isSubmitting = false;
        });
      } else {
        const firstInvalid = form.querySelector('.input-wrap.has-error input, .input-wrap.has-error textarea');
        if (firstInvalid) firstInvalid.focus();
      }
    });

    // Real-time error state removal on input
    form.querySelectorAll('input, textarea').forEach((input) => {
      input.addEventListener('input', () => {
        const wrap = input.closest('.input-wrap');
        if (wrap) wrap.classList.remove('has-error');
      });
    });
  }


  // =========================================================================
  // 10. WHAT WE OFFER: ARRIBA PERFORMANCE ACCORDION TOGGLE
  // =========================================================================
  const perfCard = document.getElementById('card-performance');
  const perfToggle = document.getElementById('performance-toggle');
  if (perfCard && perfToggle) {
    function togglePerformance() {
      const isExpanded = perfCard.classList.toggle('is-expanded');
      perfToggle.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
      const drawer = document.getElementById('performance-strategies');
      if (drawer) drawer.setAttribute('aria-hidden', isExpanded ? 'false' : 'true');
      const label = perfToggle.querySelector('.trigger-label');
      if (label) {
        label.textContent = isExpanded ? 'Collapse Services' : 'View All Services';
      }
      if (typeof ScrollTrigger !== 'undefined') {
        setTimeout(() => ScrollTrigger.refresh(), 300);
      }
    }

    perfToggle.addEventListener('click', togglePerformance);
    perfToggle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        togglePerformance();
      }
    });
  }

  // =========================================================================
  // 10B. CASE LEDGER MOBILE ACCORDION (Click to view full case study)
  // =========================================================================
  const caseCards = document.querySelectorAll('.case-card');
  if (caseCards.length) {
    caseCards.forEach((card) => {
      const header = card.querySelector('.case-card-header');
      if (!header) return;

      function toggleCaseCard() {
        // Only active on mobile screens (width <= 860px)
        if (window.innerWidth > 860) return;

        const isExpanded = card.classList.toggle('is-expanded');
        header.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');

        const label = card.querySelector('.case-expand-label');
        if (label) {
          label.textContent = isExpanded ? 'Close Case' : 'View Case';
        }

        if (typeof ScrollTrigger !== 'undefined') {
          setTimeout(() => ScrollTrigger.refresh(), 350);
        }
      }

      header.addEventListener('click', toggleCaseCard);
      header.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleCaseCard();
        }
      });
    });
  }

  // =========================================================================
  // 11. COOKIE & PRIVACY CONSENT BANNER
  // =========================================================================
  const cookieBanner = document.getElementById('cookie-banner');
  const acceptBtn = document.getElementById('cookie-accept-btn');
  const essentialBtn = document.getElementById('cookie-essential-btn');

  if (cookieBanner) {
    let consent = null;
    try {
      consent = localStorage.getItem('arriba_cookie_consent');
    } catch (_) {}

    if (!consent) {
      setTimeout(() => {
        cookieBanner.classList.add('is-visible');
        cookieBanner.setAttribute('aria-hidden', 'false');
      }, 1500);
    }

    function dismissCookieBanner(choice) {
      try {
        localStorage.setItem('arriba_cookie_consent', choice);
      } catch (_) {}
      cookieBanner.classList.remove('is-visible');
      cookieBanner.setAttribute('aria-hidden', 'true');
    }

    if (acceptBtn) {
      acceptBtn.addEventListener('click', () => dismissCookieBanner('all'));
    }
    if (essentialBtn) {
      essentialBtn.addEventListener('click', () => dismissCookieBanner('essential'));
    }
  }

  // =========================================================================
  // 12. THEME SWITCHER (DARK / LIGHT MODE)
  // =========================================================================
  const themeToggle = document.getElementById('theme-toggle');
  const drawerThemeToggle = document.getElementById('drawer-theme-toggle');

  function getPreferredTheme() {
    return 'light'; // Always light by default, never restore from storage
  }

  function applyTheme(theme) {
    const isLight = theme === 'light';

    if (isLight) {
      document.documentElement.setAttribute('data-theme', 'light');
      if (themeToggle) {
        themeToggle.setAttribute('aria-label', 'Switch to dark mode');
        themeToggle.setAttribute('title', 'Switch to dark mode');
      }
    } else {
      document.documentElement.removeAttribute('data-theme');
      if (themeToggle) {
        themeToggle.setAttribute('aria-label', 'Switch to light mode');
        themeToggle.setAttribute('title', 'Switch to light mode');
      }
    }

    // Splash preloader wordmark always keeps the exact brand gradient;
    // Header, drawer, and footer logos switch to crisp white in dark mode for contrast
    document.querySelectorAll('.arriba-wordmark-img').forEach((wmImg) => {
      wmImg.src = 'images/arriba-wordmark-gradient.png';
    });
    const brandLogos = document.querySelectorAll('.brand-logo-img, .footer-logo, .drawer-header img');
    brandLogos.forEach((img) => {
      img.src = isLight ? 'images/arriba-logo-gradient.png' : 'images/arriba-logo-white.png';
    });

    // Sync client brand logos with full authentic colors in light mode
    document.querySelectorAll('.client-logo-img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      if (src.includes('nykaa-fashion')) {
        img.src = isLight ? 'logos/nykaa-fashion-light.svg' : 'logos/nykaa-fashion.svg';
      } else if (src.includes('pro-nature-organic')) {
        img.src = isLight ? 'logos/pro-nature-organic-light.png' : 'logos/pro-nature-organic.png';
      } else if (src.includes('av-store')) {
        img.src = isLight ? 'logos/av-store-light.png' : 'logos/av-store.png';
      } else if (src.includes('tiber-taber')) {
        img.src = isLight ? 'logos/tiber-taber.svg' : 'logos/tiber-taber.png';
      } else if (src.includes('sr-store')) {
        img.src = isLight ? 'logos/sr-store-color.png' : 'logos/sr-store.png';
      }
    });

    // Sync partner brand logos with authentic brand colors in light mode
    document.querySelectorAll('.partner-grid-img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      if (src.includes('meta')) {
        img.src = isLight ? 'logos/partners/meta-light.svg' : 'logos/partners/meta.svg';
      } else if (src.includes('3bf')) {
        img.src = isLight ? 'logos/partners/3bf-light.svg' : 'logos/partners/3bf.svg';
      } else if (src.includes('krafting-networks')) {
        img.src = isLight ? 'logos/partners/krafting-networks-light.svg' : 'logos/partners/krafting-networks.svg';
      }
    });

    // Sync drawer toggle state if present
    if (drawerThemeToggle) {
      const darkBtn = drawerThemeToggle.querySelector('[data-mode="dark"]');
      const lightBtn = drawerThemeToggle.querySelector('[data-mode="light"]');
      if (darkBtn) darkBtn.classList.toggle('active', !isLight);
      if (lightBtn) lightBtn.classList.toggle('active', isLight);
    }
  }

  // Initial sync with default light state
  applyTheme('light');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isCurrentlyLight = document.documentElement.getAttribute('data-theme') === 'light';
      applyTheme(isCurrentlyLight ? 'dark' : 'light');
    });
  }

  if (drawerThemeToggle) {
    drawerThemeToggle.addEventListener('click', (e) => {
      const modeBtn = e.target.closest('[data-mode]');
      if (modeBtn) {
        const mode = modeBtn.getAttribute('data-mode');
        applyTheme(mode);
      }
    });
  }

  // =========================================================================
  // 10. HERO 3D ROLLING RUPEE COIN ON INCLINED BRUSHED-METAL RAMP (THREE.JS PBR)
  //     Matches the Nickel 3D reference: a photorealistic minted metallic
  //     Rupee (₹) coin emerges out of a hollow dark architectural tunnel at
  //     the upper-right summit and rolls downhill along a long brushed-metal
  //     beam stretching across the hero, casting a real 3D soft shadow.
  // =========================================================================
  function initHeroRupeeRamp() {
    const canvas = document.getElementById('hero-rupee-canvas');
    const stage = document.getElementById('hero-coin-stage');
    if (!canvas || !stage || typeof window.THREE === 'undefined') return;

    const THREE = window.THREE;
    const reduceMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch (_) {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    if ('outputEncoding' in renderer) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }

    const scene = new THREE.Scene();

    // Camera framed to match the Nickel 3D perspective (hollow tunnel visible at upper-right, ramp sweeping to bottom-left)
    const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100);
    camera.position.set(-1.1, 3.1, 15.8);
    camera.lookAt(1.3, 0.15, 0);

    // Procedural Studio Softbox Environment Map for genuine chrome/brushed-metal reflections
    function buildStudioEnvMap() {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x161824);

      const addPanel = (color, w, h, pos, rot) => {
        const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
        mesh.position.set(pos[0], pos[1], pos[2]);
        mesh.rotation.set(rot[0], rot[1], rot[2]);
        envScene.add(mesh);
      };

      // Overhead bright studio softbox strip (creates gleaming ramp & coin rim speculars)
      addPanel(0xffffff, 18, 6, [0, 8, 2], [Math.PI / 2, 0, 0]);
      // Front-left cool silver key panel
      addPanel(0xeef2ff, 12, 8, [-9, 3, 7], [0, Math.PI / 3, 0]);
      // Front-right soft warm champagne fill
      addPanel(0xfff1d6, 10, 8, [10, 4, 6], [0, -Math.PI / 3, 0]);
      // Low horizon dark strip for crisp metallic contrast
      addPanel(0x282b3f, 24, 5, [0, -4, 4], [-Math.PI / 2.4, 0, 0]);

      const rt = pmrem.fromScene(envScene, 0.04);
      pmrem.dispose();
      return rt.texture;
    }

    scene.environment = buildStudioEnvMap();

    // Studio Lighting (Key directional casting soft 3D shadow + Rim + Ambient)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(-2.5, 9.5, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdce8ff, 1.35);
    rimLight.position.set(7.5, 5.5, -5.0);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0xffd274, 0.55, 22);
    warmFill.position.set(0.2, 3.6, 6.8);
    scene.add(warmFill);

    // Procedural Brushed Metal Texture for the Ramp Beam
    function createBrushedMetalTex() {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = '#c8cddb';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 1800; i++) {
        const y = Math.random() * 512;
        const v = 175 + Math.floor(Math.random() * 75);
        g.fillStyle = `rgba(${v},${v},${v + 6},0.22)`;
        g.fillRect(0, y, 512, 1 + Math.random() * 1.4);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6, 1);
      return tex;
    }

    // Procedural Milled / Reeded Edge Bump Texture for the Rupee Coin Rim
    function createMilledEdgeTex() {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 64;
      const g = c.getContext('2d');
      g.fillStyle = '#808080';
      g.fillRect(0, 0, 1024, 64);
      const ridges = 128;
      const step = 1024 / ridges;
      for (let i = 0; i < ridges; i++) {
        g.fillStyle = '#ffffff';
        g.fillRect(i * step, 0, step * 0.48, 64);
        g.fillStyle = '#202020';
        g.fillRect(i * step + step * 0.48, 0, step * 0.52, 64);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    }

    // Procedural High-Res Embossed Rupee Coin Face (Albedo + Bump Map)
    function createRupeeFaceTextures() {
      const S = 1024;
      const cx = S / 2;
      const cy = S / 2;

      // 1. Albedo / Color Map (brushed metallic silver-platinum with subtle champagne sheen)
      const colC = document.createElement('canvas');
      colC.width = S;
      colC.height = S;
      const cg = colC.getContext('2d');

      const bgGrad = cg.createRadialGradient(cx * 0.85, cy * 0.82, 40, cx, cy, S * 0.5);
      bgGrad.addColorStop(0, '#f5f6fa');
      bgGrad.addColorStop(0.55, '#d6dae6');
      bgGrad.addColorStop(0.86, '#aeb5c7');
      bgGrad.addColorStop(1, '#e8ebf4');
      cg.fillStyle = bgGrad;
      cg.fillRect(0, 0, S, S);

      // Fine radial spun-metal sheen
      cg.save();
      cg.translate(cx, cy);
      for (let a = 0; a < 360; a += 2) {
        cg.rotate((2 * Math.PI) / 360);
        cg.fillStyle = a % 4 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(60,65,85,0.04)';
        cg.fillRect(0, -1.5, S * 0.48, 3);
      }
      cg.restore();

      // Subtle concentric bevel ring
      cg.beginPath();
      cg.arc(cx, cy, S * 0.425, 0, Math.PI * 2);
      cg.strokeStyle = 'rgba(70, 74, 98, 0.35)';
      cg.lineWidth = 10;
      cg.stroke();

      cg.beginPath();
      cg.arc(cx, cy, S * 0.39, 0, Math.PI * 2);
      cg.setLineDash([6, 16]);
      cg.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      cg.lineWidth = 6;
      cg.stroke();
      cg.setLineDash([]);

      // Crisp metallic Rupee symbol (₹) in the center
      cg.font = '700 470px "Space Grotesk", "Manrope", sans-serif';
      cg.textAlign = 'center';
      cg.textBaseline = 'middle';
      cg.fillStyle = 'rgba(55, 58, 82, 0.32)';
      cg.fillText('\u20B9', cx + 8, cy + 28);
      cg.fillStyle = '#ffffff';
      cg.fillText('\u20B9', cx, cy + 18);

      // 2. Bump Map (raised outer rim, recessed inner dish, deeply embossed ₹)
      const bmpC = document.createElement('canvas');
      bmpC.width = S;
      bmpC.height = S;
      const bg = bmpC.getContext('2d');

      bg.fillStyle = '#606060';
      bg.fillRect(0, 0, S, S);

      // Raised outer rim
      bg.beginPath();
      bg.arc(cx, cy, S * 0.465, 0, Math.PI * 2);
      bg.strokeStyle = '#ffffff';
      bg.lineWidth = 68;
      bg.stroke();

      // Fine dotted minted ring
      bg.beginPath();
      bg.arc(cx, cy, S * 0.39, 0, Math.PI * 2);
      bg.setLineDash([6, 16]);
      bg.strokeStyle = '#d8d8d8';
      bg.lineWidth = 8;
      bg.stroke();
      bg.setLineDash([]);

      // Raised embossed Indian Rupee symbol (₹)
      bg.font = '700 470px "Space Grotesk", "Manrope", sans-serif';
      bg.textAlign = 'center';
      bg.textBaseline = 'middle';
      bg.fillStyle = '#ffffff';
      bg.fillText('\u20B9', cx, cy + 18);

      const mapTex = new THREE.CanvasTexture(colC);
      if ('encoding' in mapTex) mapTex.encoding = THREE.sRGBEncoding;
      mapTex.anisotropy = 8;

      const bumpTex = new THREE.CanvasTexture(bmpC);
      bumpTex.anisotropy = 8;

      return { mapTex, bumpTex };
    }

    const brushedTex = createBrushedMetalTex();
    const milledTex = createMilledEdgeTex();
    const { mapTex: rupeeMap, bumpTex: rupeeBump } = createRupeeFaceTextures();

    // Tilted World Group: ramp slopes smoothly DOWN from top-right to bottom-left!
    const rampGroup = new THREE.Group();
    rampGroup.rotation.z = 0.34; // +0.34 rad (~19.5 deg): right side HIGH, left side LOW
    rampGroup.rotation.y = -0.22; // sleek 3/4 perspective showing tunnel depth & coin rim
    rampGroup.position.set(1.25, -0.55, 0);
    scene.add(rampGroup);

    // 1. Long Brushed-Metallic Ramp Beam (stretches all the way across hero)
    const rampMat = new THREE.MeshStandardMaterial({
      color: 0xdce1ee,
      metalness: 0.88,
      roughness: 0.28,
      map: brushedTex,
      roughnessMap: brushedTex,
      bumpMap: brushedTex,
      bumpScale: 0.015
    });
    const rampBeam = new THREE.Mesh(new THREE.BoxGeometry(22, 0.44, 2.35), rampMat);
    rampBeam.position.set(-1.4, -0.22, 0);
    rampBeam.receiveShadow = true;
    rampBeam.castShadow = true;
    rampGroup.add(rampBeam);

    // 2. Hollow Dark Architectural Tunnel / Box at the Upper-Right Summit
    //    Built from 4 walls + back cap so the Rupee coin genuinely emerges OUT of the hollow dark tunnel!
    const tunnelOuterMat = new THREE.MeshStandardMaterial({
      color: 0x1e2030,
      metalness: 0.65,
      roughness: 0.36
    });
    const tunnelInnerMat = new THREE.MeshStandardMaterial({
      color: 0x090a10,
      metalness: 0.25,
      roughness: 0.85
    });

    const tunnelGroup = new THREE.Group();
    const tX = 4.2; // tunnel entrance plane X clearly visible at upper-right
    const tLen = 4.6;
    const tH = 2.65;
    const tW = 2.55;
    const wallT = 0.2;

    // Top ceiling of tunnel
    const tRoof = new THREE.Mesh(new THREE.BoxGeometry(tLen, wallT, tW), tunnelOuterMat);
    tRoof.position.set(tX + tLen / 2, tH, 0);
    tRoof.castShadow = true;
    tRoof.receiveShadow = true;
    tunnelGroup.add(tRoof);

    // Back far wall (away from camera, -Z)
    const tBackWall = new THREE.Mesh(new THREE.BoxGeometry(tLen, tH + 0.4, wallT), tunnelInnerMat);
    tBackWall.position.set(tX + tLen / 2, tH / 2 - 0.1, -tW / 2 + wallT / 2);
    tunnelGroup.add(tBackWall);

    // Front wall (facing camera, +Z) - hides the coin while it is inside the tunnel!
    const tFrontWall = new THREE.Mesh(new THREE.BoxGeometry(tLen, tH + 0.44, wallT), tunnelOuterMat);
    tFrontWall.position.set(tX + tLen / 2, tH / 2 - 0.1, tW / 2 - wallT / 2);
    tFrontWall.castShadow = true;
    tFrontWall.receiveShadow = true;
    tunnelGroup.add(tFrontWall);

    // Deep dark back cap inside tunnel (+X end)
    const tEndCap = new THREE.Mesh(new THREE.BoxGeometry(wallT, tH + 0.4, tW), tunnelInnerMat);
    tEndCap.position.set(tX + tLen - wallT / 2, tH / 2 - 0.1, 0);
    tunnelGroup.add(tEndCap);

    // Subtle dark floor extension under tunnel
    const tFloor = new THREE.Mesh(new THREE.BoxGeometry(tLen, 0.44, tW), tunnelInnerMat);
    tFloor.position.set(tX + tLen / 2, -0.22, 0);
    tunnelGroup.add(tFloor);

    rampGroup.add(tunnelGroup);

    // 3. Photorealistic Minted 3D Rupee Coin (₹)
    const COIN_R = 0.94;
    const COIN_T = 0.20;

    const coinEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xe6eaf4,
      metalness: 0.94,
      roughness: 0.22,
      bumpMap: milledTex,
      bumpScale: 0.035
    });

    const coinFaceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: rupeeMap,
      bumpMap: rupeeBump,
      bumpScale: 0.045,
      metalness: 0.9,
      roughness: 0.2
    });

    // CylinderGeometry material groups: [0: side edge, 1: top cap, 2: bottom cap]
    const coinGeo = new THREE.CylinderGeometry(COIN_R, COIN_R, COIN_T, 72, 1);
    // Rotate geometry so circular faces point along +Z / -Z (facing the camera)
    coinGeo.rotateX(Math.PI / 2);

    const coinMesh = new THREE.Mesh(coinGeo, [coinEdgeMat, coinFaceMat, coinFaceMat]);
    coinMesh.castShadow = true;
    coinMesh.receiveShadow = true;
    coinMesh.position.set(3.0, COIN_R + 0.005, 0);
    rampGroup.add(coinMesh);

    // Theme-adaptive metallic tuning (Light Mode vs Dark Mode)
    function syncThemeMaterials() {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      if (isLight) {
        rampMat.color.setHex(0xe5e8f4);
        rampMat.roughness = 0.24;
        tunnelOuterMat.color.setHex(0x2d2b4c);
        tunnelInnerMat.color.setHex(0x121122);
        coinEdgeMat.color.setHex(0xf3d48a);
        coinFaceMat.color.setHex(0xfff4d6);
        keyLight.intensity = 2.35;
        ambientLight.intensity = 0.72;
      } else {
        rampMat.color.setHex(0x8c92a8);
        rampMat.roughness = 0.28;
        tunnelOuterMat.color.setHex(0x191b27);
        tunnelInnerMat.color.setHex(0x06060b);
        coinEdgeMat.color.setHex(0xf0d285);
        coinFaceMat.color.setHex(0xfff0cc);
        keyLight.intensity = 2.25;
        ambientLight.intensity = 0.45;
      }
    }
    syncThemeMaterials();

    // Observe theme attribute flips so 3D lighting updates immediately on Light/Dark toggle
    const themeObserver = new MutationObserver(syncThemeMaterials);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    function resize() {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(320, rect.width || window.innerWidth);
      const h = Math.max(360, rect.height || 640);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Downhill Rolling Loop:
    // Coin emerges cleanly from inside the dark tunnel (+5.6) and rolls smoothly DOWNHILL to (-7.6)
    const START_X = 5.6;
    const END_X = -7.6;
    const CYCLE_MS = 3800;
    let startTs = 0;
    let isVisible = true;
    let rafId = null;

    function renderAt(now) {
      if (!startTs) startTs = now;
      const elapsed = reduceMotion ? CYCLE_MS * 0.36 : (now - startTs) % CYCLE_MS;
      const t = elapsed / CYCLE_MS;
      // Subtle natural gravity-assisted downhill roll curve
      const easedT = t * 0.78 + t * t * 0.22;
      const x = START_X + (END_X - START_X) * easedT;

      coinMesh.position.x = x;
      // Exact no-slip downhill counter-clockwise rotation (rolling LEFT = +rotation.z)
      coinMesh.rotation.z = (START_X - x) / COIN_R;

      renderer.render(scene, camera);
    }

    function tick(now) {
      if (isVisible) {
        renderAt(now);
      }
      if (!reduceMotion && isVisible) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    if ('IntersectionObserver' in window && !reduceMotion) {
      const heroSec = document.getElementById('hero') || stage;
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0].isIntersecting;
          if (isVisible && !rafId) {
            rafId = requestAnimationFrame(tick);
          } else if (!isVisible && rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        },
        { threshold: 0.05 }
      );
      io.observe(heroSec);
    }

    if (reduceMotion) {
      renderAt(0);
    } else {
      rafId = requestAnimationFrame(tick);
    }
  }

  initHeroRupeeRamp();
})();
