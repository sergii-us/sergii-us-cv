(() => {
  if (location.protocol !== 'https:' || !['sergii.us', 'www.sergii.us'].includes(location.hostname)) return;

  const gaId = 'G-1TYBR21E0P';
  const clarityId = 'zybvryzsuy';
  const key = 'sergii.us.analytics';
  let choice;
  try { choice = localStorage.getItem(key); } catch {}

  function load(src) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.append(script);
  }

  function start() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', gaId, { allow_google_signals: false, allow_ad_personalization_signals: false });
    load('https://www.googletagmanager.com/gtag/js?id=' + gaId);

    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    window.clarity('consentv2', { analytics_Storage: 'granted', ad_Storage: 'denied' });
    load('https://www.clarity.ms/tag/' + clarityId);
  }

  function stop() {
    window['ga-disable-' + gaId] = true;
    window.gtag('consent', 'update', { analytics_storage: 'denied' });
    window.clarity('consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' });
    for (const name of ['_ga', '_ga_' + gaId.slice(2), '_clck', '_clsk']) {
      const expiry = name + '=; Max-Age=0; Path=/; Secure';
      document.cookie = expiry;
      document.cookie = expiry + '; Domain=sergii.us';
    }
    location.reload();
  }

  const settings = document.createElement('button');
  settings.className = 'analytics-settings';
  settings.textContent = 'Cookie settings';
  settings.setAttribute('aria-controls', 'analytics-choice');
  document.querySelector('footer .wrap').append(settings);

  const panel = document.createElement('aside');
  panel.id = 'analytics-choice';
  panel.setAttribute('aria-label', 'Analytics cookies');
  panel.innerHTML = `
    <p>May I use <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google Analytics</a> to measure visits and
    <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener">Microsoft Clarity</a> for heatmaps and session replay?
    These tools use cookies to help me improve the site. You can change your choice in the footer.</p>
    <div><button type="button" data-choice="no">Decline</button><button type="button" data-choice="yes">Allow</button></div>`;
  document.body.append(panel);
  const buttons = panel.querySelectorAll('button');
  function show(open) {
    panel.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.choice === choice)));
  }
  settings.onclick = () => {
    show(panel.hidden);
    if (!panel.hidden) buttons[0].focus({preventScroll: true});
  };
  panel.onclick = event => {
    const next = event.target.dataset.choice;
    if (!next) return;
    const previous = choice;
    choice = next;
    try { localStorage.setItem(key, choice); } catch {}
    show(false);
    if (previous === next) return;
    if (choice === 'yes') start();
    else if (previous === 'yes') stop();
  };
  show(choice !== 'yes' && choice !== 'no');
  if (choice === 'yes') start();
})();
