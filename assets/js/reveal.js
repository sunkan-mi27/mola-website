/* ============================================
   MOLÀ — reveal.js
   Intersection Observer scroll-reveal
   ============================================ */

(function () {

  const revealElements = document.querySelectorAll('.reveal');

  if (!revealElements.length) return;

  /* Use IntersectionObserver if supported */
  if ('IntersectionObserver' in window) {

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target); // fire once
          }
        });
      },
      {
        threshold:  0.1,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach(function (el) {
      observer.observe(el);
    });

  } else {
    /* Fallback for old browsers — just show everything */
    revealElements.forEach(function (el) {
      el.classList.add('visible');
    });
  }

})();
