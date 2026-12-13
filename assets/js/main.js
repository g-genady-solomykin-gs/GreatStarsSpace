let currentLang = 'ru';
const intro = document.querySelector('.site-intro');
if (intro && document.documentElement.classList.contains('intro-seen')) intro.remove();
else if (intro) {
  intro.addEventListener('animationend', event => {
    if (event.target === intro && event.animationName === 'intro-exit') intro.remove();
  });
}
const translations = {
  ru: {open: 'Читать полностью', close: 'Свернуть', menu: 'Открыть меню'},
  en: {open: 'Read more', close: 'Show less', menu: 'Open menu'},
  ja: {open: '全文を読む', close: '閉じる', menu: 'メニューを開く'}
};

async function setLang(lang) {
  if (!translations[lang]) return;
  currentLang = lang;
  try {
    const response = await fetch(`lang/${lang}.json`);
    if (!response.ok) throw new Error('Language unavailable');
    const data = await response.json();
    document.querySelectorAll('.nav [data-i18n], .hero [data-i18n]').forEach(el => {
      if (lang === 'ru' && el.closest('.hero')) return;
      const value = data[el.dataset.i18n];
      if (value) el.textContent = value;
    });
  } catch (error) {
    // Keep the text already present when opened directly as a local file.
  }
  document.documentElement.lang = lang;
  document.querySelectorAll('.lang button').forEach(button => {
    const active = button.textContent.trim().toLowerCase() === lang;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('.expand-text').forEach(button => {
    button.textContent = translations[lang][button.getAttribute('aria-expanded') === 'true' ? 'close' : 'open'];
  });
}

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.nav');
if (menuButton && menu) {
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  menu.querySelectorAll('a').forEach(link => {
    if (link.getAttribute('href') === currentPage) link.setAttribute('aria-current', 'page');
  });
  const shade = document.createElement('div');
  shade.className = 'menu-shade';
  document.body.append(shade);
  const closeMenu = () => {
    menu.classList.remove('open');
    menuButton.classList.remove('is-open');
    shade.classList.remove('show');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Открыть меню');
  };
  menuButton.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuButton.classList.toggle('is-open', open);
    shade.classList.toggle('show', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  shade.addEventListener('click', closeMenu);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      closeMenu();
      menuButton.focus();
    }
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', closeMenu);
}

// Offer full document view only when its text actually overflows.
document.querySelectorAll('.act-text').forEach((panel, index) => {
  if (panel.scrollHeight <= panel.clientHeight + 8) return;
  panel.id = `document-text-${index + 1}`;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'expand-text';
  button.setAttribute('aria-controls', panel.id);
  button.setAttribute('aria-expanded', 'false');
  button.textContent = translations[currentLang].open;
  button.addEventListener('click', () => {
    const expanded = panel.classList.toggle('expanded');
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = translations[currentLang][expanded ? 'close' : 'open'];
    if (!expanded) panel.closest('.act').scrollIntoView({behavior: 'smooth', block: 'start'});
  });
  panel.parentElement.append(button);
});

const motionAllowed = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (motionAllowed && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {rootMargin: '0px 0px 100px 0px'});
  document.querySelectorAll('.act').forEach(section => {
    section.classList.add('reveal');
    revealObserver.observe(section);
  });
}

const videos = document.querySelectorAll('video[data-src]');
if ('IntersectionObserver' in window) {
  const videoObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const video = entry.target;
      video.src = video.dataset.src;
      video.load();
      observer.unobserve(video);
    });
  }, {rootMargin: '200px'});
  videos.forEach(video => videoObserver.observe(video));
} else {
  videos.forEach(video => { video.src = video.dataset.src; video.load(); });
}
setLang('ru');

