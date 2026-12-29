// Records Amazon affiliate clicks on blog posts in GA4 (event: affiliate_click).
// Same event and parameter names as the quiz listener in js/quiz.js, with placement "blog".
// It only listens: it never cancels or delays the link. Calls go through the page's gtag()
// shim, which queues in dataLayer until the deferred analytics scripts load.
(function () {
  function text(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  // Product cards name the product in one of these (the last one is inline-styled cards).
  var NAMES = '.product-name,.pick-name,.product-info > strong,h3,h4,div[style*="font-weight:600"]';

  // Name in the product card around the link: the closest one above it.
  function cardName(a) {
    for (var box = a.parentElement; box && box !== document.body; box = box.parentElement) {
      var found = Array.prototype.filter.call(
        box.querySelectorAll(NAMES),
        function (el) { return el.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING; }
      ).pop();
      if (found) return text(found.textContent);
    }
    return '';
  }

  // The Amazon search phrase comes first: it is the same on every search link to that product.
  function productName(a, url) {
    return (a.dataset.product || text(url.searchParams.get('k')) ||
      text(a.getAttribute('aria-label')).replace(/^View | on Amazon.*$/g, '') ||
      cardName(a) || url.pathname).slice(0, 100);
  }

  function track(e) {
    if (e.type === 'auxclick' && e.button !== 1) return; // middle click only, not right click
    var a = e.target.closest && e.target.closest('a[href*="amazon.com"]');
    if (!a || typeof gtag !== 'function') return;
    if (!/(^|\.)amazon\.com$/.test(a.hostname)) return;
    if (a.closest('#results')) return; // quiz results: quiz.js already counts these
    gtag('event', 'affiliate_click', {
      placement: 'blog',
      product: productName(a, new URL(a.href)),
      page_path: location.pathname
    });
  }

  document.addEventListener('click', track);
  document.addEventListener('auxclick', track);
})();
