<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#fbf7f0" />
    <meta name="description" content="Member of Technical Staff at Anthropic — Applied AI, Forward Deployed Engineering, and International Relations." />
    <meta name="author" content="Kevin Bai" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

    <!-- Apply saved theme before paint to avoid a flash. Default is light;
         dark only when the visitor has explicitly opted in (ignore OS setting). -->
    <script>
      (function () {
        try {
          var dark = localStorage.getItem('theme') === 'dark';
          if (dark) {
            document.documentElement.classList.add('dark');
            var m = document.querySelector('meta[name="theme-color"]');
            if (m) m.setAttribute('content', '#0f1c1b');
          }
        } catch (e) {}
      })();
    </script>
    
    <!-- Open Graph / Facebook / iMessage -->
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:url" content="https://zkevinbai.com/" />
    <meta property="og:site_name" content="Kevin Bai" />
    <meta property="og:title" content="Kevin Bai — Member of Technical Staff, Anthropic" />
    <meta property="og:description" content="Applied AI, Forward Deployed Engineering, and International Relations. Previously Palantir, the United Nations, Berkeley, and Oxford." />
    <meta property="og:image" content="https://zkevinbai.com/og-image.jpg?v=4" />
    <meta property="og:image:secure_url" content="https://zkevinbai.com/og-image.jpg?v=4" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:alt" content="Kevin Bai — Member of Technical Staff, Anthropic" />
    
    <!-- iOS / Apple -->
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <link rel="apple-touch-icon" href="/favicon.ico" />
    
    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="https://zkevinbai.com/" />
    <meta name="twitter:title" content="Kevin Bai — Member of Technical Staff, Anthropic" />
    <meta name="twitter:description" content="Applied AI, Forward Deployed Engineering, and International Relations. Previously Palantir, the United Nations, Berkeley, and Oxford." />
    <meta name="twitter:image" content="https://zkevinbai.com/og-image.jpg?v=4" />
    
    <title>Kevin Bai — Member of Technical Staff, Anthropic</title>

    <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />

    <!-- Structured data: identity + site. Read by search engines and AI/answer
         engines to understand who this site is about. Kept in the static HTML so
         crawlers that don't execute JavaScript still see it. -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Person",
          "@id": "https://zkevinbai.com/#person",
          "name": "Kevin Bai",
          "url": "https://zkevinbai.com/",
          "image": "https://zkevinbai.com/og-image.jpg?v=4",
          "jobTitle": "Member of Technical Staff",
          "worksFor": { "@type": "Organization", "name": "Anthropic" },
          "alumniOf": [
            { "@type": "CollegeOrUniversity", "name": "University of California, Berkeley" },
            { "@type": "CollegeOrUniversity", "name": "University of Oxford" }
          ],
          "knowsAbout": [
            "Applied AI",
            "Forward Deployed Engineering",
            "Enterprise Software",
            "International Relations"
          ],
          "sameAs": [
            "https://www.linkedin.com/in/zkevinbai/",
            "https://github.com/zkevinbai",
            "https://x.com/zkevinbai"
          ]
        },
        {
          "@type": "WebSite",
          "@id": "https://zkevinbai.com/#website",
          "url": "https://zkevinbai.com/",
          "name": "Kevin Bai",
          "description": "Member of Technical Staff at Anthropic — Applied AI, Forward Deployed Engineering, and International Relations.",
          "inLanguage": "en",
          "publisher": { "@id": "https://zkevinbai.com/#person" }
        }
      ]
    }
    </script>

    <!-- Google Fonts: Fraunces (editorial serif) + Inter (sans) -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,500;1,9..144,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    
    <!-- Font Awesome -->
    <link rel="stylesheet" href="https://use.fontawesome.com/releases/v5.8.1/css/all.css">
    <!-- Google tag (gtag.js) -->
    <!-- Events queue from the first line; the 177 KB library itself is fetched
         once the page has loaded, so it never competes with the page. -->
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());

      gtag('config', 'G-0KZ1F5N1MC');
      (function () {
        function load() {
          var s = document.createElement('script');
          s.async = true;
          s.src = 'https://www.googletagmanager.com/gtag/js?id=G-0KZ1F5N1MC';
          document.head.appendChild(s);
        }
        if (document.readyState === 'complete') load();
        else window.addEventListener('load', load);
      })();
    </script>
    <script type="module" crossorigin src="/assets/index-DZkfUvFX.js"></script>
    <link rel="modulepreload" crossorigin href="/assets/rolldown-runtime-XKyaHtl9.js">
    <link rel="modulepreload" crossorigin href="/assets/jsx-runtime-75ovkuds.js">
    <link rel="stylesheet" crossorigin href="/assets/index-DI4k6JIb.css">
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>
