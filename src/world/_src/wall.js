(function () {
  'use strict';

  // Камера у стены, когда в адресе #notes: работает кнопка «назад» и прямая ссылка.
  // Отсюда же уход со стены на страницу группы и возвращение к стене; сам переход
  // между страницами делает браузер (vt.css), здесь только то, что до и после него.
  var hero = document.getElementById('hero');
  var panel = hero.querySelector('.panel');
  var ui = document.getElementById('wallui');
  var crumb = document.getElementById('crumb');
  var cards = Array.prototype.slice.call(panel.querySelectorAll('.card'));
  var groups = Array.prototype.slice.call(ui.querySelectorAll('.group'));
  var sigils = Array.prototype.slice.call(hero.querySelectorAll('.sigil'));
  var caps = Array.prototype.slice.call(hero.querySelectorAll('.keys kbd'));
  var compact = window.matchMedia('(hover: none), (max-width: 1100px)');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // В каждом из двух мест выбран один пункт: карточка в комнате, группа у стены.
  // Курсор и клавиши W/S двигают один и тот же выбор.
  var card = 0;
  var group = 0;
  // Пока камера едет к стене, здесь таймер: знак ждет, когда она доедет
  var drawTimer = null;

  function atWall() { return hero.classList.contains('at-wall'); }

  function pickCard(i) {
    card = (i + cards.length) % cards.length;
    cards.forEach(function (c, n) { c.classList.toggle('is-active', n === card); });
  }

  // Знак на стене рисуется для выбранной группы; show=false гасит все.
  function pickGroup(i, show) {
    group = (i + groups.length) % groups.length;
    var name = show === false ? null : groups[group].dataset.g;
    sigils.forEach(function (s) { s.classList.toggle('on', s.dataset.g === name); });
    groups.forEach(function (g) { g.classList.toggle('is-on', g.dataset.g === name); });
  }

  // Знак выбранной группы сразу, не дожидаясь камеры: выбор клавишами, уход, возврат
  function draw(i) {
    clearTimeout(drawTimer);
    drawTimer = null;
    pickGroup(i);
  }

  // Курсор на группе. Пока камера едет, группы проезжают под неподвижным курсором:
  // тогда наведение только выбирает группу, а знак рисуется, когда камера доедет.
  // Иначе он успевал дорисоваться на ходу.
  function hover(i) {
    if (drawTimer) group = i;
    else pickGroup(i);
  }

  function sync() {
    var wall = location.hash === '#notes';
    hero.classList.toggle('at-wall', wall);
    panel.inert = wall;
    ui.inert = !wall;
    crumb.textContent = wall ? 'заметки' : 'главная';
    clearTimeout(drawTimer);
    drawTimer = null;
    pickGroup(group, false);
    // Знак проявляется, когда камера уже доехала. Без движения она у стены сразу
    if (wall) drawTimer = setTimeout(function () { draw(group); }, still ? 0 : 1300);
  }

  function leave() {
    history.pushState('', '', location.pathname + location.search);
    sync();
  }

  // Уход на страницу группы. Пауза перед уходом: остальные группы гаснут, ореол знака
  // гаснет, вспыхивает и втягивается в линию, и знак моргает. 350 мс = длительность
  // sigil-pulse и sigil-blink в room.css.
  function go(g, n) {
    if (hero.classList.contains('is-going')) return;
    draw(n);
    hero.classList.add('is-going');
    g.classList.add('is-going');
    setTimeout(function () { location.href = g.href; }, still ? 0 : 350);
  }

  // :active на сенсорном экране может сработать только при отпускании.
  // Начинаем подсветку сразу, не задерживая переход по ссылке.
  cards.concat(groups).forEach(function (item) {
    item.addEventListener('pointerdown', function (e) {
      if (!compact.matches || e.button || item.getAttribute('aria-disabled') === 'true') return;
      item.animate([{ borderColor: 'var(--tap-border)' }, {}], 200);
    });
  });

  cards.forEach(function (c, n) {
    c.addEventListener('mouseenter', function () { pickCard(n); });
    c.addEventListener('focus', function () { pickCard(n); });
  });

  groups.forEach(function (g, n) {
    g.addEventListener('mouseenter', function () { hover(n); });
    g.addEventListener('focus', function () { hover(n); });
    g.addEventListener('click', function (e) {
      // Группа без заметок: знак рисуется, но перейти некуда
      if (g.getAttribute('aria-disabled') === 'true') {
        e.preventDefault();
        pickGroup(n);
        return;
      }
      // Открытие в новой вкладке остается обычной ссылкой
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      // На узком экране знака на стене нет, ждать вспышки не нужно.
      if (window.matchMedia('(max-width: 1100px)').matches) return;
      e.preventDefault();
      go(g, n);
    });
  });

  document.getElementById('back').addEventListener('click', leave);

  // WASD и стрелки. e.code не зависит от раскладки: на русской W - это «Ц».
  var KEYS = {
    KeyW: 'w', ArrowUp: 'w',
    KeyS: 's', ArrowDown: 's',
    KeyA: 'a', ArrowLeft: 'a',
    KeyD: 'd', ArrowRight: 'd'
  };

  function flash(k) {
    caps.forEach(function (cap) {
      if (cap.dataset.k !== k) return;
      cap.classList.add('hit');
      setTimeout(function () { cap.classList.remove('hit'); }, 160);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && atWall()) { leave(); return; }

    var k = KEYS[e.code];
    if (!k || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    e.preventDefault();
    flash(k);

    var step = k === 'w' ? -1 : k === 's' ? 1 : 0;
    if (atWall()) {
      if (step) {
        draw(group + step);
        if (compact.matches) groups[group].focus();
      } else if (k === 'd') groups[group].click();
      else leave();
    } else {
      if (step) {
        pickCard(card + step);
        if (compact.matches) cards[card].focus();
      } else if (k === 'd') cards[card].click();
    }
  });

  // Возврат кнопкой «назад»: страница достается из кеша такой, какой с нее ушли.
  // Метку возврата к стене (ниже) читает только свежая загрузка; из кеша она не нужна,
  // но ее надо снять, иначе следующая загрузка с #notes покажет знак без рисования.
  window.addEventListener('pageshow', function (e) {
    hero.classList.remove('is-going');
    groups.forEach(function (g) { g.classList.remove('is-going'); });
    if (e.persisted) {
      try { sessionStorage.removeItem('wall'); } catch (err) {}
    }
  });

  window.addEventListener('hashchange', sync);
  pickCard(0);
  sync();

  // Возврат по ссылке со страницы группы (метку ставит note-group.js): знак уже на
  // стене, заново его не рисуем, иначе ему не из чего вырасти
  var from = null;
  try {
    from = sessionStorage.getItem('wall');
    sessionStorage.removeItem('wall');
  } catch (e) {}

  if (from && location.hash === '#notes') {
    hero.classList.add('is-instant');
    groups.forEach(function (g, n) {
      if (g.dataset.g === from) draw(n);
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.remove('is-instant'); });
    });
  }
})();
