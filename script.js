const navLinks = document.querySelectorAll('.nav a');
const siteHeader = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const heroTitle = document.querySelector('.hero-title');
const introMedia = document.querySelector('.collections-intro-media');
const introTitle = document.querySelector('.collections-intro-media h3');
const bestsellerMedia = document.querySelector('.collections-feature-media');
const bestsellerTitle = document.querySelector('.collections-feature-media h3');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const subjectField = document.querySelector('.field-select-custom');
const subjectTrigger = document.querySelector('.subject-trigger');
const subjectInput = document.querySelector('.subject-input');
const subjectOptions = document.querySelectorAll('.subject-option');
const editorialItem = document.querySelector('.nav-editorial');
const editorialToggle = document.querySelector('.nav-editorial-toggle');

const setMenuOpen = (isOpen) => {
  if (!siteHeader || !menuToggle) return;
  siteHeader.classList.toggle('nav-open', isOpen);
  document.body.classList.toggle('menu-open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
};

const closeEditorialMenu = () => {
  if (!editorialItem || !editorialToggle) return;
  editorialItem.classList.remove('is-open');
  editorialToggle.setAttribute('aria-expanded', 'false');
};

if (editorialItem && editorialToggle) {
  editorialToggle.addEventListener('click', () => {
    const isOpen = editorialItem.classList.toggle('is-open');
    editorialToggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', (event) => {
    if (!editorialItem.contains(event.target)) {
      closeEditorialMenu();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeEditorialMenu();
    }
  });
}

if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    const isOpen = siteHeader ? !siteHeader.classList.contains('nav-open') : false;
    setMenuOpen(isOpen);
  });

  document.addEventListener('click', (event) => {
    if (!siteHeader || !siteHeader.classList.contains('nav-open')) return;
    if (siteHeader.contains(event.target)) return;
    setMenuOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setMenuOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 640) {
      setMenuOpen(false);
    }
  });
}

if (subjectField && subjectTrigger && subjectInput && subjectOptions.length) {
  const closeSubjectMenu = () => {
    subjectField.classList.remove('is-open');
    subjectTrigger.setAttribute('aria-expanded', 'false');
  };

  subjectTrigger.addEventListener('click', () => {
    const isOpen = subjectField.classList.toggle('is-open');
    subjectTrigger.setAttribute('aria-expanded', String(isOpen));
  });

  subjectOptions.forEach((option) => {
    const selectOption = () => {
      subjectInput.value = option.dataset.value || option.textContent.trim();
      closeSubjectMenu();
    };

    option.addEventListener('click', selectOption);
    option.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectOption();
      }
    });
  });

  document.addEventListener('click', (event) => {
    if (!subjectField.contains(event.target)) {
      closeSubjectMenu();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeSubjectMenu();
    }
  });
}

navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const targetId = link.getAttribute('href');
    const target = document.querySelector(targetId);

    if (target) {
      const headerOffset = siteHeader ? siteHeader.offsetHeight + 8 : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;

      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });

      setMenuOpen(false);
      closeEditorialMenu();
    }
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll('section').forEach((section) => {
  if (section.classList.contains('inquiry-section')) {
    section.classList.remove('reveal', 'in-view');
    section.style.opacity = '1';
    section.style.transform = 'none';
    return;
  }

  section.classList.add('reveal');
  observer.observe(section);
});

if (heroTitle) {
  const pinHeroTitleBelowNavbar = () => {
    const headerOffset = siteHeader ? siteHeader.offsetHeight + 8 : 86;
    heroTitle.style.top = `${headerOffset}px`;
  };

  pinHeroTitleBelowNavbar();
  window.addEventListener('resize', pinHeroTitleBelowNavbar, { passive: true });
}

if (!prefersReducedMotion && ((bestsellerMedia && bestsellerTitle) || (introMedia && introTitle))) {
  let isTicking = false;

  const getPushedTopPercent = (mediaRect, heroRect, maxPush = 44) => {
    let topPercent = 50;

    if (heroRect) {
      const overlap = heroRect.bottom - mediaRect.top;
      const startPushAt = mediaRect.height * 0.34;
      const pushRange = Math.max(mediaRect.height * 0.45, 1);
      const pushProgress = Math.min(
        Math.max((overlap - startPushAt) / pushRange, 0),
        1
      );
      topPercent = 50 + pushProgress * maxPush;
    }

    return topPercent;
  };

  const updateBestsellerPosition = () => {
    const heroRect = heroTitle ? heroTitle.getBoundingClientRect() : null;

    if (bestsellerMedia && bestsellerTitle) {
      const bestsellerRect = bestsellerMedia.getBoundingClientRect();
      const bestsellerTop = getPushedTopPercent(bestsellerRect, heroRect);
      bestsellerTitle.style.setProperty('--bestseller-top', `${bestsellerTop}%`);
    }

    if (introMedia && introTitle) {
      const introRect = introMedia.getBoundingClientRect();
      const introTop = getPushedTopPercent(introRect, heroRect, 38);
      introTitle.style.setProperty('--intro-top', `${introTop}%`);
    }

    isTicking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!isTicking) {
        window.requestAnimationFrame(updateBestsellerPosition);
        isTicking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', updateBestsellerPosition, { passive: true });
  updateBestsellerPosition();
}

const collectionCards = document.querySelectorAll('.collection-card[data-images]:not(.has-video)');

collectionCards.forEach((card) => {
  const img = card.querySelector('img');
  const images = (card.dataset.images || '')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean)
    .slice(0, 2);

  if (!img || images.length < 2) return;

  img.src = images[0];

  card.addEventListener('mouseenter', () => {
    img.src = images[1];

    if (card.classList.contains('collection-card-02') || card.classList.contains('collection-card-03')) {
      img.style.objectPosition = 'center 22%';
    }
  });

  card.addEventListener('mouseleave', () => {
    img.src = images[0];

    if (card.classList.contains('collection-card-02') || card.classList.contains('collection-card-03')) {
      img.style.objectPosition = 'center center';
    }
  });
});

const videoCards = document.querySelectorAll('.collection-card.has-video');

videoCards.forEach((card) => {
  const video = card.querySelector('video');
  if (!video) return;

  card.addEventListener('mouseenter', () => {
    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          card.classList.add('is-video-visible');
        })
        .catch(() => {
          card.classList.remove('is-video-visible');
        });
    } else {
      card.classList.add('is-video-visible');
    }
  });

  card.addEventListener('mouseleave', () => {
    card.classList.remove('is-video-visible');
    video.pause();
    video.currentTime = 0;
  });
});
