// Rank with Abrar — Personal Brand Website
// Mobile navigation toggle only. No frameworks, no tracking.
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // Header shadow once the page scrolls (professional polish, 5 Dec 2026).
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 10); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();

// Homepage rebuild (4 Dec 2026) + animations fix (5 Dec 2026):
// scroll reveal, count-up stats, typing search.
// Respects prefers-reduced-motion. Vanilla JS only, no libraries.
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll reveal: fade + rise when a section enters view.
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('in-view'); });
    } else {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach(function (el) { revealObserver.observe(el); });
    }
  }

  // Count-up stats: animate to the real number once, only when visible.
  var countEls = document.querySelectorAll('[data-count]');
  if (countEls.length) {
    var animateCount = function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10);
      if (isNaN(target)) return;
      if (reduceMotion) { el.textContent = String(target); return; }
      el.textContent = '0';
      var duration = 1600;
      var start = null;
      var step = function (ts) {
        if (start === null) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        // Ease-out quartic: fast start, gentle settle (smooth, not linear).
        var eased = 1 - Math.pow(1 - progress, 4);
        el.textContent = String(Math.round(target * eased));
        if (progress < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    };
    if (!('IntersectionObserver' in window)) {
      countEls.forEach(animateCount);
    } else {
      var countObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });
      countEls.forEach(function (el) { countObserver.observe(el); });
    }
  }

  // Typing search mockup: live typing ONLY when the section scrolls into
  // view, then reveal the example result below it. Replays every time the
  // user scrolls back to it, so the writing is always seen live.
  // The full query is the default HTML content of .search-typed, so the
  // box is never empty if JS fails. When JS runs, the box starts empty
  // and stays empty until the mock scrolls into view. Nothing starts
  // on page load: the old 1.5s setTimeout started the typing before
  // the user ever scrolled here, so by the time he arrived the text
  // was already complete and the result already shown.
  var typed = document.querySelector('.search-typed');
  var mock = document.querySelector('.search-mock');
  var result = document.querySelector('.search-result');
  if (typed) {
    var query = typed.getAttribute('data-type') || typed.textContent || '';
    // Start empty: blank box until the user scrolls to this section.
    typed.textContent = '';
    if (result) result.classList.remove('show');
    var typing = false;
    var inView = false;
    var timer = null;
    var resetTyping = function () {
      if (timer) { window.clearInterval(timer); timer = null; }
      typing = false;
      typed.textContent = '';
      if (result) result.classList.remove('show');
    };
    var typeIt = function () {
      if (typing || !inView) return;
      typing = true;
      typed.textContent = '';
      if (reduceMotion) {
        // No animation by design, but still only when scrolled into view.
        typed.textContent = query;
        if (result) result.classList.add('show');
        typing = false;
        return;
      }
      var i = 0;
      timer = window.setInterval(function () {
        i += 1;
        typed.textContent = query.slice(0, i);
        if (i >= query.length) {
          window.clearInterval(timer);
          timer = null;
          typing = false;
          if (result) result.classList.add('show');
        }
      }, 70);
    };
    if (!('IntersectionObserver' in window) || !mock) {
      inView = true;
      typeIt();
    } else {
      var typeObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            inView = true;
            // Small pause so the card is visible before the writing starts.
            window.setTimeout(typeIt, 400);
          } else {
            inView = false;
            resetTyping();
          }
        });
      }, { threshold: 0.4 });
      typeObserver.observe(mock);
    }
  }
})();
