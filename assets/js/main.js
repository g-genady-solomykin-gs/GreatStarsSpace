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

// Check long documents as they approach the viewport, so the whole archive does not
// force layout calculations during the first second of page load.
const textPanels = document.querySelectorAll('.act-text');
function prepareDocument(panel, index) {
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
}
if ('IntersectionObserver' in window) {
  const documentObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      prepareDocument(entry.target, Number(entry.target.dataset.documentIndex));
      observer.unobserve(entry.target);
    });
  }, {rootMargin: '600px 0px'});
  textPanels.forEach((panel, index) => {
    panel.dataset.documentIndex = index;
    documentObserver.observe(panel);
  });
} else {
  textPanels.forEach(prepareDocument);
}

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
  let closeTimer;
  const closePicker = () => {
    panel.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => { panel.hidden = true; }, 220);
  };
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
    const opening = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(opening));
    if (opening) {
      clearTimeout(closeTimer);
      panel.hidden = false;
      const rect = toggle.getBoundingClientRect();
      panel.style.top = `${Math.max(12, Math.min(rect.bottom + 10, innerHeight - 300))}px`;
      panel.style.right = `${Math.max(12, innerWidth - rect.right)}px`;
      filter.value = '';
      render();
      requestAnimationFrame(() => panel.classList.add('is-open'));
      filter.focus();
    } else closePicker();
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



