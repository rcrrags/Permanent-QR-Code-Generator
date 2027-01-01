const typeSelect = document.getElementById('typeSelect');
    const contentInput = document.getElementById('contentInput');
    const qrCanvas = document.getElementById('qrCanvas');
const topNav = document.getElementById('topNav');
const navMenu = document.getElementById('navMenu');
const menuToggle = document.getElementById('menuToggle');
const scrollProgress = document.getElementById('scrollProgress');
const backToTop = document.getElementById('backToTop');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('.theme-icon');
const themeLabel = themeToggle.querySelector('.theme-label');
const navIndicator = document.getElementById('navIndicator');
const heroMedia = document.getElementById('heroMedia');
const heroMediaTrack = document.getElementById('heroMediaTrack');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const placeholders = {
      url: 'https://yourwebsite.com',
      text: 'Enter your text',
      phone: '+1 555 123 4567',
      email: 'hello@example.com',
      wifi: 'WIFI:T:WPA;S:NetworkName;P:Password;;',
      whatsapp: 'https://wa.me/15551234567'
    };

    function updateThemeToggle(theme) {
      const isDark = theme === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      themeIcon.textContent = isDark ? '☀' : '☾';
      themeLabel.textContent = isDark ? 'Light mode' : 'Dark mode';
    }

    updateThemeToggle(document.documentElement.dataset.theme);
    themeToggle.addEventListener('click', () => {
      const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = nextTheme;
      updateThemeToggle(nextTheme);

      try {
        localStorage.setItem('permanent-qr-theme', nextTheme);
      } catch (error) {
        console.warn('Could not save the theme preference.', error);
      }
    });

    typeSelect.addEventListener('change', () => {
      contentInput.value = placeholders[typeSelect.value];
      generateQR(false);
    });

    function encodeContent() {
      const type = typeSelect.value;
      const value = contentInput.value.trim();
      if (type === 'phone') return 'tel:' + value;
      if (type === 'email') return 'mailto:' + value;
      if (type === 'whatsapp' && !value.startsWith('http')) return 'https://wa.me/' + value.replace(/\D/g, '');
      return value;
    }

    function generateQR(showDownloads = true) {
      const size = Number(document.getElementById('sizeSelect').value);
      const level = document.getElementById('levelSelect').value;
      const foreground = document.getElementById('qrColor').value;
      const background = document.getElementById('bgColor').value;
      qrCanvas.width = size;
      qrCanvas.height = size;
      qrCanvas.style.width = size > 240 ? '240px' : size + 'px';
      qrCanvas.style.height = size > 240 ? '240px' : size + 'px';
      const qr = new QRious({
        element: qrCanvas,
        value: encodeContent() || placeholders[typeSelect.value],
        size,
        level,
        foreground,
        background
      });
      if (showDownloads) document.getElementById('downloadRow').classList.add('visible');
    }

    document.getElementById('generateBtn').addEventListener('click', () => generateQR(true));
    contentInput.addEventListener('input', () => generateQR(false));
    ['sizeSelect', 'levelSelect', 'qrColor', 'bgColor'].forEach(id => {
      document.getElementById(id).addEventListener('input', () => generateQR(false));
      document.getElementById(id).addEventListener('change', () => generateQR(false));
    });
    document.getElementById('downloadPng').addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = 'permanent-qr.png';
      link.href = qrCanvas.toDataURL('image/png');
      link.click();
    });
    document.getElementById('downloadSvg').addEventListener('click', () => {
      const size = Number(document.getElementById('sizeSelect').value);
      const data = encodeContent() || placeholders[typeSelect.value];
      const temp = document.createElement('canvas');
      new QRious({ element: temp, value: data, size, level: document.getElementById('levelSelect').value,
        foreground: document.getElementById('qrColor').value,
        background: document.getElementById('bgColor').value });
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '"><image href="' + temp.toDataURL('image/png') + '" width="' + size + '" height="' + size + '"/></svg>';
      const blob = new Blob([svg], {type: 'image/svg+xml'});
      const link = document.createElement('a');
      link.download = 'permanent-qr.svg';
      link.href = URL.createObjectURL(blob);
      link.click();
      URL.revokeObjectURL(link.href);
    });

    function closeMenu() {
      topNav.classList.remove('menu-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation menu');
    }

    menuToggle.addEventListener('click', () => {
      const isOpen = topNav.classList.toggle('menu-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    });

    navMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', event => {
      if (!topNav.contains(event.target)) closeMenu();
    });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });

    let scrollFrame = 0;
    let activeNavLink = null;
    function positionNavIndicator() {
      if (!activeNavLink || window.matchMedia('(max-width: 1050px)').matches) return;
      const linkRect = activeNavLink.getBoundingClientRect();
      const menuRect = navMenu.getBoundingClientRect();
      navIndicator.style.width = linkRect.width + 'px';
      navIndicator.style.height = linkRect.height + 'px';
      navIndicator.style.transform = 'translate(' + (linkRect.left - menuRect.left) + 'px, ' + (linkRect.top - menuRect.top) + 'px)';
      navIndicator.classList.add('visible');
    }

    function setActiveNavLink(link) {
      if (activeNavLink === link) return;
      if (activeNavLink) activeNavLink.classList.remove('active');
      activeNavLink = link;
      if (activeNavLink) {
        activeNavLink.classList.add('active');
        positionNavIndicator();
      } else {
        navIndicator.classList.remove('visible');
      }
    }

    function updateHeroMedia() {
      if (reduceMotion.matches) return;

      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.innerHeight;
      const trackTop = heroMediaTrack.getBoundingClientRect().top + window.scrollY;
      const expandStart = trackTop - viewportHeight * 0.18;
      const expandEnd = trackTop + viewportHeight * 0.55;
      const progress = Math.max(0, Math.min(1, (window.scrollY - expandStart) / (expandEnd - expandStart)));
      const isMobile = viewportWidth <= 800;
      const initialWidth = Math.min(1200, viewportWidth - (isMobile ? 32 : 48));
      const initialHeight = isMobile
        ? Math.max(290, Math.min(440, viewportWidth * 0.65))
        : Math.max(290, Math.min(500, viewportWidth * 0.4));
      const width = initialWidth + (viewportWidth - initialWidth) * progress;
      const height = initialHeight + (viewportHeight - initialHeight) * progress;
      const radius = (isMobile ? 20 : 30) * (1 - progress);

      heroMedia.style.width = width.toFixed(1) + 'px';
      heroMedia.style.height = height.toFixed(1) + 'px';
      heroMedia.style.borderRadius = radius.toFixed(1) + 'px';
      heroMedia.classList.toggle('is-expanded', progress > 0.98);
    }

    function updateScrollState() {
      scrollFrame = 0;
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
      scrollProgress.style.transform = 'scaleX(' + progress + ')';
      topNav.classList.toggle('is-scrolled', window.scrollY > 12);
      backToTop.classList.toggle('visible', window.scrollY > 500);
      updateHeroMedia();
    }

    window.addEventListener('scroll', () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollState);
    }, { passive: true });
    window.addEventListener('resize', () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollState);
      positionNavIndicator();
    });
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) {
        heroMedia.style.removeProperty('width');
        heroMedia.style.removeProperty('height');
        heroMedia.style.removeProperty('border-radius');
        heroMedia.classList.remove('is-expanded');
      }
      updateScrollState();
    });

    if (!reduceMotion.matches && 'IntersectionObserver' in window) {
      const revealItems = document.querySelectorAll(
        '.generator-copy, .generator-card, .preview-card, .encode-card, .comparison-grid > div, .static-grid > div, .steps-grid > article, .faq-item, .cta-section > *'
      );
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

      revealItems.forEach((item, index) => {
        item.classList.add('reveal');
        item.style.setProperty('--reveal-delay', (index % 3) * 70 + 'ms');
        revealObserver.observe(item);
      });
    }

    if ('IntersectionObserver' in window) {
      const sectionLinks = new Map(
        Array.from(navMenu.querySelectorAll('a[href^="#"]:not(.nav-cta)'))
          .map(link => [link.hash.slice(1), link])
      );
      const sectionObserver = new IntersectionObserver(entries => {
        const activeEntry = entries.find(entry => entry.isIntersecting && sectionLinks.has(entry.target.id));
        if (activeEntry) {
          setActiveNavLink(sectionLinks.get(activeEntry.target.id));
          return;
        }

        const activeSectionExited = entries.some(entry =>
          !entry.isIntersecting && activeNavLink && activeNavLink.hash.slice(1) === entry.target.id
        );
        if (activeSectionExited) setActiveNavLink(null);
      }, { rootMargin: '-25% 0px -65% 0px' });

      sectionLinks.forEach((link, id) => {
        const section = document.getElementById(id);
        if (section) sectionObserver.observe(section);
      });
    }

    updateScrollState();
    generateQR(false);
