// Film catalog from the official Mosfilm RUTUBE channel. The curated cards remain usable if its API blocks a visitor's browser.
(() => {
  const panel = document.querySelector('#panel-films');
  if (!panel) return;
  const seeds = [
    ['Решение о ликвидации · 1–2 серии','action','yt:mTcCpSn4xD8'],
    ['Решение о ликвидации · 3–4 серии','action','yt:qQ_D_oXLVCk'],
    ['Белый тигр','war','yt:Tdu4FUMZq88'],
    ['Операция «Ы»','comedy','yt:7ICl3sPny94'],
    ['Солярис','scifi','74ef826bbe750918b3baac15c118f1a8'],
    ['Ты и я','drama','ad91b379330d7ec30cad032ca7128312'],
    ['Тегеран-43','drama','5f83bbd91f807570c0894fd30e2fe0b6'],
    ['Красная палатка','adventure','dcd9dcbf08d177d51656c01dd7bd75b4'],
    ['Причалы','drama','46077646e8d393fac56a4a1ca64b9619'],
    ['Деловые люди','comedy','b13ef664275a06c4dc6e46337cc52719'],
    ['Гранатовый браслет','romance','01a787842a4825f7d1ad5b32ef884949'],
    ['Гори, гори, моя звезда','comedy','90bd6d6e5386629a5acb4ee79ae5a5e9'],
    ['Земля Санникова','adventure','517a03c96cb712b66c3490e8c5460271'],
    ['Внимание, черепаха!','family','591b87fe05726931c18aeb7d55bcd109'],
    ['Взлёт','drama','22949ecd4e36c4abe450c4309529d927'],
    ['Дядя Ваня','drama','e965b253d09f6359d71ea3e328740503'],
    ['Первый учитель','drama','2b20fbd25503fc60231ec9577ebc2748'],
    ['По прозвищу «Зверь»','action','f9fddf8e570a62c744b20459f7ba9209'],
    ['Председатель · серия 2','drama','47e3db017954bba9bda9803941f13e56'],
    ['Председатель · серия 1','drama','90ee7225dcc6c17a9b0fcb267447551b'],
    ['Ещё раз про любовь','romance','0648fd5f7438d672b72c5d50c0b8cf2b'],
    ['Дайте жалобную книгу','comedy','7ac9df1b7bc81d726262bc363bece056'],
    ['Иваново детство','war','e76bfe1f071d9a938e284cb359523a24']
  ];
  const names = {action:'Боевик',comedy:'Комедия',drama:'Драма',scifi:'Фантастика',war:'Военный',adventure:'Приключения',romance:'Мелодрама',detective:'Детектив',family:'Семейный'};
  const films = new Map(seeds.map(([title,genre,id]) => [id,{title,genre,id}]));
  const grid = panel.querySelector('#film-grid');
  const status = panel.querySelector('#film-status');
  const more = panel.querySelector('#film-more');
  const count = panel.querySelector('#film-count');
  const frame = panel.querySelector('#film-frame');
  const player = panel.querySelector('#film-player');
  let genre = 'all', query = '', visible = 18, page = 1, finished = false, loading = false, apiFailed = false, started = false;
  const classify = title => {
    const t = title.toLowerCase();
    if (/боевик|экшен/.test(t)) return 'action';
    if (/фантастик|космич/.test(t)) return 'scifi';
    if (/военн|войн/.test(t)) return 'war';
    if (/детектив|триллер/.test(t)) return 'detective';
    if (/приключен|вестерн|сказк/.test(t)) return 'adventure';
    if (/мелодрам|любов/.test(t)) return 'romance';
    if (/семейн|детск|мультфильм/.test(t)) return 'family';
    if (/комеди|трагикомеди/.test(t)) return 'comedy';
    return 'drama';
  };
  function render() {
    const matches = [...films.values()].filter(film => (genre === 'all' || film.genre === genre) && film.title.toLocaleLowerCase('ru').includes(query));
    count.textContent = `${films.size} фильмов в каталоге`;
    grid.replaceChildren();
    matches.slice(0,visible).forEach(film => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'film-card';
      const art = document.createElement('span'); art.className = 'film-card-art';
      if (!film.id.startsWith('yt:')) {
        const img = document.createElement('img'); img.loading = 'lazy'; img.alt = '';
        img.src = `https://rutube.ru/api/video/${film.id}/thumbnail/?redirect=1`;
        img.onerror = () => img.remove(); art.append(img);
      }
      const play = document.createElement('span'); play.className = 'film-card-play'; play.textContent = '▶'; art.append(play);
      const info = document.createElement('span'); info.className = 'film-card-info';
      const title = document.createElement('strong'); title.textContent = film.title;
      const tag = document.createElement('small'); tag.textContent = `${names[film.genre]} · Мосфильм`;
      info.append(title,tag); button.append(art,info);
      button.addEventListener('click', () => playFilm(film)); grid.append(button);
    });
    more.hidden = matches.length <= visible && (finished || apiFailed);
    more.textContent = loading ? 'Загружаем фильмы…' : matches.length > visible ? 'Показать ещё фильмы ↓' : 'Загрузить новые фильмы ↓';
    more.disabled = loading;
    status.textContent = loading ? 'Загружаем каталог «Мосфильма»…' : matches.length ? `Найдено: ${matches.length}${finished || apiFailed ? '' : '+'}` : apiFailed ? 'В доступном каталоге ничего не найдено.' : 'Ищем фильмы в каталоге…';
  }
  function playFilm(film) {
    document.querySelector('#live-frame')?.setAttribute('src','about:blank');
    const url = film.id.startsWith('yt:') ? `https://www.youtube-nocookie.com/embed/${film.id.slice(3)}?autoplay=1` : `https://rutube.ru/play/embed/${film.id}/?autoplay=1`;
    frame.src = url; frame.title = `Фильм: ${film.title}`;
    panel.querySelector('#film-title').textContent = film.title;
    player.hidden = false; player.scrollIntoView({behavior:'smooth',block:'center'});
  }
  window.stopFilm = () => { frame.src = 'about:blank'; player.hidden = true; };
  panel.querySelector('#film-close').addEventListener('click', window.stopFilm);
  panel.querySelector('#film-query').addEventListener('input', event => { query = event.target.value.trim().toLocaleLowerCase('ru'); visible = 18; render(); });
  panel.querySelectorAll('[data-film-genre]').forEach(button => button.addEventListener('click', () => {
    genre = button.dataset.filmGenre; visible = 18;
    panel.querySelectorAll('[data-film-genre]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    render();
  }));
  async function loadPage() {
    if (loading || finished || apiFailed) return;
    loading = true; render();
    try {
      const response = await fetch(`https://rutube.ru/api/video/person/25963146/?page=${page}&limit=40`, {mode:'cors'});
      if (!response.ok) throw new Error('Каталог недоступен');
      const data = await response.json();
      const entries = data.results || [];
      entries.forEach(item => {
        const id = String(item.id || ''); const title = String(item.title || '').trim();
        const duration = Number(item.duration || 0);
        if (!/^[a-f0-9]{32}$/i.test(id) || !title || duration < 2400 || item.is_paid || item.is_live) return;
        if (/фрагмент|трейлер|анонс|интервью|shorts|тизер/i.test(title)) return;
        if (!films.has(id)) films.set(id,{id,title,genre:classify(title)});
      });
      page++; finished = !data.has_next && (!data.next || entries.length < 40);
    } catch (_) { apiFailed = true; }
    finally { loading = false; render(); }
  }
  more.addEventListener('click', () => { if (visible < films.size) { visible += 18; render(); } else loadPage().then(() => {visible += 18; render();}); });
  window.startFilms = () => { if (!started) { started = true; loadPage(); } };
  render();
})();
