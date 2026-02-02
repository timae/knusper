/**
 * Eigebroetlerei - Main JavaScript
 * Vanilla JS, no dependencies
 */

(function() {
  'use strict';

  // ============================================
  // State
  // ============================================
  let breadsData = [];
  let currentFilter = 'all';
  let focusTrap = null;

  // ============================================
  // DOM Elements
  // ============================================
  const header = document.getElementById('header');
  const mobileNav = document.getElementById('mobile-nav');
  const navToggle = document.querySelector('.nav-toggle');
  const breadGrid = document.getElementById('bread-grid');
  const filterBtns = document.querySelectorAll('.filter__btn');
  const modal = document.getElementById('bread-modal');
  const currentYearEl = document.getElementById('current-year');

  // ============================================
  // Initialize
  // ============================================
  async function init() {
    // Set current year in footer
    if (currentYearEl) {
      currentYearEl.textContent = new Date().getFullYear();
    }

    // Load breads data
    await loadBreads();

    // Setup event listeners
    setupScrollHeader();
    setupMobileNav();
    setupFilters();
    setupModal();
    setupRevealAnimations();
  }

  // ============================================
  // Load Breads Data
  // ============================================
  async function loadBreads() {
    try {
      const response = await fetch('data/breads.json');
      if (!response.ok) throw new Error('Failed to load breads');
      breadsData = await response.json();
      renderBreads(breadsData);
    } catch (error) {
      console.error('Error loading breads:', error);
      breadGrid.innerHTML = `
        <p style="grid-column: 1/-1; text-align: center; color: var(--color-text-muted);">
          Brote konnten nicht geladen werden. Bitte versuchen Sie es später erneut.
        </p>
      `;
    }
  }

  // ============================================
  // Render Breads
  // ============================================
  function renderBreads(breads) {
    if (!breadGrid) return;

    const html = breads.map(bread => createBreadCard(bread)).join('');
    breadGrid.innerHTML = html;

    // Add click listeners to cards
    breadGrid.querySelectorAll('.bread-card').forEach(card => {
      card.addEventListener('click', () => openModal(card.dataset.id));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(card.dataset.id);
        }
      });
    });

    // Trigger reveal for new cards
    requestAnimationFrame(() => {
      breadGrid.querySelectorAll('.bread-card').forEach((card, i) => {
        setTimeout(() => {
          card.classList.add('reveal--visible');
        }, i * 100);
      });
    });
  }

  function createBreadCard(bread) {
    const sourdoughBadge = bread.sourdough
      ? `<span class="badge badge--sourdough">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10"/>
            <path d="M8 12l3 3 5-6"/>
          </svg>
          Sauerteig
        </span>`
      : '';

    return `
      <article class="bread-card reveal" data-id="${bread.id}" tabindex="0" role="button" aria-label="${bread.name} - Details anzeigen">
        <div class="bread-card__image">
          <img
            src="${bread.image}"
            alt="${bread.name}"
            loading="lazy"
            decoding="async"
            onerror="this.parentElement.innerHTML = createFallbackImage()"
          >
          <div class="bread-card__badges">
            ${sourdoughBadge}
          </div>
        </div>
        <div class="bread-card__body">
          <h3 class="bread-card__title">${bread.name}</h3>
          <p class="bread-card__desc">${bread.shortDescription}</p>
          <div class="bread-card__meta">
            <span class="bread-card__meta-item">${bread.weightGrams}g</span>
            <span class="bread-card__meta-item">${bread.fermentationHours}h Teigführung</span>
            <span class="bread-card__meta-item">${bread.availability}</span>
          </div>
        </div>
      </article>
    `;
  }

  // Global fallback function for image errors
  window.createFallbackImage = function() {
    return `
      <div class="bread-card__fallback">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
          <ellipse cx="12" cy="14" rx="9" ry="7"/>
          <path d="M5 14c0-3.5 3-6 7-6s7 2.5 7 6"/>
        </svg>
      </div>
    `;
  };

  // ============================================
  // Filters
  // ============================================
  function setupFilters() {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active state
        filterBtns.forEach(b => b.classList.remove('filter__btn--active'));
        btn.classList.add('filter__btn--active');

        // Filter breads
        currentFilter = btn.dataset.filter;
        const filtered = filterBreads(breadsData, currentFilter);
        renderBreads(filtered);
      });
    });
  }

  function filterBreads(breads, filter) {
    switch (filter) {
      case 'sourdough':
        return breads.filter(b => b.sourdough);
      case 'daily':
        return breads.filter(b => b.availability.toLowerCase() === 'täglich');
      case 'mild':
        return breads.filter(b => b.crust === 'mild');
      default:
        return breads;
    }
  }

  // ============================================
  // Modal
  // ============================================
  function setupModal() {
    // Close on backdrop click
    modal.querySelectorAll('[data-close-modal]').forEach(el => {
      el.addEventListener('click', closeModal);
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') {
        closeModal();
      }
    });
  }

  function openModal(breadId) {
    const bread = breadsData.find(b => b.id === breadId);
    if (!bread) return;

    // Populate modal
    document.getElementById('modal-image').src = bread.image;
    document.getElementById('modal-image').alt = bread.name;
    document.getElementById('modal-title').textContent = bread.name;
    document.getElementById('modal-description').textContent = bread.longDescription;
    document.getElementById('modal-weight').textContent = `${bread.weightGrams}g`;
    document.getElementById('modal-crust').textContent = bread.crust;
    document.getElementById('modal-fermentation').textContent = `${bread.fermentationHours} Stunden`;
    document.getElementById('modal-availability').textContent = bread.availability;
    document.getElementById('modal-ingredients').textContent = bread.ingredients.join(', ');

    // Best with tags
    const bestWithContainer = document.getElementById('modal-bestwith');
    bestWithContainer.innerHTML = bread.bestWith.map(item =>
      `<span class="modal__tag">${item}</span>`
    ).join('');

    // Allergens
    const allergensSection = document.getElementById('modal-allergens-section');
    const allergensEl = document.getElementById('modal-allergens');
    if (bread.allergens && bread.allergens.length > 0) {
      allergensEl.textContent = bread.allergens.join(', ');
      allergensSection.hidden = false;
    } else {
      allergensSection.hidden = true;
    }

    // Sourdough badge
    const sourdoughBadge = document.getElementById('modal-sourdough');
    sourdoughBadge.hidden = !bread.sourdough;

    // Show modal
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    // Focus trap
    setupFocusTrap();
  }

  function closeModal() {
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    // Return focus to triggering element
    const activeCard = document.querySelector(`.bread-card[data-id="${document.getElementById('modal-title').textContent.toLowerCase().replace(/\s+/g, '')}"]`);
    if (activeCard) activeCard.focus();
  }

  function setupFocusTrap() {
    const modalContent = modal.querySelector('.modal__content');
    const focusableElements = modalContent.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    firstFocusable.focus();

    modal.addEventListener('keydown', function trapFocus(e) {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    });
  }

  // ============================================
  // Mobile Navigation
  // ============================================
  function setupMobileNav() {
    if (!navToggle || !mobileNav) return;

    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !isExpanded);
      mobileNav.setAttribute('aria-hidden', isExpanded);
      document.body.classList.toggle('modal-open', !isExpanded);
    });

    // Close on link click
    mobileNav.querySelectorAll('.mobile-nav__link').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
      });
    });
  }

  // ============================================
  // Scroll Header
  // ============================================
  function setupScrollHeader() {
    if (!header) return;

    let lastScroll = 0;
    const scrollThreshold = 50;

    window.addEventListener('scroll', () => {
      const currentScroll = window.pageYOffset;

      if (currentScroll > scrollThreshold) {
        header.classList.add('header--scrolled');
      } else {
        header.classList.remove('header--scrolled');
      }

      lastScroll = currentScroll;
    }, { passive: true });
  }

  // ============================================
  // Reveal Animations
  // ============================================
  function setupRevealAnimations() {
    const revealElements = document.querySelectorAll('.reveal');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  }

  // ============================================
  // Start
  // ============================================
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
