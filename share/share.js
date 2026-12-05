/*
 * 데이터셰르파 카카오톡 공유 페이지 공통 스크립트
 *
 * 하는 일
 *  1) 받는 분 화면: 아무것도 하지 않음 (이미지와 글만 보임)
 *  2) 보내는 분 화면(주소 끝에 #send): "카톡으로 보내기" 묶음표를 보여 줌
 *     - 받는 분 명단을 붙여 넣으면 10명씩 묶음을 만들어 줌
 *     - 묶음마다 버튼을 누르면 카톡 친구 선택 창이 열림 (한 번에 최대 10명)
 *     - 보낸 묶음은 체크되어 이 기기(브라우저)에만 저장됨. 서버로 가지 않음
 *
 * 카드에 들어가는 제목, 설명, 이미지는 각 페이지의 og:title, og:description,
 * og:image 태그에서 읽습니다. 페이지마다 그 세 줄만 고치면 됩니다.
 */
(function () {
  'use strict';

  // ▼▼▼ 카카오 개발자 사이트에서 받은 JavaScript 키를 따옴표 안에 붙여 넣으세요 ▼▼▼
  var KAKAO_JS_KEY = '';
  // ▲▲▲ (안내서: 카카오톡 공유 설정 안내) ▲▲▲

  var SDK_URL = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';
  var BATCH = 10; // 카카오톡 공유 한 번에 고를 수 있는 친구 수

  if (location.hash !== '#send') {
    window.addEventListener('hashchange', function () { if (location.hash === '#send') location.reload(); });
    return;
  }

  function meta(p) {
    var el = document.querySelector('meta[property="' + p + '"]');
    return el ? el.getAttribute('content') : '';
  }

  var slug = location.pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '').split('/').pop() || 'share';
  var STORE = 'ds-share:' + slug;
  var pageUrl = location.origin + location.pathname;
  var card = {
    title: meta('og:title') || document.title,
    description: meta('og:description'),
    imageUrl: meta('og:image'),
    button: (document.body.getAttribute('data-share-button') || '자세히 보기')
  };

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; }
  }
  function save(s) { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) {} }

  var state = load();
  if (!state.sent) state.sent = {};
  if (!state.total) state.total = 300;
  if (state.names == null) state.names = '';

  // ---------- 화면 만들기 ----------
  var panel = document.createElement('section');
  panel.className = 'sh-panel';
  panel.setAttribute('aria-label', '카카오톡 묶음 보내기');
  panel.innerHTML =
    '<div class="sh-wrap">' +
    '<p class="sh-eyebrow">보내는 분 전용 화면 · 이 화면은 받는 분께 보이지 않아요</p>' +
    '<h2>카톡으로 10명씩 보내기</h2>' +
    '<div class="sh-preview"><img alt="" class="sh-thumb"><div><strong class="sh-ptitle"></strong><p class="sh-pdesc"></p></div></div>' +
    '<p class="sh-warn" hidden></p>' +
    '<details class="sh-names"><summary>받는 분 명단 넣기 (선택)</summary>' +
    '<p class="sh-help">한 줄에 한 분씩 이름을 붙여 넣으면 10명씩 묶어 보여 드려요. 친구 선택 창에서 그 이름을 찾아 고르면 됩니다. 명단은 이 기기에만 저장되고 홈페이지에는 올라가지 않아요.</p>' +
    '<textarea rows="6" placeholder="홍길동 원장님&#10;김미용 원장님&#10;..."></textarea>' +
    '<div class="sh-row"><label>명단이 없으면 총 인원 <input type="number" min="1" max="2000" class="sh-total"> 명</label>' +
    '<button type="button" class="sh-apply">묶음 다시 만들기</button></div>' +
    '</details>' +
    '<div class="sh-progress"><div class="sh-bar"><span></span></div><p class="sh-count"></p></div>' +
    '<ol class="sh-list"></ol>' +
    '<div class="sh-row sh-foot"><button type="button" class="sh-reset">보낸 기록 모두 지우기</button>' +
    '<a class="sh-view" href="' + pageUrl + '" target="_blank" rel="noopener">받는 분 화면 보기</a></div>' +
    '</div>';
  document.body.insertBefore(panel, document.body.firstChild);

  var $ = function (s) { return panel.querySelector(s); };
  $('.sh-thumb').src = card.imageUrl;
  $('.sh-ptitle').textContent = card.title;
  $('.sh-pdesc').textContent = card.description;
  $('textarea').value = state.names;
  $('.sh-total').value = state.total;

  function warn(msg) { var w = $('.sh-warn'); w.textContent = msg; w.hidden = !msg; }

  function batches() {
    var names = state.names.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [], i;
    if (names.length) {
      for (i = 0; i < names.length; i += BATCH) out.push(names.slice(i, i + BATCH));
    } else {
      var n = Math.max(1, Math.ceil(state.total / BATCH));
      for (i = 0; i < n; i++) out.push(null);
    }
    return out;
  }

  function stamp(t) {
    var d = new Date(t);
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  function render() {
    var list = $('.sh-list'), bs = batches(), done = 0;
    list.innerHTML = '';
    bs.forEach(function (names, i) {
      var key = String(i + 1), sentAt = state.sent[key];
      if (sentAt) done++;
      var li = document.createElement('li');
      li.className = 'sh-item' + (sentAt ? ' is-sent' : '');
      var who = names ? names.join(', ') : ((i * BATCH + 1) + '~' + Math.min((i + 1) * BATCH, state.total) + '번째 분');
      li.innerHTML =
        '<label class="sh-check"><input type="checkbox"' + (sentAt ? ' checked' : '') + '><span class="sh-no">' + key + '묶음</span></label>' +
        '<div class="sh-who"></div>' +
        '<button type="button" class="sh-send">' + (sentAt ? '다시 보내기' : '카톡으로 보내기') + '</button>';
      li.querySelector('.sh-who').textContent = who + (sentAt ? '  · 보냄 ' + stamp(sentAt) : '');
      li.querySelector('input').addEventListener('change', function (e) {
        if (e.target.checked) state.sent[key] = Date.now(); else delete state.sent[key];
        save(state); render();
      });
      li.querySelector('.sh-send').addEventListener('click', function () { send(key); });
      list.appendChild(li);
    });
    $('.sh-bar span').style.width = (bs.length ? done / bs.length * 100 : 0) + '%';
    $('.sh-count').textContent = bs.length + '묶음 중 ' + done + '묶음 보냄' + (done === bs.length ? ' · 모두 끝났어요!' : '');
  }

  // ---------- 카카오 SDK ----------
  var ready = null;
  function kakao() {
    if (ready) return ready;
    ready = new Promise(function (resolve, reject) {
      if (!KAKAO_JS_KEY) return reject(new Error('nokey'));
      if (window.Kakao) return resolve(window.Kakao);
      var s = document.createElement('script');
      s.src = SDK_URL; s.crossOrigin = 'anonymous';
      s.onload = function () { resolve(window.Kakao); };
      s.onerror = function () { reject(new Error('sdk')); };
      document.head.appendChild(s);
    }).then(function (K) {
      if (!K.isInitialized()) K.init(KAKAO_JS_KEY);
      return K;
    });
    ready.catch(function () { ready = null; });
    return ready;
  }

  function send(key) {
    warn('');
    kakao().then(function (K) {
      K.Share.sendDefault({
        objectType: 'feed',
        content: {
          title: card.title,
          description: card.description,
          imageUrl: card.imageUrl,
          link: { mobileWebUrl: pageUrl, webUrl: pageUrl }
        },
        buttons: [{ title: card.button, link: { mobileWebUrl: pageUrl, webUrl: pageUrl } }]
      });
      // 카카오는 "실제로 보냈는지"를 알려 주지 않아서, 버튼을 누르면 보낸 것으로 표시합니다.
      // 창을 닫고 안 보냈다면 체크를 풀어 주세요.
      state.sent[key] = Date.now(); save(state); render();
      if (window.gtag) gtag('event', 'kakao_share', { page: slug, batch: key });
    }).catch(function (e) {
      warn(e.message === 'nokey'
        ? '아직 카카오 키가 없어요. 안내서대로 카카오 개발자 사이트에서 JavaScript 키를 받아 share/share.js에 넣어 주세요.'
        : '카카오 공유 기능을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.');
    });
  }

  $('.sh-apply').addEventListener('click', function () {
    var names = $('textarea').value, total = parseInt($('.sh-total').value, 10) || 300;
    if ((names !== state.names || total !== state.total) && Object.keys(state.sent).length &&
        !window.confirm('묶음이 바뀌면 보낸 기록이 지워져요. 계속할까요?')) return;
    if (names !== state.names || total !== state.total) state.sent = {};
    state.names = names; state.total = total; save(state); render();
  });
  $('.sh-reset').addEventListener('click', function () {
    if (!window.confirm('보낸 기록을 모두 지울까요?')) return;
    state.sent = {}; save(state); render();
  });

  render();
})();
