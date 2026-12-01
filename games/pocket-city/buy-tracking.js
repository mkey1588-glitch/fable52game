/* Email-to-purchase attribution for Vercel Web Analytics and GA4.
   1. Remember incoming utm_* tags for 7 days.
   2. Forward those tags to Payhip checkout links so Payhip's GA4 Purchase event
      keeps the originating email campaign.
   3. Keep the existing Vercel "Buy click" event for funnel diagnostics.
   4. Pass the last email click as Payhip order metadata for server-side reporting. */
(function () {
  var GA_ID = 'G-893BNYBFQ1';
  var KEY = 'az_utm';
  var EMAIL_KEY = 'az_email_attribution';
  var WEEK = 7 * 24 * 3600 * 1000;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, {
    linker: { domains: ['april-zhu.com', 'payhip.com'] }
  });

  if (!document.querySelector('script[data-az-ga4]')) {
    var ga = document.createElement('script');
    ga.async = true;
    ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    ga.setAttribute('data-az-ga4', '');
    document.head.appendChild(ga);
  }

  window.va = window.va || function () {
    (window.vaq = window.vaq || []).push(arguments);
  };

  try {
    var incoming = new URLSearchParams(location.search);
    if (incoming.get('utm_source') || incoming.get('utm_campaign')) {
      var incomingTags = {
        source: incoming.get('utm_source') || '',
        medium: incoming.get('utm_medium') || '',
        campaign: incoming.get('utm_campaign') || '',
        content: incoming.get('utm_content') || '',
        term: incoming.get('utm_term') || '',
        at: Date.now()
      };
      localStorage.setItem(KEY, JSON.stringify(incomingTags));
      if (incomingTags.source === 'mailerlite' && incomingTags.medium === 'email') {
        localStorage.setItem(EMAIL_KEY, JSON.stringify(incomingTags));
      }
    }
  } catch (e) {}

  function tags() {
    try {
      var value = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (value && Date.now() >= value.at && Date.now() - value.at < WEEK) return value;
    } catch (e) {}
    return null;
  }

  function emailTags() {
    try {
      var value = JSON.parse(localStorage.getItem(EMAIL_KEY) || 'null') || tags();
      if (value && value.source === 'mailerlite' && value.medium === 'email' &&
          value.campaign && value.content && Date.now() >= value.at && Date.now() - value.at < WEEK) return value;
    } catch (e) {}
    return null;
  }

  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest &&
      event.target.closest('a[href*="payhip.com/buy"]');
    if (!link) return;

    var attribution = tags();
    var product = '';

    try {
      var checkout = new URL(link.href);
      product = checkout.searchParams.get('link') || '';

      if (attribution) {
        if (attribution.source) checkout.searchParams.set('utm_source', attribution.source);
        checkout.searchParams.set('utm_medium', attribution.medium || 'email');
        if (attribution.campaign) checkout.searchParams.set('utm_campaign', attribution.campaign);
        if (attribution.content) checkout.searchParams.set('utm_content', attribution.content);
        if (attribution.term) checkout.searchParams.set('utm_term', attribution.term);
        link.href = checkout.toString();
      }
      // Payhip documents metadata[...] as surviving checkout into the order webhook.
      // Never put subscriber addresses or other personal details in checkout URLs.
      var email = emailTags();
      ['source', 'medium', 'campaign', 'content', 'term', 'clicked_at', 'model'].forEach(function (key) {
        checkout.searchParams.delete('metadata[az_' + key + ']');
      });
      if (email) {
        ['source', 'medium', 'campaign', 'content', 'term'].forEach(function (key) {
          checkout.searchParams.set('metadata[az_' + key + ']', String(email[key] || '').slice(0, 120));
        });
        checkout.searchParams.set('metadata[az_clicked_at]', new Date(email.at).toISOString());
        checkout.searchParams.set('metadata[az_model]', 'last_email_click_7d');
      }
      link.href = checkout.toString();
    } catch (e) {}

    window.va('event', { name: 'Buy click', data: {
      product: product,
      page: location.pathname,
      source: attribution ? attribution.source : 'direct',
      campaign: attribution ? attribution.campaign : 'none',
      content: attribution ? attribution.content : 'none'
    } });
  }, true);
})();