// Media centre: external live channels, the site's videos, and internet radio.
const mediaHub = document.querySelector('#greatstars-tv');
if (mediaHub) {
  const tabs = [...mediaHub.querySelectorAll('[data-media-tab]')];
  const panels = [...mediaHub.querySelectorAll('[data-media-panel]')];
  const video = mediaHub.querySelector('#tv-player');
  const radioAudio = mediaHub.querySelector('#radio-audio');
  const liveFrame = mediaHub.querySelector('#live-frame');
  const livePlaceholder = mediaHub.querySelector('#live-placeholder');
  const tracks = [...mediaHub.querySelectorAll('.tv-track')];
  const videoTitle = mediaHub.querySelector('#tv-title');
  const videoPlay = mediaHub.querySelector('#tv-play');
  let trackIndex = 0;
  let radioRequest;

  function stopLive() {
    liveFrame.src = 'about:blank';
    liveFrame.hidden = true;
    livePlaceholder.hidden = false;
  }
  function stopRadio() {
    radioAudio.pause();
  }
  function switchTab(name) {
    tabs.forEach(tab => tab.setAttribute('aria-selected', String(tab.dataset.mediaTab === name)));
    panels.forEach(panel => { panel.hidden = panel.dataset.mediaPanel !== name; });
    if (name !== 'live') stopLive();
    if (name !== 'films') window.stopFilm?.();
    if (name !== 'videos') video.pause();
    if (name !== 'radio') stopRadio();
    if (name === 'films') window.startFilms?.();
    if (name === 'radio') {
      setTimeout(() => {
        if (radioSentinel && radioSentinel.getBoundingClientRect().top < innerHeight + 600) loadMoreStations();
        if (genreSentinel && !genreBrowser.hidden && genreSentinel.getBoundingClientRect().top < innerHeight + 500) loadMoreGenres();
      }, 0);
    }
  }
  tabs.forEach(tab => tab.addEventListener('click', () => switchTab(tab.dataset.mediaTab)));
  mediaHub.querySelector('.media-tabs').addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const current = tabs.indexOf(document.activeElement);
    const next = (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    tabs[next].focus();
    switchTab(tabs[next].dataset.mediaTab);
  });

  const liveButtons = [...mediaHub.querySelectorAll('.live-channel')];
  const channelFilters = [...mediaHub.querySelectorAll('[data-channel-filter]')];
  channelFilters.forEach(filter => filter.addEventListener('click', () => {
    const category = filter.dataset.channelFilter;
    channelFilters.forEach(item => item.setAttribute('aria-pressed', String(item === filter)));
    liveButtons.forEach(item => { item.hidden = category !== 'all' && item.dataset.liveKind !== category; });
    const headings = mediaHub.querySelectorAll('.channel-group-title');
    headings[0].hidden = category !== 'all' && category !== 'live';
    headings[1].hidden = category === 'live';
  }));
  liveButtons.forEach(button => button.addEventListener('click', () => {
    video.pause();
    stopRadio();
    liveButtons.forEach(item => item.classList.toggle('active', item === button));
    const source = new URL(button.dataset.liveEmbed);
    if (!['www.youtube.com', 'www.youtube-nocookie.com', 'rutube.ru'].includes(source.hostname)) return;
    source.searchParams.set('autoplay', '1');
    liveFrame.src = source.toString();
    liveFrame.title = `${button.dataset.liveKind === 'live' ? 'Прямой эфир' : 'Фильм'}: ${button.dataset.liveTitle}`;
    liveFrame.hidden = false;
    livePlaceholder.hidden = true;
    mediaHub.querySelector('#live-title').textContent = button.dataset.liveTitle;
    mediaHub.querySelector('#live-indicator').textContent = button.dataset.liveKind === 'live' ? '● ПРЯМОЙ ЭФИР' : '▶ КИНО ПО ЗАПРОСУ';
  }));

  const updateVideoPlay = () => { videoPlay.textContent = video.paused ? '▶ Смотреть' : 'Ⅱ Пауза'; };
  async function selectTrack(index) {
    trackIndex = (index + tracks.length) % tracks.length;
    const track = tracks[trackIndex];
    if (video.getAttribute('src') !== track.dataset.video) {
      video.src = track.dataset.video;
      video.load();
    }
    videoTitle.textContent = track.dataset.title;
    tracks.forEach((item, position) => {
      item.classList.toggle('active', position === trackIndex);
      item.setAttribute('aria-pressed', String(position === trackIndex));
    });
    stopLive();
    stopRadio();
    try { await video.play(); } catch (error) { updateVideoPlay(); }
  }
  tracks.forEach((track, index) => track.addEventListener('click', () => selectTrack(index)));
  videoPlay.addEventListener('click', () => {
    if (!video.getAttribute('src')) selectTrack(trackIndex);
    else if (video.paused) { stopRadio(); video.play().catch(() => {}); }
    else video.pause();
  });
  mediaHub.querySelector('#tv-next').addEventListener('click', () => selectTrack(trackIndex + 1));
  mediaHub.querySelector('#tv-fullscreen').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else (video.requestFullscreen || video.webkitEnterFullscreen)?.call(video);
  });
  video.addEventListener('play', updateVideoPlay);
  video.addEventListener('pause', updateVideoPlay);
  video.addEventListener('ended', () => {
    if (mediaHub.querySelector('#tv-continuous').checked) selectTrack(trackIndex + 1);
    else updateVideoPlay();
  });
  video.addEventListener('error', () => { videoTitle.textContent = 'Видео не удалось открыть'; });
  tracks[0].classList.add('active');
  tracks[0].setAttribute('aria-pressed', 'true');

  const searchForm = mediaHub.querySelector('#radio-search');
  const queryInput = mediaHub.querySelector('#radio-query');
  const radioStatus = mediaHub.querySelector('#radio-status');
  const radioResults = mediaHub.querySelector('#radio-results');
  const radioSentinel = mediaHub.querySelector('#radio-sentinel');
  const radioBox = mediaHub.querySelector('#radio-player-box');
  const radioTitle = mediaHub.querySelector('#radio-title');
  const genreBrowser = mediaHub.querySelector('#radio-genre-browser');
  const genreList = mediaHub.querySelector('#radio-genre-list');
  const genreSentinel = mediaHub.querySelector('#radio-genre-sentinel');
  const genreQuery = mediaHub.querySelector('#radio-genre-query');
  const mirrors = ['de1.api.radio-browser.info', 'nl1.api.radio-browser.info'];
  const pageSize = 40;
  let radioSearch = null;
  let radioOffset = 0;
  let radioLoading = false;
  let radioFinished = true;
  let radioGeneration = 0;
  const shownStations = new Set();
  let genreOffset = 0;
  let genreLoading = false;
  let genreFinished = false;
  let genreFilter = '';
  let genreGeneration = 0;

  async function radioFetch(path, signal) {
    for (const mirror of mirrors) {
      try {
        const response = await fetch(`https://${mirror}${path}`, {signal});
        if (!response.ok) throw new Error('Directory unavailable');
        return await response.json();
      } catch (error) {
        if (signal?.aborted) throw error;
      }
    }
    throw new Error('Directory unavailable');
  }
  const validStream = station => {
    try {
      const url = new URL(station.url_resolved);
      return url.protocol === 'https:' && Number(station.lastcheckok) === 1 && !Number(station.hls) && ['MP3', 'AAC', 'AAC+'].includes(String(station.codec).toUpperCase());
    } catch (error) { return false; }
  };
  function addStation(station) {
    const id = station.stationuuid || station.url_resolved;
    if (shownStations.has(id)) return;
    shownStations.add(id);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'radio-station';
    const name = document.createElement('strong');
    name.textContent = station.name || 'Радиостанция';
    const details = document.createElement('small');
    details.textContent = [station.countrycode, station.tags?.split(',').slice(0, 2).join(' · ')].filter(Boolean).join(' · ');
    button.append(name, details);
    button.addEventListener('click', async () => {
      video.pause();
      stopLive();
      radioAudio.src = station.url_resolved;
      radioTitle.textContent = station.name || 'Радиостанция';
      radioBox.hidden = false;
      radioResults.querySelectorAll('.radio-station').forEach(item => item.classList.toggle('active', item === button));
      radioStatus.textContent = `Подключаемся: ${station.name}…`;
      try { await radioAudio.play(); radioStatus.textContent = `Играет: ${station.name}`; }
      catch (error) { radioStatus.textContent = 'Эта станция не ответила. Выберите другую.'; }
    });
    radioResults.append(button);
  }
  async function loadMoreStations() {
    if (!radioSearch || radioLoading || radioFinished || mediaHub.querySelector('#panel-radio').hidden) return;
    radioLoading = true;
    const generation = radioGeneration;
    const params = new URLSearchParams({[radioSearch.type]: radioSearch.term, hidebroken: 'true', order: 'votes', reverse: 'true', limit: String(pageSize), offset: String(radioOffset)});
    radioStatus.textContent = radioOffset ? 'Загружаем ещё станции…' : 'Ищем радиостанции…';
    try {
      const stations = await radioFetch(`/json/stations/search?${params}`, radioRequest.signal);
      if (generation !== radioGeneration) return;
      radioOffset += stations.length;
      stations.filter(validStream).forEach(addStation);
      radioFinished = stations.length < pageSize;
      radioSentinel.hidden = radioFinished;
      radioStatus.textContent = shownStations.size ? `Показано станций: ${shownStations.size}${radioFinished ? '.' : ' · прокрутите ниже для загрузки.'}` : 'Подходящих станций пока нет. Попробуйте другой жанр.';
      if (!radioFinished && !stations.some(validStream)) setTimeout(loadMoreStations, 200);
      else if (!radioFinished) setTimeout(() => {
        if (radioSentinel.getBoundingClientRect().top < innerHeight + 600) loadMoreStations();
      }, 100);
    } catch (error) {
      if (generation === radioGeneration && !radioRequest.signal.aborted) {
        radioStatus.textContent = 'Каталог временно недоступен. Повторите поиск позже.';
        radioSentinel.hidden = true;
      }
    } finally {
      if (generation === radioGeneration) radioLoading = false;
    }
  }
  function searchStations(term, type = 'name') {
    radioRequest?.abort();
    radioRequest = new AbortController();
    radioGeneration++;
    radioSearch = {term, type};
    radioOffset = 0;
    radioLoading = false;
    radioFinished = false;
    shownStations.clear();
    radioResults.replaceChildren();
    radioSentinel.hidden = false;
    loadMoreStations();
  }
  searchForm.addEventListener('submit', event => {
    event.preventDefault();
    const term = queryInput.value.trim();
    if (term) searchStations(term);
  });
  mediaHub.querySelectorAll('[data-radio-genre]').forEach(button => button.addEventListener('click', () => {
    queryInput.value = button.textContent.trim();
    searchStations(button.dataset.radioGenre, 'tag');
  }));
  new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) loadMoreStations();
  }, {rootMargin: '600px'}).observe(radioSentinel);
  radioSentinel.addEventListener('click', loadMoreStations);

  async function loadMoreGenres() {
    if (genreLoading || genreFinished || genreBrowser.hidden || mediaHub.querySelector('#panel-radio').hidden) return;
    genreLoading = true;
    const generation = genreGeneration;
    const params = new URLSearchParams({order: 'stationcount', reverse: 'true', hidebroken: 'true', limit: '50', offset: String(genreOffset)});
    const suffix = genreFilter ? `/${encodeURIComponent(genreFilter)}` : '';
    genreSentinel.textContent = 'Загружаем жанры…';
    try {
      const genres = await radioFetch(`/json/tags${suffix}?${params}`);
      if (generation !== genreGeneration) return;
      genreOffset += genres.length;
      genres.forEach(genre => {
        if (!genre.name || Number(genre.stationcount) < 1) return;
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${genre.name} · ${genre.stationcount}`;
        button.addEventListener('click', () => {
          queryInput.value = genre.name;
          searchStations(genre.name, 'tag');
        });
        genreList.append(button);
      });
      genreFinished = genres.length < 50;
      genreSentinel.textContent = genreFinished ? 'Все найденные жанры загружены.' : 'Загрузить ещё жанры';
      genreSentinel.disabled = genreFinished;
      if (!genreFinished) setTimeout(() => {
        if (genreSentinel.getBoundingClientRect().top < innerHeight + 500) loadMoreGenres();
      }, 100);
    } catch (error) {
      if (generation === genreGeneration) genreSentinel.textContent = 'Жанры временно недоступны.';
    } finally {
      if (generation === genreGeneration) genreLoading = false;
    }
  }
  mediaHub.querySelector('#radio-all-genres').addEventListener('click', () => {
    genreBrowser.hidden = !genreBrowser.hidden;
    if (!genreBrowser.hidden && !genreList.children.length) loadMoreGenres();
  });
  let genreTimer;
  genreQuery.addEventListener('input', () => {
    clearTimeout(genreTimer);
    genreTimer = setTimeout(() => {
      genreGeneration++;
      genreFilter = genreQuery.value.trim();
      genreOffset = 0;
      genreLoading = false;
      genreFinished = false;
      genreList.replaceChildren();
      genreSentinel.disabled = false;
      loadMoreGenres();
    }, 250);
  });
  new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) loadMoreGenres();
  }, {rootMargin: '500px'}).observe(genreSentinel);
  genreSentinel.addEventListener('click', loadMoreGenres);

  mediaHub.querySelector('#radio-stop').addEventListener('click', () => {
    radioAudio.pause();
    radioAudio.removeAttribute('src');
    radioAudio.load();
    radioStatus.textContent = 'Радио остановлено.';
    radioBox.hidden = true;
  });
  radioAudio.addEventListener('error', () => {
    if (radioAudio.src) radioStatus.textContent = 'Поток недоступен в вашем регионе или временно не работает. Выберите другую станцию.';
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { video.pause(); stopRadio(); stopLive(); }
  });
}
