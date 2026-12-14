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
  // 10. HERO 3D ROLLING RUPEE COIN ON INCLINED ARCHITECTURAL RAMP
  //     Inspired by the Nickel 3D coin-on-ramp motion: a minted 3D Rupee (₹)
  //     coin rolls smoothly uphill along a brushed metallic ramp into a
  //     recessed architectural vault at the summit.
  // =========================================================================
  function initHeroRupeeRamp() {
    const canvas = document.getElementById('hero-rupee-canvas');
    const stage = document.getElementById('hero-coin-stage');
    if (!canvas || !stage) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = 520;
    let H = 420;
    let dpr = 1;
    let isVisible = true;
    let rafId = null;
    let startTime = 0;

    function resize() {
      const rect = stage.getBoundingClientRect();
      W = Math.max(280, rect.width || 520);
      H = Math.max(220, rect.height || 420);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    function drawFrame(now) {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      ctx.clearRect(0, 0, W, H);

      // Inclined ramp geometry (rises from bottom-left to top-right summit vault)
      const ax = W * 0.05;
      const ay = H * 0.89;
      const bx = W * 0.76;
      const by = H * 0.42;

      const dx = bx - ax;
      const dy = by - ay;
      const rampLen = Math.hypot(dx, dy);
      const ux = dx / rampLen; // unit vector uphill along ramp
      const uy = dy / rampLen;
      // Unit normal pointing perpendicular-upward from ramp surface
      const nx = uy;
      const ny = -ux;

      // Oblique 3D depth vector (receding into background top-left)
      const depX = -W * 0.135;
      const depY = -H * 0.088;
      const slabH = Math.max(18, H * 0.068);

      // 4 corners of top ramp deck
      const fA = { x: ax, y: ay };
      const fB = { x: bx, y: by };
      const bB = { x: bx + depX, y: by + depY };
      const bA = { x: ax + depX, y: ay + depY };

      // 1. Soft Ambient Ground Shadow underneath the ramp
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(fA.x - 10, fA.y + slabH + 14);
      ctx.lineTo(fB.x + 28, fB.y + slabH + 22);
      ctx.lineTo(fB.x + 48, fB.y + slabH + 44);
      ctx.lineTo(fA.x + 12, fA.y + slabH + 34);
      ctx.closePath();
      const shadowGrad = ctx.createLinearGradient(fA.x, fA.y + slabH, fB.x, fB.y + slabH);
      if (isLight) {
        shadowGrad.addColorStop(0, 'rgba(62, 63, 110, 0.04)');
        shadowGrad.addColorStop(0.55, 'rgba(62, 63, 110, 0.14)');
        shadowGrad.addColorStop(1, 'rgba(62, 63, 110, 0.20)');
      } else {
        shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.08)');
        shadowGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.48)');
        shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
      }
      ctx.filter = 'blur(14px)';
      ctx.fillStyle = shadowGrad;
      ctx.fill();
      ctx.restore();

      // 2. Architectural Summit Vault / Portal Box (Back Interior + Left/Top Walls)
      const vW = W * 0.18;
      const vH = H * 0.28;
      const vBaseX = fB.x - 6;
      const vBaseY = fB.y + slabH;
      // Vault mouth plane aligns with (fB -> bB) rising vertically by vH
      const vFrontBot = { x: fB.x, y: fB.y + 2 };
      const vBackBot = { x: bB.x, y: bB.y + 2 };
      const vFrontTop = { x: fB.x, y: fB.y - vH };
      const vBackTop = { x: bB.x, y: bB.y - vH };
      const vRightFrontTop = { x: fB.x + vW, y: fB.y - vH - vW * 0.22 };
      const vRightBackTop = { x: bB.x + vW, y: bB.y - vH - vW * 0.22 };
      const vRightFrontBot = { x: fB.x + vW, y: vBaseY - vW * 0.22 };

      // Vault inner dark chamber (drawn BEFORE coin so coin rolls into it)
      const cycleMs = 4200;
      const elapsed = reduceMotion ? cycleMs * 0.44 : (now - startTime) % cycleMs;
      const tRaw = elapsed / cycleMs;
      // Smooth steady uphill roll from -0.08 (just entering bottom-left) to 1.06 (inside vault)
      const progress = -0.06 + tRaw * 1.12;
      const vaultGlowBoost = Math.max(0, 1 - Math.abs(progress - 0.94) / 0.22);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(vFrontBot.x, vFrontBot.y);
      ctx.lineTo(vBackBot.x, vBackBot.y);
      ctx.lineTo(vBackTop.x, vBackTop.y);
      ctx.lineTo(vFrontTop.x, vFrontTop.y);
      ctx.closePath();
      const cavGrad = ctx.createLinearGradient(vBackBot.x, vBackBot.y, vFrontTop.x, vFrontTop.y);
      if (isLight) {
        cavGrad.addColorStop(0, '#161624');
        cavGrad.addColorStop(0.65, '#24233a');
        cavGrad.addColorStop(1, '#323052');
      } else {
        cavGrad.addColorStop(0, '#040407');
        cavGrad.addColorStop(0.7, '#0d0d16');
        cavGrad.addColorStop(1, '#191929');
      }
      ctx.fillStyle = cavGrad;
      ctx.fill();

      // Subtle warm golden inner vault pulse as coin enters
      if (vaultGlowBoost > 0.01) {
        const pulse = ctx.createRadialGradient(
          (vFrontBot.x + vBackBot.x) * 0.5,
          (vFrontBot.y + vBackBot.y) * 0.5 - 24,
          4,
          (vFrontBot.x + vBackBot.x) * 0.5,
          (vFrontBot.y + vBackBot.y) * 0.5 - 24,
          vH * 0.65
        );
        pulse.addColorStop(0, `rgba(255, 180, 4, ${(0.34 * vaultGlowBoost).toFixed(3)})`);
        pulse.addColorStop(1, 'rgba(255, 180, 4, 0)');
        ctx.fillStyle = pulse;
        ctx.fill();
      }
      ctx.restore();

      // Vault top roof slab
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(vFrontTop.x, vFrontTop.y);
      ctx.lineTo(vBackTop.x, vBackTop.y);
      ctx.lineTo(vRightBackTop.x, vRightBackTop.y);
      ctx.lineTo(vRightFrontTop.x, vRightFrontTop.y);
      ctx.closePath();
      const roofGrad = ctx.createLinearGradient(vBackTop.x, vBackTop.y, vRightFrontTop.x, vRightFrontTop.y);
      if (isLight) {
        roofGrad.addColorStop(0, '#eef0fa');
        roofGrad.addColorStop(0.5, '#d5d9ee');
        roofGrad.addColorStop(1, '#b5bcdb');
      } else {
        roofGrad.addColorStop(0, '#2e2f44');
        roofGrad.addColorStop(0.55, '#1e1f2e');
        roofGrad.addColorStop(1, '#12131d');
      }
      ctx.fillStyle = roofGrad;
      ctx.fill();
      ctx.strokeStyle = isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // 3. Inclined Brushed Metallic Ramp (Top Deck + Front Vertical Slab)
      ctx.save();
      // Top deck polygon
      ctx.beginPath();
      ctx.moveTo(fA.x, fA.y);
      ctx.lineTo(fB.x, fB.y);
      ctx.lineTo(bB.x, bB.y);
      ctx.lineTo(bA.x, bA.y);
      ctx.closePath();

      const deckGrad = ctx.createLinearGradient(fA.x, fA.y, fB.x, fB.y);
      if (isLight) {
        deckGrad.addColorStop(0, '#dcdfef');
        deckGrad.addColorStop(0.28, '#f5f6fc');
        deckGrad.addColorStop(0.55, '#ffffff');
        deckGrad.addColorStop(0.82, '#d8dcf0');
        deckGrad.addColorStop(1, '#b9c0df');
      } else {
        deckGrad.addColorStop(0, '#181822');
        deckGrad.addColorStop(0.32, '#2d2e42');
        deckGrad.addColorStop(0.58, '#3f415c');
        deckGrad.addColorStop(0.84, '#242536');
        deckGrad.addColorStop(1, '#14141e');
      }
      ctx.fillStyle = deckGrad;
      ctx.fill();

      // Subtle brushed metallic grain lines running along ramp length
      ctx.clip();
      ctx.strokeStyle = isLight ? 'rgba(82, 84, 142, 0.06)' : 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      for (let g = 1; g <= 10; g++) {
        const frac = g / 11;
        ctx.beginPath();
        ctx.moveTo(fA.x + depX * frac, fA.y + depY * frac);
        ctx.lineTo(fB.x + depX * frac, fB.y + depY * frac);
        ctx.stroke();
      }
      ctx.restore();

      // Front vertical slab face of ramp
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(fA.x, fA.y);
      ctx.lineTo(fB.x, fB.y);
      ctx.lineTo(fB.x, fB.y + slabH);
      ctx.lineTo(fA.x, fA.y + slabH);
      ctx.closePath();
      const frontGrad = ctx.createLinearGradient(fA.x, fA.y, fB.x, fB.y);
      if (isLight) {
        frontGrad.addColorStop(0, '#787aa8');
        frontGrad.addColorStop(0.5, '#52548e');
        frontGrad.addColorStop(1, '#363763');
      } else {
        frontGrad.addColorStop(0, '#161622');
        frontGrad.addColorStop(0.5, '#11111a');
        frontGrad.addColorStop(1, '#09090e');
      }
      ctx.fillStyle = frontGrad;
      ctx.fill();

      // Crisp specular chamfer highlight along the front-top ramp ridge
      ctx.beginPath();
      ctx.moveTo(fA.x, fA.y);
      ctx.lineTo(fB.x, fB.y);
      ctx.strokeStyle = isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // 4. Rolling 3D Embossed Metallic Rupee Coin (₹)
      //    Clipped to the left of the vault entrance plane so it physically rolls INSIDE the vault!
      const coinR = Math.max(30, Math.min(48, W * 0.092));
      const coinAlpha =
        progress < 0.04
          ? Math.max(0, (progress + 0.06) / 0.1)
          : progress > 0.96
          ? Math.max(0, (1.06 - progress) / 0.1)
          : 1;

      if (coinAlpha > 0.01) {
        // Centerline of the ramp deck (halfway along depth vector)
        const trackX = ax + depX * 0.5 + dx * progress;
        const trackY = ay + depY * 0.5 + dy * progress;

        // Coin center sits perpendicular-upward from the ramp contact point by coinR
        const cx = trackX + nx * coinR;
        const cy = trackY + ny * coinR;

        // Exact no-slip rolling angle (clockwise as coin rolls uphill)
        const distTraveled = progress * rampLen;
        const rollAngle = distTraveled / coinR;

        ctx.save();
        ctx.globalAlpha = coinAlpha;

        // Clip strictly to the region in front of the vault's front wall (x <= fB.x + 2)
        // so the coin disappears smoothly inside the vault slot!
        ctx.beginPath();
        ctx.rect(0, 0, fB.x + 1, H);
        ctx.clip();

        // 4A. Contact shadow cast directly on the ramp deck under the coin
        ctx.save();
        ctx.translate(trackX, trackY);
        ctx.rotate(Math.atan2(dy, dx));
        // Soft stretched shadow
        const shGrad = ctx.createRadialGradient(4, 2, 2, 4, 2, coinR * 1.15);
        shGrad.addColorStop(0, isLight ? 'rgba(30, 28, 60, 0.36)' : 'rgba(0, 0, 0, 0.72)');
        shGrad.addColorStop(0.55, isLight ? 'rgba(30, 28, 60, 0.14)' : 'rgba(0, 0, 0, 0.32)');
        shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shGrad;
        ctx.beginPath();
        ctx.ellipse(4, 2, coinR * 1.12, coinR * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 4B. 3D Extruded Cylindrical Metallic Coin Edge (Milled Rim)
        const thickX = -9.5;
        const thickY = -5.5;
        const slices = 14;
        const rx = coinR * 0.86; // slight 3D perspective foreshortening
        const ry = coinR;

        for (let s = slices; s >= 1; s--) {
          const f = s / slices;
          const sx = cx + thickX * f;
          const sy = cy + thickY * f;

          ctx.beginPath();
          ctx.ellipse(sx, sy, rx, ry, -0.14, 0, Math.PI * 2);
          const edgeGrad = ctx.createLinearGradient(sx - rx, sy - ry, sx + rx, sy + ry);
          edgeGrad.addColorStop(0, '#9c6b00');
          edgeGrad.addColorStop(0.28, '#ffd466');
          edgeGrad.addColorStop(0.52, '#b87d00');
          edgeGrad.addColorStop(0.76, '#ffe6a8');
          edgeGrad.addColorStop(1, '#6e4900');
          ctx.fillStyle = edgeGrad;
          ctx.fill();
        }

        // Subtle rotating reeding/milling glints on the back rim
        ctx.save();
        const notchCount = 24;
        for (let n = 0; n < notchCount; n++) {
          const a = rollAngle + (n / notchCount) * Math.PI * 2;
          const px = Math.cos(a) * rx;
          const py = Math.sin(a) * ry;
          // Only draw notches on the visible top-left extruded side
          if (px * thickX + py * thickY > 0) {
            const rot = -0.14;
            const rpx = px * Math.cos(rot) - py * Math.sin(rot);
            const rpy = px * Math.sin(rot) + py * Math.cos(rot);
            ctx.beginPath();
            ctx.moveTo(cx + rpx, cy + rpy);
            ctx.lineTo(cx + rpx + thickX * 0.92, cy + rpy + thickY * 0.92);
            ctx.strokeStyle = n % 2 === 0 ? 'rgba(255, 241, 209, 0.35)' : 'rgba(90, 56, 0, 0.32)';
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
        }
        ctx.restore();

        // 4C. Front Minted Coin Face (Metallic Gold/Amber Spectrum)
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.14);
        ctx.scale(0.86, 1);

        // Outer metallic coin disc
        const faceGrad = ctx.createLinearGradient(-coinR, -coinR, coinR, coinR);
        faceGrad.addColorStop(0, '#fff1d1');
        faceGrad.addColorStop(0.22, '#fdc244');
        faceGrad.addColorStop(0.50, '#ffb404');
        faceGrad.addColorStop(0.78, '#d48d00');
        faceGrad.addColorStop(1, '#ffe1a1');

        ctx.beginPath();
        ctx.arc(0, 0, coinR, 0, Math.PI * 2);
        ctx.fillStyle = faceGrad;
        ctx.fill();

        // Crisp outer rim highlight
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = 'rgba(255, 248, 228, 0.85)';
        ctx.stroke();

        // Recessed inner minted dish
        const innerR = coinR * 0.82;
        const dishGrad = ctx.createRadialGradient(-coinR * 0.25, -coinR * 0.25, 2, 0, 0, innerR);
        dishGrad.addColorStop(0, '#ffe1a1');
        dishGrad.addColorStop(0.45, '#ffb404');
        dishGrad.addColorStop(0.92, '#c88400');
        dishGrad.addColorStop(1, '#9c6400');

        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, Math.PI * 2);
        ctx.fillStyle = dishGrad;
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = 'rgba(122, 74, 0, 0.42)';
        ctx.stroke();

        // Rotating minted decorative ticks + central Indian Rupee Symbol (₹)
        ctx.save();
        ctx.rotate(rollAngle);

        // Fine minted inner dotted ring
        ctx.beginPath();
        ctx.setLineDash([1.6, 5.4]);
        ctx.arc(0, 0, coinR * 0.72, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 245, 218, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.setLineDash([]);

        // Embossed Rupee Symbol (₹) in the center (engraved shadow + metallic highlight)
        const fontSize = Math.round(coinR * 1.02);
        ctx.font = `700 ${fontSize}px 'Space Grotesk', 'Manrope', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Underside engraved shadow
        ctx.fillStyle = 'rgba(105, 62, 0, 0.55)';
        ctx.fillText('\u20B9', 1.4, 2.2);

        // Bright minted highlight
        ctx.fillStyle = '#fff7e0';
        ctx.fillText('\u20B9', -0.8, -0.6);

        // Core metallic gold face
        ctx.fillStyle = '#ffe1a1';
        ctx.fillText('\u20B9', 0, 0.5);
        ctx.restore();

        // Dynamic diagonal specular light glint sweeping across the rolling coin
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, coinR, 0, Math.PI * 2);
        ctx.clip();
        const glintPos = ((progress * 2.2) % 1.4 - 0.7) * coinR * 2.2;
        const glintGrad = ctx.createLinearGradient(glintPos - 18, -coinR, glintPos + 18, coinR);
        glintGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        glintGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.34)');
        glintGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glintGrad;
        ctx.fillRect(-coinR, -coinR, coinR * 2, coinR * 2);
        ctx.restore();

        ctx.restore(); // end front face transform
        ctx.restore(); // end coin clip + alpha
      }

      // 5. Vault Front Right Pillar Wall (drawn OVER the coin so the coin cleanly passes behind it!)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(vFrontTop.x, vFrontTop.y);
      ctx.lineTo(vRightFrontTop.x, vRightFrontTop.y);
      ctx.lineTo(vRightFrontBot.x, vRightFrontBot.y);
      ctx.lineTo(fB.x, vBaseY);
      ctx.closePath();
      const wallGrad = ctx.createLinearGradient(vFrontTop.x, vFrontTop.y, vRightFrontBot.x, vRightFrontBot.y);
      if (isLight) {
        wallGrad.addColorStop(0, '#5f3680');
        wallGrad.addColorStop(0.52, '#514394');
        wallGrad.addColorStop(1, '#3b4f94');
      } else {
        wallGrad.addColorStop(0, '#222335');
        wallGrad.addColorStop(0.55, '#151624');
        wallGrad.addColorStop(1, '#0b0b13');
      }
      ctx.fillStyle = wallGrad;
      ctx.fill();

      // Crisp specular entrance edge line
      ctx.beginPath();
      ctx.moveTo(vFrontTop.x, vFrontTop.y);
      ctx.lineTo(fB.x, vBaseY);
      ctx.strokeStyle = isLight ? 'rgba(255, 255, 255, 0.72)' : 'rgba(255, 180, 4, 0.38)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    function loop(now) {
      if (!startTime) startTime = now;
      if (isVisible) {
        drawFrame(now);
      }
      if (!reduceMotion && isVisible) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    }

    if ('IntersectionObserver' in window && !reduceMotion) {
      const heroSec = document.getElementById('hero') || stage;
      const io = new IntersectionObserver(
        (entries) => {
          const wasVisible = isVisible;
          isVisible = entries[0].isIntersecting;
          if (isVisible && !rafId) {
            rafId = requestAnimationFrame(loop);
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
      drawFrame(0);
    } else {
      rafId = requestAnimationFrame(loop);
    }
  }

  initHeroRupeeRamp();
})();