// Keep the translator's native select in the DOM, but use a viewport-safe picker.
const languageControl = document.querySelector('.language-control');
if (languageControl && window.gtranslateSettings) {
  const languageNames = {
    ru:'Русский',en:'English',ja:'日本語','zh-CN':'简体中文','zh-TW':'繁體中文',ko:'한국어',
    de:'Deutsch',fr:'Français',es:'Español',pt:'Português',it:'Italiano',tr:'Türkçe',
    ar:'العربية',hi:'हिन्दी',bn:'বাংলা',id:'Bahasa Indonesia',vi:'Tiếng Việt',th:'ไทย',
    fa:'فارسی',uk:'Українська',pl:'Polski',nl:'Nederlands',sv:'Svenska',fi:'Suomi',
    cs:'Čeština',el:'Ελληνικά',he:'עברית',kk:'Қазақша',uz:'Oʻzbekcha',az:'Azərbaycanca'
  };
  const codes = window.gtranslateSettings.languages;
  const toggle = document.createElement('button');
  toggle.className = 'language-toggle notranslate';
  toggle.type = 'button';
  toggle.setAttribute('translate', 'no');
  toggle.setAttribute('aria-label', 'Выбрать язык');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = '<span class="language-selected">Русский</span><span class="language-chevron" aria-hidden="true"></span>';
  languageControl.insertBefore(toggle, languageControl.querySelector('.gtranslate_wrapper'));

  const panel = document.createElement('div');
  panel.className = 'language-panel notranslate';
  panel.setAttribute('translate', 'no');
  panel.hidden = true;
  panel.innerHTML = '<div class="language-panel-title">Язык сайта</div><input class="language-filter" type="search" placeholder="Найти язык…" aria-label="Найти язык"><div class="language-options"></div><div class="language-status" role="status" aria-live="polite"></div>';
  document.body.append(panel);
  const options = panel.querySelector('.language-options');
  const filter = panel.querySelector('.language-filter');
  const status = panel.querySelector('.language-status');
  let selected = 'ru';
  const closePicker = () => { panel.hidden = true; toggle.setAttribute('aria-expanded', 'false'); };
  const render = () => {
    const query = filter.value.trim().toLocaleLowerCase();
    options.replaceChildren();
    codes.filter(code => `${languageNames[code]} ${code}`.toLocaleLowerCase().includes(query)).forEach(code => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'language-option';
      item.dataset.language = code;
      item.innerHTML = `<span>${languageNames[code]}</span><small>${code.toUpperCase()}</small>`;
      item.setAttribute('aria-pressed', String(code === selected));
      options.append(item);
    });
  };
  const findSelect = () => languageControl.querySelector('.gtranslate_wrapper select');
  const syncSelection = () => {
    const code = findSelect()?.value;
    if (languageNames[code] && code !== selected) {
      selected = code;
      toggle.querySelector('.language-selected').textContent = languageNames[code];
      render();
    }
  };
  new MutationObserver(syncSelection).observe(languageControl.querySelector('.gtranslate_wrapper'), {childList: true, subtree: true});
  languageControl.querySelector('.gtranslate_wrapper').addEventListener('change', syncSelection);
  const choose = async code => {
    status.textContent = 'Подключаем перевод…';
    let select = findSelect();
    for (let attempt = 0; !select && attempt < 80; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 100));
      select = findSelect();
    }
    if (!select || ![...select.options].some(option => option.value === code)) {
      status.textContent = 'Перевод сейчас недоступен. Проверьте подключение к интернету.';
      return;
    }
    select.value = code;
    select.dispatchEvent(new Event('change', {bubbles: true}));
    selected = code;
    toggle.querySelector('.language-selected').textContent = languageNames[code];
    status.textContent = '';
    closePicker();
    render();
  };
  options.addEventListener('click', event => {
    const item = event.target.closest('[data-language]');
    if (item) choose(item.dataset.language);
  });
  filter.addEventListener('input', render);
  toggle.addEventListener('click', () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    toggle.setAttribute('aria-expanded', String(opening));
    if (opening) {
      const rect = toggle.getBoundingClientRect();
      panel.style.top = `${Math.min(rect.bottom + 10, innerHeight - 300)}px`;
      panel.style.right = `${Math.max(12, innerWidth - rect.right)}px`;
      filter.value = '';
      render();
      filter.focus();
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!panel.hidden && !panel.contains(event.target) && !languageControl.contains(event.target)) closePicker();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) { closePicker(); toggle.focus(); }
  });
  window.addEventListener('resize', closePicker);
  render();
}

const hero = document.querySelector('.hero');
if (hero) {
  const search = document.createElement('div');
  search.className = 'section-search container';
  search.innerHTML = '<label for="section-search-input">Поиск по материалам</label><div class="search-field"><span aria-hidden="true">⌕</span><input id="section-search-input" type="search" placeholder="Название или слово из документа…" autocomplete="off"><kbd>/</kbd></div><p class="search-count" role="status" aria-live="polite"></p>';
  hero.after(search);
  const input = search.querySelector('input');
  const status = search.querySelector('.search-count');
  const sections = [...document.querySelectorAll('.act:not(.hero)')];
  let timer;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const query = input.value.trim().toLocaleLowerCase();
      let found = 0;
      sections.forEach(section => {
        const match = !query || section.textContent.toLocaleLowerCase().includes(query);
        section.hidden = !match;
        if (match) found++;
      });
      status.textContent = query ? `Найдено разделов: ${found}` : '';
    }, 160);
  });
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      event.preventDefault();
      input.focus();
    }
  });
}

const toTop = document.createElement('a');
toTop.className = 'back-to-top';
toTop.href = '#top';
toTop.setAttribute('aria-label', 'Вернуться наверх');
toTop.textContent = '↑';
document.body.append(toTop);
const updateTopButton = () => toTop.classList.toggle('show', window.scrollY > 700);
window.addEventListener('scroll', updateTopButton, {passive: true});
updateTopButton();

