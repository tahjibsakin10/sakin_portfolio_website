const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
const navLinks = document.querySelectorAll('.nav a');
const progress = document.querySelector('.scroll-progress');
const backToTop = document.querySelector('.back-to-top');
const toast = document.querySelector('.toast');
const revealItems = document.querySelectorAll('.reveal');
const filterButtons = document.querySelectorAll('[data-filter]');
const filterChips = document.querySelectorAll('.filter-chip');
const projectCards = document.querySelectorAll('.project-card');
const interactiveCards = document.querySelectorAll('.interactive-card');
const skillTabs = document.querySelectorAll('.skill-tab');
const skillPanels = document.querySelectorAll('.skill-panel');

const setToast = (message) => {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(setToast.timeout);
  setToast.timeout = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 1800);
};

if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    document.body.classList.toggle('nav-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      document.body.classList.remove('nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

const updateScrollUI = () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  if (progress) progress.style.width = `${percent}%`;
  if (backToTop) backToTop.classList.toggle('is-visible', scrollTop > 520);
};

window.addEventListener('scroll', updateScrollUI, { passive: true });
window.addEventListener('resize', updateScrollUI);
updateScrollUI();

if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealItems.forEach((item) => revealObserver.observe(item));

const filterProjects = (filter) => {
  const safeFilter = filter || 'all';

  projectCards.forEach((card) => {
    const category = card.dataset.category || '';
    const shouldShow = safeFilter === 'all' || category.split(' ').includes(safeFilter);
    card.classList.toggle('is-hidden', !shouldShow);
  });

  filterChips.forEach((chip) => {
    chip.classList.toggle('is-active', chip.dataset.filter === safeFilter);
  });

  const projectSection = document.querySelector('#projects');
  if (safeFilter !== 'all' && projectSection) {
    projectSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const visibleCards = [...projectCards].filter((card) => !card.classList.contains('is-hidden'));
  setToast(safeFilter === 'all' ? 'Showing all project cards' : `${visibleCards.length} related card${visibleCards.length === 1 ? '' : 's'} shown`);
};

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterProjects(filter);
  });
});

skillTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const panel = tab.dataset.skillPanel;

    skillTabs.forEach((item) => item.classList.toggle('is-active', item === tab));
    skillPanels.forEach((item) => {
      item.classList.toggle('is-visible', item.dataset.panel === panel);
    });
  });
});

document.querySelectorAll('.copy-button').forEach((button) => {
  button.addEventListener('click', async () => {
    const value = button.dataset.copy || '';
    try {
      await navigator.clipboard.writeText(value);
      setToast('Copied to clipboard');
    } catch (error) {
      const input = document.createElement('input');
      input.value = value;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setToast('Copied to clipboard');
    }
  });
});

interactiveCards.forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--mouse-x', `${x}%`);
    card.style.setProperty('--mouse-y', `${y}%`);
  });

  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--mouse-x');
    card.style.removeProperty('--mouse-y');
  });
});

const sections = [...document.querySelectorAll('main section[id]')];
const linkById = new Map([...navLinks].map((link) => [link.getAttribute('href')?.replace('#', ''), link]));

const activeObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => link.classList.remove('is-active'));
    const active = linkById.get(entry.target.id);
    if (active) active.classList.add('is-active');
  });
}, { rootMargin: '-42% 0px -50% 0px', threshold: 0.01 });

sections.forEach((section) => activeObserver.observe(section));
