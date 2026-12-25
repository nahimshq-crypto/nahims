(function () {
  const SITE_KEY = '0x4AAAAAAHAmoOYEYsrdK-8_';
  const s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  s.async = true;
  s.onload = init;
  document.head.appendChild(s);

  function init() {
    document.querySelectorAll('form').forEach(function (form) {
      const box = document.createElement('div');
      box.style.margin = '12px 0';
      const btn = form.querySelector('[type="submit"], button');
      if (btn) form.insertBefore(box, btn); else form.appendChild(box);

      const render = function () {
        if (form.dataset.tsRendered) return;
        form.dataset.tsRendered = '1';
        form.dataset.tsWidget = turnstile.render(box, {
          sitekey: SITE_KEY,
          callback: function (t) { form.dataset.tsToken = t; },
          'expired-callback': function () { form.dataset.tsToken = ''; },
        });
      };
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) render();
      }).observe(form);
    });

    document.addEventListener('submit', async function (e) {
      const form = e.target;
      if (form.dataset.tsVerified === '1') {
        form.dataset.tsVerified = '';
        setTimeout(function () {
          form.dataset.tsToken = '';
          if (form.dataset.tsWidget) turnstile.reset(form.dataset.tsWidget);
        }, 500);
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      if (!form.dataset.tsToken) { alert('Please complete the verification check first.'); return; }
      try {
        const r = await fetch('/api/turnstile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: form.dataset.tsToken }),
        });
        const d = await r.json();
        if (!d.success) { alert('Verification failed. Please try again.'); return; }
        form.dataset.tsVerified = '1';
        form.requestSubmit();
      } catch (err) {
        alert('Verification failed. Please try again.');
      }
    }, true);
  }
})();
