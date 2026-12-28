(function () {
  'use strict';

  const cfg = window.SITE_CONFIG || {};

  const ready =
    window.supabase &&
    cfg.supabaseUrl &&
    cfg.supabaseAnonKey &&
    !cfg.supabaseUrl.includes('YOUR_');

  const client = ready
    ? window.supabase.createClient(
        cfg.supabaseUrl,
        cfg.supabaseAnonKey
      )
    : null;

  // ==========================================
  // FALLBACK CONTENT
  // ==========================================

  const fallbackBooks = [
    {
      id: 'the-dawn-of-the-puppets',
      title: 'THE DAWN OF THE PUPPETS',
      series: 'THE WILSON PUPPETS',
      series_book: 'BOOK ONE',
      genre: 'Psychological Science-Fiction Thriller',
      description:
        'Heather Scott awakens in an unfamiliar body after a tragic accident. Her memories remain intact, but everything else has changed. As she struggles to rebuild her life, she uncovers scientific ambition, manipulation, and hidden secrets that challenge her understanding of identity and human nature.',
      short_description:
        'A psychological science-fiction thriller about identity, memory, and the limits of science.',
      cover_url: 'book-cover-en.jpg',
      amazon_url: 'https://www.amazon.com/dp/B0HJB7YWHV',
      featured: true,
      published: true
    }
  ];

  const fallbackBanners = [
    {
      id: 'trailer-one',
      title: 'THE DAWN OF THE PUPPETS',
      eyebrow: 'OFFICIAL CINEMATIC TRAILER',
      description:
        'Her mind. His body. One prison. Discover the first book in The Wilson Puppets series.',
      media_type: 'video',
      media_url:
        'TRAPPED_IN_A_MANS_BODY_Storyboard_Corrected_Final_ArticFoxMusic.mp4',
      button_text: 'Explore the Novel',
      button_url: 'https://www.amazon.com/dp/B0HJB7YWHV',
      active: true,
      sort_order: 1
    },
    {
      id: 'trailer-two',
      title: '',
      eyebrow: 'THE WILSON PUPPETS • BOOK ONE',
      description:
        'A story of identity, mystery, and unexpected twists that will keep you turning the pages.',
      media_type: 'video',
      media_url:
        'TRAPPED_IN_A_MANS_BODY_Trailer_ENGLISH_REPAIRED_FINAL.mp4',
      button_text: 'Discover the Book',
      button_url: 'https://www.amazon.com/dp/B0HJB7YWHV',
      active: true,
      sort_order: 2
    }
  ];

  const fallbackSettings = {
    coming_eyebrow: 'THE WILSON PUPPETS',
    coming_title: 'CLASH OF THE PUPPETS',
    coming_description: 'The story continues.',
    coming_status: 'Coming Next',
    contact_intro: 'For author, publishing, and business inquiries:',
    contact_email: 'h.hawk1976@gmail.com',
    contact_facebook:
      'https://www.facebook.com/HarlanHawkAuthor',
    contact_instagram:
      'https://www.instagram.com/HarlanHawkAuthor/'
  };

  // ==========================================
  // GENERAL HELPERS
  // ==========================================

  function esc(value = '') {
    return String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);
  }

  async function fetchRows(table, defaults, filter) {
    if (!client) {
      return defaults;
    }

    try {
      const request = (async () => {
        let query = client.from(table).select('*');

        if (filter) {
          query = filter(query);
        }

        return await query;
      })();

      const timeout = new Promise((_, reject) => {
        setTimeout(
          () => reject(new Error('Database request timed out')),
          8000
        );
      });

      const { data, error } = await Promise.race([
        request,
        timeout
      ]);

      if (error) {
        throw error;
      }

      // Use fallback content if the table is empty.
      if (!Array.isArray(data) || data.length === 0) {
        return defaults;
      }

      return data;

    } catch (error) {
      console.warn(
        `Content fallback for ${table}:`,
        error.message
      );

      return defaults;
    }
  }

  // ==========================================
  // BOOKS
  // ==========================================

  function bookCard(book) {
    return `
      <article class="book-card">

        <img
          src="${esc(book.cover_url || 'book-cover-en.jpg')}"
          alt="${esc(book.title)} cover"
          loading="lazy"
        >

        <p class="series">
          ${esc(
            [book.series, book.series_book]
              .filter(Boolean)
              .join(' • ')
          )}
        </p>

        <h3>${esc(book.title)}</h3>

        <p>
          ${esc(
            book.short_description ||
            book.description ||
            'Discover this story by Harlan Hawk.'
          )}
        </p>

        <a
          class="button"
          href="book.html?id=${encodeURIComponent(book.id)}"
        >
          View Book
        </a>

      </article>
    `;
  }

  async function renderBooks() {
    const home = document.getElementById('featured-books');
    const all = document.getElementById('catalogue-books');

    if (!home && !all) return;

    const books = await fetchRows(
      'books',
      fallbackBooks,
      query =>
        query
          .eq('published', true)
          .order('created_at', { ascending: false })
    );

    if (home) {
      const featured = books.filter(book => book.featured);

      const selected = featured.length
        ? featured.slice(0, 3)
        : books.slice(0, 3);

      home.innerHTML = selected.length
        ? selected.map(bookCard).join('')
        : '<p class="empty-state">Books will be featured here soon.</p>';
    }
  }

  async function renderCatalogue() {
    const element =
      document.getElementById('catalogue-books');

    if (!element) return;

    const books = await fetchRows(
      'books',
      fallbackBooks,
      query =>
        query
          .eq('published', true)
          .order('created_at', { ascending: false })
    );

    element.innerHTML = books.length
      ? books.map(bookCard).join('')
      : '<p class="empty-state">New stories are coming soon.</p>';
  }

  // ==========================================
  // BOOK DETAILS
  // ==========================================

  async function renderDetail() {
    const element =
      document.getElementById('book-detail');

    if (!element) return;

    const id =
      new URLSearchParams(location.search).get('id');

    const books = await fetchRows(
      'books',
      fallbackBooks
    );

    const book =
      books.find(item => String(item.id) === String(id)) ||
      books[0];

    if (!book) {
      element.innerHTML =
        '<p class="empty-state">Book not found.</p>';
      return;
    }

    document.title = `${book.title} | HARLAN HAWK`;

    const description = (
      book.short_description ||
      book.description ||
      'A book by Harlan Hawk.'
    ).slice(0, 300);

    function setMeta(selector, attribute, value) {
      const node = document.head.querySelector(selector);

      if (node) {
        node.setAttribute(attribute, value);
      }
    }

    setMeta(
      'meta[name="description"]',
      'content',
      description
    );

    setMeta(
      'meta[property="og:title"]',
      'content',
      `${book.title} | Harlan Hawk`
    );

    setMeta(
      'meta[property="og:description"]',
      'content',
      description
    );

    setMeta(
      'meta[property="og:image"]',
      'content',
      new URL(
        book.cover_url || 'book-cover-en.jpg',
        location.href
      ).href
    );

    const schema =
      document.getElementById('book-jsonld');

    if (schema) {
      const data = {
        '@context': 'https://schema.org',
        '@type': 'Book',
        name: book.title,
        author: {
          '@type': 'Person',
          name: 'Harlan Hawk',
          url: 'https://harlanhawk.github.io/'
        },
        inLanguage: 'en',
        genre: book.genre || 'Psychological Thriller',
        description,
        image: new URL(
          book.cover_url || 'book-cover-en.jpg',
          location.href
        ).href,
        isPartOf: {
          '@type': 'BookSeries',
          name: book.series || 'The Wilson Puppets'
        },
        url: location.href
      };

      if (book.amazon_url) {
        data.sameAs = [book.amazon_url];
      }

      schema.textContent = JSON.stringify(data);
    }

    element.innerHTML = `
      <img
        src="${esc(book.cover_url || 'book-cover-en.jpg')}"
        alt="${esc(book.title)} cover"
      >

      <div>

        <p class="series">
          ${esc(
            [
              book.series,
              book.series_book,
              book.genre
            ].filter(Boolean).join(' • ')
          )}
        </p>

        <h1>${esc(book.title)}</h1>

        <p>${esc(book.description || '')}</p>

        <div class="detail-actions">

          ${
            book.amazon_url
              ? `<a class="button"
                   href="${esc(book.amazon_url)}"
                   target="_blank"
                   rel="noopener">
                   Get the Book
                 </a>`
              : ''
          }

          ${
            book.video_url
              ? `<a class="button"
                   href="${esc(book.video_url)}"
                   target="_blank"
                   rel="noopener">
                   Watch Trailer
                 </a>`
              : ''
          }

          <a class="button" href="books.html">
            All Books
          </a>

        </div>

      </div>
    `;
  }

  // ==========================================
  // PROMOTIONAL SLIDER
  // ==========================================

  let slides = [];
  let slideIndex = 0;
  let slideTimer = null;

  const SLIDE_INTERVAL = 9000;

  function stopSlideTimer() {
    if (slideTimer) {
      clearTimeout(slideTimer);
      slideTimer = null;
    }
  }

  function scheduleSlideAdvance() {
    stopSlideTimer();

    const active =
      document.querySelector('.promo-slide.active');

    if (!active) return;

    // Keep video slides visible until video ends.
    if (active.querySelector('video')) return;

    slideTimer = setTimeout(() => {
      showSlide(slideIndex + 1);
    }, SLIDE_INTERVAL);
  }

  function drawSlides() {
    const host =
      document.getElementById('promo-slider');

    const dots =
      document.getElementById('slider-dots');

    if (!host) return;

    if (!slides.length) {
      host.innerHTML =
        '<p class="empty-state">Featured stories will appear here soon.</p>';

      if (dots) dots.innerHTML = '';

      return;
    }

    host.innerHTML = slides.map((slide, index) => `
      <article class="promo-slide ${index === 0 ? 'active' : ''}">

        <div class="promo-visual">

          ${
            slide.media_type === 'video'
              ? `
                <video
                  controls
                  playsinline
                  preload="metadata"
                  poster="book-cover-en.jpg"
                >
                  <source
                    src="${esc(slide.media_url)}"
                    type="video/mp4"
                  >
                  Your browser does not support HTML video.
                </video>
              `
              : `
                <img
                  src="${esc(slide.media_url)}"
                  alt="${esc(slide.title)}"
                >
              `
          }

        </div>

        <div class="promo-copy">

          <p class="eyebrow">
            ${esc(slide.eyebrow || 'FEATURED')}
          </p>

          ${
            slide.title &&
            !/watch the english trailer/i.test(slide.title)
              ? `<h2>${esc(slide.title)}</h2>`
              : ''
          }

          <p>${esc(slide.description || '')}</p>

          ${
            slide.button_url
              ? `<a
                   class="button"
                   href="${esc(slide.button_url)}"
                   target="_blank"
                   rel="noopener"
                 >
                   ${esc(slide.button_text || 'Discover More')}
                 </a>`
              : ''
          }

        </div>

      </article>
    `).join('');

    // Dots are optional.
    if (dots) {
      dots.innerHTML = slides.map((_, index) => `
        <button
          aria-label="Go to slide ${index + 1}"
          class="${index === 0 ? 'active' : ''}"
          data-slide="${index}"
        ></button>
      `).join('');

      dots.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', () => {
          showSlide(Number(button.dataset.slide));
        });
      });
    }

    host.querySelectorAll('video').forEach(video => {
      video.addEventListener('play', stopSlideTimer);

      video.addEventListener('ended', () => {
        if (
          video.closest('.promo-slide')?.classList.contains('active')
        ) {
          showSlide(slideIndex + 1);
        }
      });
    });
  }

  function showSlide(number) {
    if (!slides.length) return;

    const previous =
      document.querySelector('.promo-slide.active');

    if (previous) {
      const video = previous.querySelector('video');

      if (video) {
        video.pause();

        try {
          video.currentTime = 0;
        } catch (error) {}
      }
    }

    slideIndex =
      (number + slides.length) % slides.length;

    document
      .querySelectorAll('.promo-slide')
      .forEach((slide, index) => {
        slide.classList.toggle(
          'active',
          index === slideIndex
        );
      });

    document
      .querySelectorAll('#slider-dots button')
      .forEach((dot, index) => {
        dot.classList.toggle(
          'active',
          index === slideIndex
        );
      });

    scheduleSlideAdvance();
  }

  async function renderBanners() {
    const host =
      document.getElementById('promo-slider');

    if (!host) return;

    slides = await fetchRows(
      'banners',
      fallbackBanners,
      query =>
        query
          .eq('active', true)
          .order('sort_order', { ascending: true })
    );

    slides = slides.filter(
      slide => slide.active !== false
    );

    drawSlides();

    document
      .querySelector('.slider-arrow.prev')
      ?.addEventListener('click', () => {
        showSlide(slideIndex - 1);
      });

    document
      .querySelector('.slider-arrow.next')
      ?.addEventListener('click', () => {
        showSlide(slideIndex + 1);
      });

    scheduleSlideAdvance();
  }

  // ==========================================
  // SITE SETTINGS
  // ==========================================

  async function renderSiteSettings() {
    const defaults = Object.entries(
      fallbackSettings
    ).map(([key, value]) => ({
      key,
      value
    }));

    const settings = await fetchRows(
      'site_settings',
      defaults
    );

    const values = { ...fallbackSettings };

    settings.forEach(item => {
      if (item.key in values) {
        values[item.key] = item.value;
      }
    });

    const coming =
      document.getElementById('coming-content');

    if (coming) {
      coming.innerHTML = `
        <p class="series">
          ${esc(values.coming_eyebrow)}
        </p>

        <h2>${esc(values.coming_title)}</h2>

        <p>${esc(values.coming_description)}</p>

        <span>${esc(values.coming_status)}</span>
      `;
    }

    const contact =
      document.getElementById('contact');

    if (contact) {
      const intro = contact.querySelector(
        '.section-content > p:nth-of-type(1)'
      );

      if (intro) {
        intro.textContent = values.contact_intro;
      }

      const email = contact.querySelector(
        'a[href^="mailto:"]'
      );

      if (email) {
        email.href = 'mailto:' + values.contact_email;
        email.textContent = values.contact_email;
      }

      const facebook = contact.querySelector(
        'a[href*="facebook.com"]'
      );

      if (facebook) {
        facebook.href = values.contact_facebook;
      }

      const instagram =
        document.getElementById('contact-instagram');

      if (instagram) {
        instagram.href = values.contact_instagram;
      }

      const footerFacebook =
        document.querySelector(
          '.footer-social a[href*="facebook.com"]'
        );

      if (footerFacebook) {
        footerFacebook.href = values.contact_facebook;
      }

      const footerInstagram =
        document.querySelector(
          '.footer-social a[href*="instagram.com"]'
        );

      if (footerInstagram) {
        footerInstagram.href = values.contact_instagram;
      }
    }
  }

  // ==========================================
  // VISITOR COUNTER
  // ==========================================

  function counter() {
    const output =
      document.getElementById('visitor-count-number');

    if (!output) return;

    fetch(
      'https://harlanhawk.goatcounter.com/counter/TOTAL.json'
    )
      .then(response => {
        if (!response.ok) {
          throw new Error('Counter unavailable');
        }

        return response.json();
      })
      .then(data => {
        output.textContent = data.count;
      })
      .catch(() => {
        output.textContent = 'Currently unavailable';
      });
  }

  // ==========================================
  // INITIALIZATION
  // ==========================================

  document.addEventListener(
    'DOMContentLoaded',
    () => {
      renderBooks();
      renderCatalogue();
      renderDetail();
      renderBanners();
      renderSiteSettings();
      counter();
    }
  );

  window.HH = {
    client,
    ready
  };

})();
