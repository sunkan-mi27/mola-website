/* ============================================
   MOLÀ — nav.js
   Navbar scroll effect + mobile drawer toggle
   ============================================ */

(function () {
  const nav     = document.getElementById('mainNav');
  const burger  = document.getElementById('navBurger');
  const drawer  = document.getElementById('navDrawer');
  const overlay = document.getElementById('navOverlay');

  /* ── Scroll effect ── */
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load

  /* ── Mobile drawer ── */
  function openDrawer() {
    burger.classList.add('open');
    drawer.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    burger.classList.remove('open');
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (burger)  burger.addEventListener('click', function () {
    drawer.classList.contains('open') ? closeDrawer() : openDrawer();
  });

  if (overlay) overlay.addEventListener('click', closeDrawer);

  /* Close drawer when a link inside it is clicked */
  if (drawer) {
    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });
  }

  /* ── Active link highlight ── */
  const navLinks = document.querySelectorAll('.nav__links a');

  function setActiveLink() {
    const scrollY = window.scrollY + 120;

    navLinks.forEach(function (link) {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;

      const target = document.querySelector(href);
      if (!target) return;

      const top    = target.offsetTop;
      const bottom = top + target.offsetHeight;

      if (scrollY >= top && scrollY < bottom) {
        navLinks.forEach(function (l) { l.classList.remove('active'); });
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', setActiveLink, { passive: true });
  setActiveLink();

})();
