// Quiet scroll fade-in for sections.
// Respects prefers-reduced-motion via CSS.
(function () {
  const sections = document.querySelectorAll('.fade-in');
  if (!('IntersectionObserver' in window) || !sections.length) {
    sections.forEach(s => s.classList.add('visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
  });
  sections.forEach(s => observer.observe(s));
})();
