/*!
 * BNCP PM 공통 모듈 — assets/common.js · v2026.12.26-qr
 *  window.BNCP_PM 단일 상수/유틸:
 *   - VERSION         : 'v2026.12.26-qr'  ← 다음 버전은 이 한 줄만 바꾸면 5개 페이지 버전 배지가 모두 갱신됨
 *   - SHEET_URL       : bncp-pm Apps Script 배포(/exec) 주소 (단일 상수)
 *   - BASELINE_URL    : './db-baseline-records.json' (단일 원본 기준 데이터)
 *   - ADMIN_TOKEN_KEY : 'bncp-pm-token' (sessionStorage 관리자 토큰 키)
 *   - esc(s), getToken(), loadBaseline(), renderVersionBadge()
 *  각 HTML 은 인라인 스크립트에서 `window.BNCP_PM && window.BNCP_PM.SHEET_URL` 형태로 참조하고,
 *  common.js 가 로드되지 않은 경우를 대비해 기존 리터럴 폴백을 유지한다.
 */
(function (global) {
  'use strict';

  var VERSION = 'v2026.12.26-qr';
  var SHEET_URL = 'https://script.google.com/macros/s/AKfycbwH_ZGP84e5fVUfs0VCK4dsQnN2zKbi5DwQfkwR_cFUPOI4bgQ3TgYdJw5wlY0YY3RH/exec';
  var BASELINE_URL = './db-baseline-records.json';
  var ADMIN_TOKEN_KEY = 'bncp-pm-token';

  /** HTML 이스케이프 (& < > " ') */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /** sessionStorage 의 관리자 토큰 (없으면 '') */
  function getToken() {
    try { return sessionStorage.getItem(ADMIN_TOKEN_KEY) || ''; } catch (e) { return ''; }
  }

  /** 단일 원본 기준 데이터(db-baseline-records.json) 로드 — 캐시 금지 (cache:'no-store') */
  function loadBaseline() {
    if (typeof fetch !== 'function') return Promise.reject(new Error('fetch unavailable'));
    return fetch(BASELINE_URL, { cache: 'no-store' }).then(function (r) {
      if (!r || !r.ok) throw new Error('HTTP ' + (r ? r.status : 'ERR'));
      return r.json();
    }).then(function (data) {
      if (Object.prototype.toString.call(data) !== '[object Array]') throw new Error('invalid baseline json');
      return data;
    });
  }

  /** 버전 배지를 넣을 푸터 위치 결정 (페이지의 기존 .foot / #foot / #footTxt / #footNote 바로 아래) */
  function footerAnchor() {
    var slot = document.querySelector('[data-bncp-ver-slot]');
    if (slot) return { host: slot, after: null };
    var exist = document.querySelector('footer.bncp-footer');
    if (exist) return { host: exist, after: null };
    var ref = document.getElementById('foot') || document.getElementById('footTxt') ||
      document.getElementById('footNote') || document.querySelector('p.foot, .foot');
    if (ref && ref.parentNode) {
      if (ref.id === 'footNote' && ref.closest) {
        var sec = ref.closest('section.flow-strip');
        if (sec && sec.parentNode) return { host: null, after: sec };
      }
      return { host: null, after: ref };
    }
    return { host: document.querySelector('main') || document.body, after: null };
  }

  /** 각 페이지 푸터에 깔끔한 버전 배지(`v2026.12.26-qr`)를 자동 주입 — 중복 호출 안전 */
  function renderVersionBadge() {
    try {
      if (typeof document === 'undefined' || !document.createElement) return null;
      var existing = document.querySelector('.bncp-ver-badge[data-bncp-ver]');
      if (existing) return existing;
      var foot = document.querySelector('footer.bncp-footer');
      if (!foot) {
        var anchor = footerAnchor();
        foot = document.createElement('footer');
        foot.className = 'bncp-footer no-print';
        foot.setAttribute('data-bncp-footer', '');
        if (anchor.host) anchor.host.appendChild(foot);
        else if (anchor.after && anchor.after.parentNode) anchor.after.parentNode.insertBefore(foot, anchor.after.nextSibling);
      }
      var badge = document.createElement('span');
      badge.className = 'bncp-ver-badge';
      badge.setAttribute('data-bncp-ver', VERSION);
      badge.setAttribute('title', 'BNCP PM ' + VERSION + ' · assets/common.js VERSION');
      badge.textContent = VERSION;
      foot.appendChild(badge);
      return badge;
    } catch (e) { return null; }
  }

  global.BNCP_PM = {
    VERSION: VERSION,
    SHEET_URL: SHEET_URL,
    BASELINE_URL: BASELINE_URL,
    ADMIN_TOKEN_KEY: ADMIN_TOKEN_KEY,
    esc: esc,
    getToken: getToken,
    loadBaseline: loadBaseline,
    renderVersionBadge: renderVersionBadge
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', renderVersionBadge);
    } else {
      renderVersionBadge();
    }
  }
})(typeof window !== 'undefined' ? window : this);
