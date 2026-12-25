'use strict';
// 화면 코드. 학습 내용은 data.js, 획순은 strokes.js, 그림은 art.js, 저장은 store.js에 있다.

// ───────── 작은 도구 ─────────
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickN = (arr, n, not = []) => shuffle(arr.filter(x => !not.includes(x))).slice(0, n);
const S = () => Store.state;
const save = () => Store.save();

const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); };

// ───────── 일본어 표기 ─────────
const FURI = /([\u3005\u4e00-\u9fff]+)\[([^\]]+)\]/g;
// 漢字[かな] → 후리가나, | 는 지운다
const ja = (s, cls = '') => `<span lang="ja"${cls ? ` class="${cls}"` : ''}>${esc(s).replace(FURI, '<ruby>$1<rt>$2</rt></ruby>').replace(/\|/g, '')}</span>`;
const reading = s => String(s).replace(FURI, '$2').replace(/\|/g, '');
const toHira = s => String(s).replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const toKata = s => String(s).replace(/[\u3041-\u3096]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));

// 한글 발음 (참고용)
const SMALLV = { ぁ: 0, ぃ: 20, ぅ: 13, ぇ: 5, ぉ: 8 };
const YOON = { ゃ: [2, 0], ゅ: [17, 13], ょ: [12, 8] };
const HG_WORD = { こんにちは: '콘니치와', こんばんは: '콘반와' };
// 띄어쓰기가 있는 문장은 어절 끝의 は/へ를 조사로 보고 "와/에"로 읽는다
function hg(s) {
  const r = toHira(reading(s)).trim();
  if (/\s/.test(r)) return r.split(/\s+/).map(t => {
    const m = t.match(/^(.+?)([はへ])([、。！？]*)$/);
    if (m && !HG_WORD[t.replace(/[、。！？]/g, '')]) return hgWord(m[1]) + (m[2] === 'は' ? '와' : '에') + m[3];
    return hgWord(t);
  }).join(' ');
  return hgWord(r);
}
function hgWord(s) {
  const src = s.replace(/\s+/g, '');
  const bare = src.replace(/[、。！？]/g, '');
  if (HG_WORD[bare]) return HG_WORD[bare];
  if (src === 'は') return '와';
  if (src === 'へ') return '에';
  const out = [];
  const last = () => { const c = out[out.length - 1]; return c && c.length === 1 && c >= '가' && c <= '힣' ? c.charCodeAt(0) - 0xac00 : -1; };
  const setLast = code => { out[out.length - 1] = String.fromCharCode(0xac00 + code); };
  for (const ch of src) {
    const L = last();
    if (ch === 'ん') { if (L >= 0 && L % 28 === 0) setLast(L + 4); else out.push('ㄴ'); }
    else if (ch === 'っ') { if (L >= 0 && L % 28 === 0) setLast(L + 19); }
    else if (YOON[ch]) { if (L >= 0) { const ini = Math.floor(L / 588); const v = [12, 13, 14].includes(ini) ? YOON[ch][1] : YOON[ch][0]; setLast((ini * 21 + v) * 28); } }
    else if (SMALLV[ch] !== undefined) { if (L >= 0) { const ini = Math.floor(L / 588); setLast((ini * 21 + SMALLV[ch]) * 28); } }
    else if (ch === 'ー') out.push('-');
    else if (HG[ch]) out.push(HG[ch]);
    else out.push(ch);
  }
  return out.join('');
}
const SMALL_NAME = { ゃ: '작은 や', ゅ: '작은 ゆ', ょ: '작은 よ', っ: '작은 つ', ー: '긴소리 표시' };
const soundOf = ch => { const h = toHira(ch); return SMALL_NAME[h] || SMALL_NAME[ch] || HG[h] || ''; };
const romaOf = ch => RO[toHira(ch)] || '';
const hgSpan = s => `<span class="hg">${esc(hg(s))}</span>`;

// ───────── 아이콘 (이모지 대신 SVG) ─────────
const IC = {
  today: '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>',
  map: '<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
  review: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg>',
  me: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
};
const sayBtn = (text, big = false, label = '소리 듣기') => `<button class="say${big ? ' l' : ''}" data-say="${esc(text)}" aria-label="${label}">${IC.sound}</button>`;
const CREDIT_SHORT = '획순 데이터: <a href="https://kanjivg.tagaini.net" target="_blank" rel="noopener">KanjiVG</a> (© Ulrich Apel), <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.ko" target="_blank" rel="noopener">CC BY-SA 3.0</a>';

// ───────── 학습 데이터 정리 ─────────
const WORD = {};   // 0~2세 단어
const CH = {};     // 글자 -> {ch, w, ko, uid}
const UNITS = [], U = {};
const addUnit = u => { UNITS.push(u); U[u.id] = u; };
const parseRow = s => s.split(',').map(x => { const [ch, w, ...m] = x.trim().split(' '); return { ch, w, ko: m.join(' ') }; });

BABY.forEach((b, i) => addUnit({ id: 'b' + i, age: i, kind: 'baby', title: b.n, desc: b.d, items: b.w.map(([jp, ko, adult]) => { WORD[jp] = { jp, ko, adult }; return jp; }) }));
HROWS.forEach((r, i) => { const it = parseRow(r[1]); it.forEach(x => CH[x.ch] = { ...x, uid: 'h' + i }); addUnit({ id: 'h' + i, age: i < 5 ? 3 : i < 10 ? 4 : 5, kind: 'kana', title: '히라가나 ' + r[0], desc: it.map(x => x.ch).join(' '), tip: r[2], items: it.map(x => x.ch) }); });
const VOC = {};   // 단어 단원 단어 -> {w, ko, uid}
const KJ = {};    // 한자 -> {k, hun, on, kun, ex, rd, mean, kr, uid}
const SENT = {};  // 's:단원:번호' -> {s, ko, d, re, g}
// 단어 단원. writes: 쓰기 단계에서 쓸 글자
const wordsUnit = (id, age, key, writes) => {
  const wu = WUNITS[key];
  const items = wu.w.split(',').map(x => { const t = x.trim(), i = t.indexOf(' '); const w = t.slice(0, i), ko = t.slice(i + 1); VOC[w] = { w, ko, uid: id }; return w; });
  addUnit({ id, age, kind: 'words', title: wu.n, desc: wu.d, tip: wu.tip, items, writes });
};
wordsUnit('greet', 3, 'greet', ['お', 'こ']);
wordsUnit('small', 5, 'small', ['ゃ', 'ゅ', 'ょ', 'っ']);
addUnit({ id: 's0', age: 5, kind: 'story', si: 0, title: '이야기: ' + STORY[0].n, desc: '히라가나로만 된 이야기' });
KROWS.forEach((r, i) => { const it = parseRow(r[1]); it.forEach(x => CH[x.ch] = { ...x, uid: 'k' + i }); addUnit({ id: 'k' + i, age: 6, kind: 'kana', title: '가타카나 ' + r[0], desc: it.map(x => x.ch).join(' '), tip: r[2], items: it.map(x => x.ch) }); });
wordsUnit('kword', 6, 'kword', ['ド', 'パ', 'ー']);
KANJI.forEach((g, i) => {
  const o = g[2] || {}; // 8세 이후 단원은 나이와 쓰기 선택(wopt)을 데이터에 적는다
  const items = g[1].trim().split('\n').map(l => { const [k, hun, on, kun, ex, rd, mean, kr] = l.split('|'); KJ[k] = { k, hun, on, kun, ex, rd, mean, kr, uid: 'j' + i, opt: !!o.wopt }; return k; });
  addUnit({ id: 'j' + i, age: o.age || (i < 5 ? 6 : 7), kind: 'kanji', title: '한자: ' + g[0], desc: items.join(' '), items, wopt: !!o.wopt });
});
GRAM.forEach((g, i) => {
  const items = g.s.map(([s, ko, d, re], j) => { const id = `s:${i}:${j}`; SENT[id] = { s, ko, d, re: !!re, g: i }; return id; });
  addUnit({ id: 'g' + i, age: g.age || (i < 5 ? 6 : 7), kind: 'gram', gi: i, title: '문장 ' + (i + 1) + '. ' + g.n, desc: g.d, tip: g.tip, items });
});
addUnit({ id: 's1', age: 7, kind: 'story', si: 1, title: '이야기: ' + STORY[1].n, desc: '짧은 이야기' });
addUnit({ id: 's2', age: 7, kind: 'story', si: 2, title: '이야기: ' + STORY[2].n, desc: '짧은 이야기' });

// 추천 순서
const ORDER = ['b0', 'b1', 'b2', 'h0', 'h1', 'h2', 'h3', 'h4', 'greet', 'h5', 'h6', 'h7', 'h8', 'h9', 'h10', 'h11', 'h12', 'h13', 'h14', 'small', 's0',
  'k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8', 'k9', 'kword', 'j0', 'g0', 'j1', 'g1', 'j2', 'g2', 'j3', 'g3', 'j4', 'g4',
  'j5', 'g5', 'j6', 'g6', 'j7', 'g7', 's1', 'j8', 'g8', 'j9', 'g9', 's2',
  'j10', 'g10'];
// 열린 단원. 새 단원은 data.js와 ORDER에 추가하면 지도에 나타난다
const READY = new Set(ORDER);
const START_AT = { zero: 0, hira: ORDER.indexOf('k0'), kata: ORDER.indexOf('j0') };
const STAGES = [
  { name: '집', ages: '0~2세', min: 0, max: 2 },
  { name: '유치원', ages: '3~5세', min: 3, max: 5 },
  { name: '초등 1학년', ages: '6~7세', min: 6, max: 7 },
  { name: '초등 2~3학년', ages: '8~9세', min: 8, max: 9 }
];
// 아직 열지 않은 단계: [이름, 배울 내용]
const LATER = [['초등 4~6학년 (10~12세)', '4~6학년 한자, 보통체 문장, 긴 글 읽기'], ['중학교와 고등학교', '중학 한자, 존댓말 기초, 수필과 소설'], ['대학과 회사', '경어, 이메일, 면접'], ['JLPT N5~N1 실전', '급수별 문제 유형, 모의고사']];
const stageOf = age => age <= 2 ? 0 : age <= 5 ? 1 : age <= 7 ? 2 : 3;
const sceneOf = st => scene(Math.min(st, 2)); // 8세 이후는 아직 학교 배경을 쓴다

const SK = {}; STROKES.forEach(x => SK[x.c] = x.s);

function nextIdx() {
  const s = S();
  for (let i = START_AT[s.start] || 0; i < ORDER.length; i++) if (!s.done[ORDER[i]]) return i;
  return ORDER.length;
}
function curAge() { const i = nextIdx(); return i < ORDER.length ? U[ORDER[i]].age : 8; }

// ───────── 음성 ─────────
const Voice = { ja: null, missing: false, checked: false };
function initVoice() {
  if (!('speechSynthesis' in window)) { Voice.missing = true; Voice.checked = true; return; }
  const f = () => {
    const list = speechSynthesis.getVoices();
    if (!list.length) return;
    Voice.ja = list.find(v => /^ja([-_]|$)/i.test(v.lang)) || null;
    const was = Voice.missing; Voice.checked = true; Voice.missing = !Voice.ja;
    if (was !== Voice.missing && TAB === 'today' && $('#ls').hidden) render();
  };
  f();
  speechSynthesis.addEventListener ? speechSynthesis.addEventListener('voiceschanged', f) : (speechSynthesis.onvoiceschanged = f);
  setTimeout(() => { if (!Voice.checked) { f(); if (!Voice.checked) { Voice.checked = true; Voice.missing = true; if (TAB === 'today' && $('#ls').hidden) render(); } } }, 2500);
}
let voiceWarned = false, voiceErrWarned = false;
// 휴대폰 브라우저 대응
// - 말하는 중인 문장 객체를 잡아 두지 않으면 일부 브라우저(안드로이드 크롬)가 지워 버려 소리가 끊긴다
// - cancel() 바로 뒤의 speak()를 무시하는 브라우저가 있어, 멈춘 경우에만 조금 뒤에 말한다
// - 아이폰 사파리는 사용자가 한 번 누르기 전에는 소리를 내지 않아, 첫 터치 때 소리 없는 문장으로 음성을 깨운다
const speaking = [];
function utter(text) {
  const u = new SpeechSynthesisUtterance(reading(text).replace(/\s+/g, '').replace(/（　）/g, '、'));
  u.lang = 'ja-JP';
  if (Voice.ja) u.voice = Voice.ja;
  u.rate = Number(S().settings.rate) || 1;
  u.onend = () => { const i = speaking.indexOf(u); if (i >= 0) speaking.splice(i, 1); };
  u.onerror = e => {
    u.onend();
    if (['canceled', 'interrupted'].includes(e.error) || voiceErrWarned) return;
    voiceErrWarned = true;
    toast('소리를 내지 못했어요. 무음 모드와 미디어 볼륨을 확인해 주세요. 계속 안 되면 내 기록 > 설정 > 일본어 음성을 보세요.', 5000);
  };
  speaking.push(u);
  return u;
}
function speakNow(list) {
  const ss = speechSynthesis, busy = ss.speaking || ss.pending;
  if (busy) ss.cancel();
  const go = () => { if (ss.paused) ss.resume(); list.forEach(t => ss.speak(utter(t))); };
  busy ? setTimeout(go, 80) : go();
}
function sayAll(list) {
  if (!('speechSynthesis' in window)) { toast('이 브라우저는 음성을 지원하지 않아요.'); return; }
  speakNow(list);
}
function say(text) {
  if (!('speechSynthesis' in window)) { toast('이 브라우저는 음성을 지원하지 않아요. "글자로 보기"를 눌러 주세요.'); return; }
  speakNow([text]);
  if (Voice.missing && !voiceWarned) { voiceWarned = true; toast('일본어 음성이 없어 발음이 어색할 수 있어요. 내 기록 > 설정에서 설치 방법을 볼 수 있어요.', 4500); }
}
let voiceUnlocked = false;
function unlockVoice(e) {
  if (voiceUnlocked || !('speechSynthesis' in window)) return;
  voiceUnlocked = true;
  if (e.target.closest && e.target.closest('[data-say]')) return; // 소리 버튼이면 그 소리가 깨워 준다
  const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'ja-JP';
  speaking.push(u); u.onend = u.onerror = () => { const i = speaking.indexOf(u); if (i >= 0) speaking.splice(i, 1); };
  speechSynthesis.speak(u);
}
['pointerup', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, unlockVoice, { capture: true, passive: true }));
const VOICE_HELP = `<p><b>일본어 음성 설치 방법</b></p>
<p>안드로이드: 설정 → 일반(또는 시스템) → 언어 → 텍스트 음성 변환 → Google 음성 엔진 설정 → 음성 데이터 설치 → 일본어</p>
<p>아이폰: 설정 → 손쉬운 사용 → 읽기 및 말하기 → 음성 → 일본어</p>
<p>소리가 전혀 안 나면: 아이폰은 옆면의 무음 스위치(또는 무음 모드)를 끄고, 안드로이드는 미디어 볼륨을 올려 주세요. 브라우저 앱 안의 미리보기 대신 Safari나 Chrome으로 열어 주세요.</p>
<p>윈도우: 설정 → 시간 및 언어 → 음성 → 음성 추가 → 일본어</p>
<p>설치한 뒤 브라우저를 다시 열어 주세요. 소리가 안 나도 듣기 문제마다 "글자로 보기"가 있어요.</p>`;

// ───────── 알림, 아래 창 ─────────
let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms); }
let sheetBack = null, sheetResolve = null;
function openSheet(html, label = '자세히') {
  if (sheetResolve) { const r = sheetResolve; sheetResolve = null; r(false); }
  const sh = $('#sheet'); sheetBack = document.activeElement;
  sh.setAttribute('aria-label', label); $('.shb', sh).onclick = null; $('.shb', sh).innerHTML = html; sh.hidden = false;
  (sh.querySelector('.shb button, .shb a') || $('.shx', sh)).focus();
  return $('.shb', sh);
}
function closeSheet() {
  const sh = $('#sheet'); if (sh.hidden) return;
  sh.hidden = true; $('.shb', sh).innerHTML = '';
  if (sheetBack && document.contains(sheetBack)) sheetBack.focus();
  if (sheetResolve) { const r = sheetResolve; sheetResolve = null; r(false); }
}
function ask(title, body, okLabel, danger = true) {
  return new Promise(res => {
    const b = openSheet(`<h2>${title}</h2><p>${body}</p><div class="next" style="width:100%"><button class="go" data-ok>${okLabel}</button><button class="alt" data-no>취소</button></div>`, title);
    if (!danger) { $('[data-ok]', b).style.background = 'var(--ink)'; $('[data-ok]', b).style.color = 'var(--bg)'; }
    sheetResolve = res;
    $('[data-ok]', b).onclick = () => { sheetResolve = null; closeSheet(); res(true); };
    $('[data-no]', b).onclick = () => closeSheet();
    $('[data-no]', b).focus();
  });
}

// ───────── 복습 간격 ─────────
const IV = [1, 3, 7, 14, 30];
function srsAdd(id) { const s = S().srs; if (!s[id]) s[id] = { b: 0, due: addDays(today(), 1), n: 0 }; }
function srsResult(id, ok) {
  const r = S().srs[id]; if (!r) return;
  if (ok) { r.b = Math.min(r.b + 1, IV.length - 1); r.due = addDays(today(), IV[r.b]); }
  else { r.b = 0; r.n++; r.due = addDays(today(), 1); }
}
const dueList = () => Object.keys(S().srs).filter(id => S().srs[id].due <= today());

// ───────── 기록, 앨범 ─────────
function bump() { const d = today(); S().days[d] = (S().days[d] || 0) + 1; }
function streak() {
  const days = S().days; let d = today(); if (!days[d]) d = addDays(d, -1);
  let n = 0; while (days[d] > 0) { n++; d = addDays(d, -1); }
  return n;
}
const ALBUM = [['born', '태어난 날'], ['word', '첫 단어'], ['char', '첫 히라가나'], ['kinder', '유치원 입학'], ['kata', '첫 가타카나'], ['school', '초등학교 입학'],
  ['kanji', '첫 한자'], ['sent', '첫 문장'], ['story', '첫 이야기'], ['review', '첫 복습'], ['diary', '첫 그림일기'], ['week', '7일 연속 공부']];
function album(key, text) { const a = S().album; if (a[key]) return false; a[key] = { d: today(), t: text }; return true; }
function ageAlbums() { const a = curAge(); if (a >= 3) album('kinder', '노란 모자를 썼어요'); if (a >= 6) album('school', '빨간 책가방을 멨어요'); }

// ───────── 설정 적용 ─────────
function applySettings() {
  const st = S().settings;
  document.body.classList.toggle('nohg', !st.hg);
  document.body.classList.toggle('nofuri', !st.furi);
  if (st.theme === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = st.theme;
}

// ═════════ 화면 ═════════
let TAB = 'today', MAPTAB = 'units', KANATAB = 'h';

function render() {
  applySettings();
  if (!S().start) { $('#nav').hidden = true; $('#app').innerHTML = viewBorn(); return; }
  const t = location.hash.slice(1);
  const prev = TAB;
  TAB = ['today', 'map', 'review', 'me'].includes(t) ? t : 'today';
  renderNav();
  $('#app').innerHTML = { today: viewToday, map: viewMap, review: viewReview, me: viewMe }[TAB]();
  if (prev !== TAB) window.scrollTo(0, 0);
}
function renderNav() {
  const n = $('#nav'); n.hidden = false;
  const due = dueList().length;
  n.firstElementChild.innerHTML = [['today', '오늘'], ['map', '성장 지도'], ['review', '복습'], ['me', '내 기록']].map(([k, l]) =>
    `<button data-tab="${k}"${TAB === k ? ' aria-current="page"' : ''}>${IC[k]}<span>${l}</span>${k === 'review' && due ? `<i aria-label="복습 ${due}개">${due}</i>` : ''}</button>`).join('');
}

// 첫 화면: 태어나기
let bornPick = 'zero';
function viewBorn() {
  const opts = [['zero', '완전 처음', '0살 아기부터. 글자 없이 소리 듣기로 시작해요.'], ['hira', '히라가나는 읽어요', '6살 초등 1학년, 가타카나부터 시작해요.'], ['kata', '가타카나도 읽어요', '6살 초등 1학년, 한자와 문장부터 시작해요.']];
  return `<div class="born"><div class="scene">${scene(0)}</div><div class="w"><section>
  <h1>일본어로 다시 태어나기</h1>
  <p style="margin-top:10px">일본의 한 집에서 아기로 태어났어요. 일본 아이처럼 자라면서 일본어를 배워요. 공부할수록 나이를 먹고 사는 곳이 바뀝니다.</p>
  <h2 style="margin-top:24px">어디서부터 시작할까요?</h2>
  <div class="pick" role="group" aria-label="시작점">${opts.map(([k, t, d]) => `<button data-act="bornpick" data-v="${k}" aria-pressed="${bornPick === k}"><b>${t}</b><span class="sub">${d}</span></button>`).join('')}</div>
  <p class="sub" style="margin-top:12px">추천 순서는 있지만, 성장 지도에서 모든 단원을 언제든 열 수 있어요.</p>
  <div style="margin-top:18px"><button class="go" data-act="borngo">태어나기</button></div>
  </section></div></div>`;
}

// 오늘
function viewToday() {
  const s = S(), age = curAge(), st = stageOf(age), idx = nextIdx();
  const nu = idx < ORDER.length ? U[ORDER[idx]] : null;
  const due = dueList().length, ses = s.session;
  const todayN = s.days[today()] || 0;
  let set = '';
  if (ses) {
    const title = ses.kind === 'review' ? '복습' : U[ses.uid].title;
    set += `<div class="note">하던 세트: <b>${esc(title)}</b> (${ses.i}/${ses.tasks.length})</div><button class="go" data-act="resume">이어서 하기</button>`;
  }
  if (nu && READY.has(nu.id)) {
    set += `<div><p class="sub">${STAGES[stageOf(nu.age)].name} · ${nu.age}살 단원 · 약 5분</p><h3 style="margin-top:4px">${esc(nu.title)}</h3><p class="sub">${esc(nu.desc)}</p></div>
    <button class="${ses ? 'alt' : 'go'}" data-act="start" data-u="${nu.id}">${s.done[nu.id] ? '다시 하기' : '시작하기'}</button>`;
  } else if (nu) {
    set += `<div class="note">다음 추천 단원 <b>${esc(nu.title)}</b>은(는) 아직 준비 중이에요. 성장 지도에서 열린 단원을 골라 공부할 수 있어요.</div><button class="alt" onclick="location.hash='#map'">성장 지도 보기</button>`;
  } else set += `<div class="note">지금 만든 단원을 모두 마쳤어요. 8살 이후 단원은 준비 중이에요.</div>`;
  if (due) set += `<button class="${ses || (nu && READY.has(nu.id)) ? 'alt' : 'go'}" data-act="review">복습 ${due}개 하기</button>`;
  return `<div class="scene">${sceneOf(st)}<div class="age"><div class="w"><span>${age}살 · ${STAGES[st].name}</span></div></div></div>
  <div class="w">
  ${Voice.missing ? `<section><div class="note">이 기기에서 일본어 음성을 찾지 못했어요. 소리가 나지 않거나 어색하면 <button class="alt" style="min-height:36px;padding:2px 10px" data-act="voicehelp">설치 방법</button> 을 보세요. 듣기 문제마다 "글자로 보기"가 있어요.</div></section>` : ''}
  <section class="next"><h2>오늘의 세트</h2>${set}</section>
  <section><h3>오늘 한 공부</h3><p class="sub" style="margin-top:6px">오늘 ${todayN}문제 · 연속 ${streak()}일째</p></section>
  </div>`;
}

// 성장 지도
function viewMap() {
  const seg = `<div class="seg" role="group" aria-label="지도 보기">${[['units', '나이별 단원'], ['chart', '글자표'], ['out', '일상 외출']].map(([k, l]) => `<button data-act="maptab" data-v="${k}" aria-pressed="${MAPTAB === k}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (MAPTAB === 'units') body = mapUnits();
  else if (MAPTAB === 'chart') body = mapChart();
  else body = mapOut();
  return `<div class="w"><section><h1>성장 지도</h1>${seg}${body}<p class="credit">${CREDIT_SHORT}</p></section></div>`;
}
function unitBtn(id, n) {
  const u = U[id], s = S(), done = !!s.done[id], now = ORDER[nextIdx()] === id, ready = READY.has(id);
  return `<button class="${done ? 'done' : now ? 'now' : ''}" data-act="unit" data-u="${id}"${ready ? '' : ' aria-disabled="true"'}>
  <span class="dot">${done ? IC.check : ready ? n : IC.lock}</span>
  <span class="t"><b>${esc(u.title)}</b><span class="sub">${esc(u.desc)}</span></span>
  <span class="tag">${ready ? u.age + '살' : '준비 중'}</span></button>`;
}
function mapUnits() {
  let html = '', n = 0;
  STAGES.forEach(st => {
    const ids = ORDER.filter(id => U[id].age >= st.min && U[id].age <= st.max);
    const dn = ids.filter(id => S().done[id]).length;
    html += `<div class="stage"><h2>${st.ages} · ${st.name}</h2><span class="sub">${dn}/${ids.length}</span></div><div class="list">${ids.map(id => unitBtn(id, ++n)).join('')}</div>`;
  });
  html += `<div class="stage"><h2>10세 이후</h2><span class="sub">준비 중</span></div><div class="list">${LATER.map(([t, d]) => `<div class="li"><span class="dot">${IC.lock}</span><span class="t"><b>${t}</b><span class="sub">${d} · 준비 중</span></span></div>`).join('')}</div>`;
  return html;
}
const GOJU = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や・ゆ・よ', 'らりるれろ', 'わ・・・を', 'ん・・・・'];
const DAKU = ['がぎぐげご', 'ざじずぜぞ', 'だぢづでど', 'ばびぶべぼ', 'ぱぴぷぺぽ'];
function mapChart() {
  const kata = KANATAB === 'k', conv = s => kata ? toKata(s) : s;
  const learned = c => S().srs['c:' + c];
  const cell = c => c === '・' ? '<button class="e" tabindex="-1" aria-hidden="true"></button>' :
    `<button class="${learned(c) ? 'm' : ''}" data-act="ch" data-c="${c}" aria-label="${c} ${soundOf(c)}"><span lang="ja">${c}</span><small>${esc(soundOf(c))}</small></button>`;
  const grid = rows => `<div class="kg">${rows.map(r => [...conv(r)].map(cell).join('')).join('')}</div>`;
  const small = kata ? 'ャュョッー' : 'ゃゅょっ';
  const seg = `<div class="seg" role="group" aria-label="글자 종류">${[['h', 'ひらがな'], ['k', 'カタカナ'], ['j', '漢字']].map(([k, l]) => `<button data-act="kanatab" data-v="${k}" aria-pressed="${KANATAB === k}" lang="ja">${l}</button>`).join('')}</div>`;
  if (KANATAB === 'j') return `${seg}<p class="sub" style="margin-top:10px">일본 초등 1학년 한자 80자예요. 누르면 뜻, 읽는 법, 획순이 나와요.</p>
  ${KANJI.map(g => { const ks = g[1].trim().split('\n').map(l => l[0]); return `<h3 style="margin-top:18px">${esc(g[0])}</h3><div class="kg">${ks.map(k => `<button class="${S().srs['j:' + k] ? 'm' : ''}" data-act="kj" data-c="${k}" aria-label="${k} ${esc(KJ[k].hun)}"><span lang="ja">${k}</span><small>${esc(kSound(k))}</small></button>`).join('')}</div>`; }).join('')}`;
  return `${seg}
  <p class="sub" style="margin-top:10px">글자를 누르면 발음과 획순이 나와요. 노란 글자는 배운 글자예요.</p>
  <h3 style="margin-top:18px">기본 글자</h3>${grid(GOJU)}
  <h3 style="margin-top:22px">탁음과 반탁음</h3>${grid(DAKU)}
  <h3 style="margin-top:22px">작은 글자${kata ? '와 긴소리' : ''}</h3><div class="kg">${[...small].map(cell).join('')}</div>`;
}
function mapOut() {
  return `<p class="sub" style="margin-top:12px">일본에서 바로 쓰는 말이에요. 눌러서 들어 보세요.</p>` + OUT.map(([name, list, hear]) => `
  <h2 style="margin-top:26px">${name}</h2>
  ${list.map(([j, k]) => `<div class="ph">${sayBtn(j)}<div class="t">${ja(j)}<br>${hgSpan(j)}<div class="sub">${esc(k)}</div></div></div>`).join('')}
  <div class="ph">${sayBtn(hear[0])}<div class="t"><span class="sub">이런 말을 들어요</span><br>${ja(hear[0])}<br>${hgSpan(hear[0])}<div class="sub">${esc(hear[1])}</div></div></div>`).join('');
}

// 복습
function viewReview() {
  const due = dueList();
  const items = due.slice(0, 30).map(id => { const [t, v] = [id[0], id.slice(2)]; return `<span lang="ja" style="font-size:22px">${esc(v)}</span>`; }).join(' · ');
  const s = S().srs, soon = {};
  for (let i = 1; i <= 7; i++) soon[addDays(today(), i)] = 0;
  Object.values(s).forEach(r => { if (soon[r.due] !== undefined) soon[r.due]++; });
  return `<div class="w"><section><h1>복습</h1>
  <p class="sub" style="margin-top:8px">배운 것은 1, 3, 7, 14, 30일 뒤에 다시 나와요. 틀리면 다음 날 다시 나옵니다.</p></section>
  <section class="next"><h2>오늘 복습할 것 ${due.length}개</h2>
  ${due.length ? `<p>${items}${due.length > 30 ? ' …' : ''}</p><button class="go" data-act="review">복습 시작</button>` : `<div class="note">오늘 복습할 것이 없어요. ${Object.keys(s).length ? '' : '단원을 마치면 복습할 것이 생겨요.'}</div>`}
  </section>
  <section><h3>앞으로 7일</h3><div class="list">${Object.entries(soon).map(([d, n]) => `<div class="li"><span class="t">${d.slice(5).replace('-', '월 ')}일</span><span class="sub">${n}개</span></div>`).join('')}</div></section>
  <section class="next"><h2>끝말잇기 <span lang="ja">しりとり</span></h2><p class="sub">배운 말로 끝말을 이어요. <span lang="ja">ん</span>으로 끝나는 말을 고르면 져요.</p><button class="alt" data-act="shiri">끝말잇기 하기</button></section>
  </div>`;
}

// 내 기록
function viewMe() {
  const s = S(), keys = Object.keys(s.srs);
  const cnt = p => keys.filter(k => k.startsWith(p)).length;
  const nChar = cnt('c:'), nWord = cnt('w:') + cnt('v:') + cnt('f:'), nKanji = cnt('j:'), nSent = cnt('s:');
  const days = []; for (let i = 6; i >= 0; i--) days.push(addDays(today(), -i));
  const max = Math.max(10, ...days.map(d => s.days[d] || 0));
  const wk = '일월화수목금토';
  const st = s.settings;
  return `<div class="w"><section><h1>내 기록</h1>
  <div class="big"><div><b>${streak()}</b><span class="sub">연속 학습일</span></div><div><b>${nChar}</b><span class="sub">배운 글자</span></div><div><b>${nWord}</b><span class="sub">배운 단어</span></div><div><b>${nKanji}</b><span class="sub">배운 한자</span></div><div><b>${nSent}</b><span class="sub">배운 문장</span></div><div><b>${s.diary.length}</b><span class="sub">그림일기</span></div></div></section>
  <section><h3>이번 주</h3><div class="week" role="img" aria-label="최근 7일 푼 문제 수: ${days.map(d => s.days[d] || 0).join(', ')}">${days.map(d => { const v = s.days[d] || 0; return `<div><span class="sub">${v}</span><i class="${v ? '' : 'z'}" style="height:${Math.max(3, v / max * 90)}px"></i><span>${wk[new Date(d + 'T00:00:00').getDay()]}</span></div>`; }).join('')}</div></section>
  <section><h3>성장 앨범</h3><div class="alb">${ALBUM.map(([k, l]) => { const a = s.album[k]; return a ? `<div><b>${l}</b><span lang="${/[\u3040-\u30ff\u4e00-\u9fff]/.test(a.t) ? 'ja' : 'ko'}">${esc(a.t)}</span><br><span class="sub">${a.d}</span></div>` : `<div class="no"><b>${l}</b>아직이에요</div>`; }).join('')}</div></section>
  <section class="next"><h3>그림일기</h3><p class="sub">날씨, 누구와, 어디서, 한 일, 기분을 고르면 일본어 일기가 돼요.</p><button class="alt" data-act="diary">오늘 일기 쓰기</button>
   ${s.diary.length ? `<div>${s.diary.slice(0, 10).map(e => `<div class="dia">${wxPic(e.wx)}<div><p class="sub">${e.d}</p><p>${ja(diaryJa(e))}</p>${hgSpan(diaryJa(e))}<p class="sub">${esc(diaryKo(e))}</p>${sayBtn(diaryJa(e))}</div></div>`).join('')}</div>` : ''}</section>
  <section><h2>설정</h2><div style="margin-top:10px">
   <label class="set"><span>한글 발음 표시</span><input type="checkbox" data-set="hg"${st.hg ? ' checked' : ''}></label>
   <label class="set"><span>후리가나 표시 <span class="sub">(한자 위 작은 읽기)</span></span><input type="checkbox" data-set="furi"${st.furi ? ' checked' : ''}></label>
   <div class="set"><label for="rate">음성 속도 <span class="sub" id="ratev">${st.rate.toFixed(1)}배</span></label><span class="row"><input id="rate" type="range" min="0.5" max="1.3" step="0.1" value="${st.rate}" data-set="rate">${sayBtn('こんにちは', false, '속도 들어 보기')}</span></div>
   <div class="set"><label for="theme">화면</label><select id="theme" data-set="theme" style="width:auto">${[['auto', '기기 설정 따르기'], ['light', '밝게'], ['dark', '어둡게']].map(([v, l]) => `<option value="${v}"${st.theme === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
   <div class="set"><span>일본어 음성 ${Voice.checked ? (Voice.missing ? '<span class="sub">찾지 못함</span>' : `<span class="sub">${esc(Voice.ja.name)}</span>`) : ''}</span><span class="row" style="gap:6px"><button class="alt" data-say="こんにちは">들어 보기</button><button class="alt" data-act="voicehelp">설치 방법</button></span></div>
  </div></section>
  <section><h2>기록 백업</h2><p class="sub" style="margin-top:6px">기록은 이 기기의 브라우저에만 저장돼요. 다른 기기로 옮기거나 지켜 두려면 백업 코드를 복사해 두세요.</p>
   <div class="next" style="margin-top:12px">
    <button class="alt" data-act="backup">백업 코드 복사</button>
    <textarea id="bkout" readonly hidden aria-label="백업 코드"></textarea>
    <label for="bkin" class="sub">백업 코드 붙여 넣어 복원</label>
    <textarea id="bkin" placeholder="NJL1:로 시작하는 코드를 붙여 넣으세요"></textarea>
    <button class="alt" data-act="restore">복원하기</button>
    <button class="alt" data-act="reset" style="color:var(--redt)">기록 모두 지우기</button>
   </div></section>
  <section><h2>정보</h2><div class="credit" style="margin-top:10px;border:0;padding:0">
   <p>${CREDIT_SHORT}. 필요한 글자만 추출하고 좌표를 반올림했어요. 이 데이터를 고쳐서 배포할 때는 같은 라이선스를 따라야 해요.</p>
   <p style="margin-top:8px">그림은 이 사이트를 위해 새로 그렸어요. 발음은 브라우저 음성 합성을 써요. 일본어 예문과 뜻은 공개 전에 일본어를 잘하는 사람의 검수를 받을 예정이에요.</p>
   <p style="margin-top:8px">JLPT 급수는 공식 한자 목록이 없어 추정치예요. 저장 구조 버전 ${Store.VERSION}</p>
  </div></section>
  </div>`;
}

// ───────── 아래 창 내용 ─────────
function unitSheet(id) {
  const u = U[id];
  if (!READY.has(id)) { toast('이 단원은 다음 단계에서 열려요.'); return; }
  let prev = '';
  if (u.kind === 'baby' || u.kind === 'words') prev = `<p>${u.items.map(w => ja(w)).join(' · ')}</p>`;
  if (u.kind === 'kana' || u.kind === 'kanji') prev = `<p style="font-size:34px">${ja(u.items.join(' '))}</p>`;
  if (u.kind === 'gram') prev = `<div class="rd">${u.items.map(id => `<p>${ja(SENT[id].s)}<small>${esc(SENT[id].ko)}</small></p>`).join('')}</div>`;
  if (u.kind === 'story') prev = `<p class="st">${ja(STORY[u.si].t)}</p>`;
  const steps = {
    baby: '듣기 → 그림 고르기 → 퀴즈', kana: '듣기 → 읽기 → 쓰기 → 단어 만들기 → 퀴즈', words: '듣기 → 읽기 → 쓰기 → 단어 만들기 → 퀴즈',
    kanji: '듣기 → 읽기 → 쓰기 → 단어 만들기 → 퀴즈', gram: '듣기 → 읽기 → 쓰기 → 문장 만들기 → 퀴즈', story: '듣기 → 읽기 → 쓰기 → 순서 맞추기 → 퀴즈'
  }[u.kind];
  const g = u.kind === 'gram' ? GRAM[u.gi] : null;
  const b = openSheet(`<p class="sub">${u.age}살 · ${STAGES[stageOf(u.age)].name}</p><h2>${esc(u.title)}</h2>${prev}
  ${u.tip ? `<p class="note" style="text-align:left">${esc(u.tip)}</p>` : `<p class="sub">${esc(u.desc)}</p>`}
  ${g && g.rules ? rulesHTML(g) : ''}
  <p class="sub">${u.wopt ? '듣기 → 읽기 → 단어 만들기 → 퀴즈 (쓰기는 골라서)' : g && g.conj ? '듣기 → 읽기 → 쓰기 → 활용 연습 → 문장 만들기 → 퀴즈' : steps} · 약 5분</p>
  <button class="go" data-go>${S().done[id] ? '다시 하기' : '시작하기'}</button>
  ${u.wopt ? '<button class="alt" data-gow>쓰기 연습까지 하기</button>' : ''}`, u.title);
  $('[data-go]', b).onclick = () => { closeSheet(); startUnit(id); };
  if (u.wopt) $('[data-gow]', b).onclick = () => { closeSheet(); startUnit(id, { write: true }); };
}
function charSheet(c) {
  const info = CH[c];
  const strokes = SK[c];
  const b = openSheet(`<div class="gl" lang="ja">${c}</div>
  <p><b>${esc(soundOf(c))}</b> <span class="sub">${esc(romaOf(c))}</span></p>
  ${sayBtn(c, true)}
  ${strokes ? strokeBox(c) : ''}
  ${info && info.w !== c ? `<div class="ph" style="width:100%;text-align:left">${sayBtn(info.w)}<div class="t">${ja(info.w)} ${hgSpan(info.w)}<div class="sub">${esc(info.ko)}</div></div></div>` : ''}
  <p class="credit" style="width:100%">${CREDIT_SHORT}</p>`, c + ' 글자');
  say(c);
  if (strokes) bindStrokeBox(b, c);
}
// 글자표 창의 획순 칸: 획순 애니메이션과 "써 보기"(연습용, 기록에는 남기지 않음)
const strokeBox = c => `<div class="wbox"><div class="wbox-in">${padHTML(c, 'pad s')}
  <div class="row" style="justify-content:center"><button class="alt" data-replay>획순 다시 보기</button><button class="go" data-try style="width:auto">써 보기</button><span class="sub">${SK[c].length}획</span></div></div></div>`;
function bindStrokeBox(b, c) {
  const svg = $('.wbox .pad', b), play = () => animateStrokes(svg, c, 'd');
  play();
  $('[data-replay]', b).onclick = play;
  $('[data-try]', b).onclick = () => writePractice($('.wbox-in', b), c, 'full');
}
function writePractice(box, c, mode) {
  box.innerHTML = `<div class="seg" role="group" aria-label="쓰기 방법" style="margin-top:0">${[['full', '덧쓰기'], ['first', '첫 획만'], ['none', '혼자 쓰기']].map(([m, l]) => `<button data-wm="${m}" aria-pressed="${m === mode}">${l}</button>`).join('')}</div>
  ${padHTML(c, 'pad', mode)}<p class="wmsg" aria-live="polite"></p>
  <div class="row" style="justify-content:center"><button class="alt" data-wreplay>획순 보기</button><button class="alt" data-wclear>다시 쓰기</button></div>`;
  const svg = $('.pad', box), msg = $('.wmsg', box);
  const w = new Writer(svg, c, msg, fails => { msg.textContent = fails ? `다 썼어요! ${fails}번 고쳐 썼어요. 다시 쓰기를 눌러 한 번 더 해 보세요.` : '잘 썼어요! 순서와 방향 모두 정확해요.'; }, mode);
  w.reset();
  const demo = () => animateStrokes(svg, c, 'h', null, () => { $('.dd', svg).innerHTML = ''; w.reset(); });
  $$('[data-wm]', box).forEach(x => x.onclick = () => writePractice(box, c, x.dataset.wm));
  $('[data-wreplay]', box).onclick = demo;
  $('[data-wclear]', box).onclick = () => { svg._run = (svg._run || 0) + 1; w.reset(); };
  if (mode === 'full') demo();
}

function kanjiSheet(k) {
  const K = KJ[k], none = x => x === '-' ? '없음' : x;
  const b = openSheet(`<div class="gl" lang="ja">${k}</div><p class="q">${esc(K.hun)}</p>
  <dl class="fact"><dt>음독</dt><dd lang="ja">${esc(none(K.on))}</dd><dt>훈독</dt><dd lang="ja">${esc(none(K.kun))}</dd>
  <dt>예시</dt><dd>${ja(K.ex)} <span lang="ja">(${esc(K.rd)})</span> ${sayBtn(K.rd)}<br>${esc(K.mean)}</dd>
  <dt>한국어</dt><dd>${K.kr === '-' ? '자주 쓰는 단어 없음' : esc(K.kr)}</dd><dt>JLPT</dt><dd>${jl(k)} (추정)</dd></dl>
  ${strokeBox(k)}
  <p class="credit" style="width:100%">${CREDIT_SHORT}</p>`, k + ' 한자');
  bindStrokeBox(b, k);
}

// ═════════ 그림일기 ═════════
const DIARY_WX_KO = ['맑았습니다', '흐렸습니다', '비가 왔습니다', '눈이 왔습니다'];
const diaryJa = e => `きょうは ${DIARY.wx[e.wx][0]}でした。${DIARY.who[e.who][0]} ${DIARY.at[e.at][0]} ${DIARY.did[e.did][0]}${DIARY.feel[e.feel][0]}`;
const diaryKo = e => `오늘은 ${DIARY_WX_KO[e.wx]}. ${DIARY.who[e.who][1]} ${DIARY.at[e.at][1]} ${DIARY.did[e.did][1]} ${DIARY.feel[e.feel][1]}`;
function diarySheet() {
  const e = { wx: 0, who: 0, at: 0, did: 0, feel: 0 };
  const group = (key, label, list, pic) => `<div style="width:100%;text-align:left"><h3>${label}</h3><div class="opts${pic ? '' : ' one'}" style="margin-top:8px;grid-template-columns:repeat(${pic ? 4 : 2},minmax(0,1fr))">${list.map(([j, k], i) =>
    `<button data-dk="${key}" data-i="${i}" aria-pressed="${i === 0}" style="font-size:16px;min-height:52px">${pic ? wxPic(i) : ''}${ja(j)}<br><span class="sub">${esc(k)}</span></button>`).join('')}</div></div>`;
  const b = openSheet(`<h2>그림일기 쓰기</h2>
  ${group('wx', '날씨', DIARY.wx, true)}${group('who', '누구와', DIARY.who)}${group('at', '어디서', DIARY.at)}${group('did', '한 일', DIARY.did)}${group('feel', '기분', DIARY.feel)}
  <div class="note" style="width:100%;text-align:left"><p class="st dj"></p><p class="dh hg"></p><p class="dk sub"></p></div>
  <div class="row" style="justify-content:center"><button class="alt" data-dsay>듣기</button><button class="go" data-dsave style="width:auto">일기 저장</button></div>`, '그림일기');
  const upd = () => {
    $$('[data-dk]', b).forEach(x => { x.setAttribute('aria-pressed', e[x.dataset.dk] === +x.dataset.i); x.classList.toggle('y', e[x.dataset.dk] === +x.dataset.i); });
    $('.dj', b).innerHTML = ja(diaryJa(e)); $('.dh', b).textContent = hg(diaryJa(e)); $('.dk', b).textContent = diaryKo(e);
  };
  b.onclick = ev => {
    const x = ev.target.closest('[data-dk]'); if (x) { e[x.dataset.dk] = +x.dataset.i; upd(); return; }
    if (ev.target.closest('[data-dsay]')) say(diaryJa(e));
    if (ev.target.closest('[data-dsave]')) {
      S().diary.unshift({ d: today(), ...e }); album('diary', DIARY.did[e.did][0].replace(FURI, '$1')); bump(); save();
      closeSheet(); toast('일기를 저장했어요.'); render();
    }
  };
  upd();
}

// ═════════ 끝말잇기 (しりとり) ═════════
const SHIRI_POOL = (() => {
  const m = {}, add = (w, ko) => { if (/^[ぁ-ゖー]+$/.test(w) && !m[w]) m[w] = ko; };
  SHIRI.split(',').forEach(x => { const t = x.trim(), i = t.indexOf(' '); add(t.slice(0, i), t.slice(i + 1)); });
  Object.values(CH).forEach(c => { if (!c.w.endsWith('を')) add(c.w, c.ko); });
  Object.values(VOC).forEach(v => { if (v.uid === 'small') add(v.w, v.ko); });
  Object.values(WORD).forEach(w => add(w.jp, w.ko));
  return m;
})();
const BIG = { ゃ: 'や', ゅ: 'ゆ', ょ: 'よ', っ: 'つ', ぁ: 'あ', ぃ: 'い', ぅ: 'う', ぇ: 'え', ぉ: 'お' };
const lastKana = w => { const s = w.replace(/ー+$/, ''); const c = s[s.length - 1]; return BIG[c] || c; };
let SHIRI_G = null;
function shiriStart() { SHIRI_G = { chain: [{ w: 'しりとり', ko: '끝말잇기', by: 'cpu' }], used: new Set(['しりとり']), over: '', note: '' }; shiriOptions(); shiriSheet(); }
function shiriOptions() {
  const g = SHIRI_G, need = lastKana(g.chain[g.chain.length - 1].w);
  const free = Object.keys(SHIRI_POOL).filter(w => !g.used.has(w));
  const valid = free.filter(w => w[0] === need);
  if (!valid.length) { g.over = 'win'; g.note = `${need}로 시작하는 말이 더 없어요. 무승부 같은 승리예요!`; g.opts = []; return; }
  const safe = valid.filter(w => !w.endsWith('ん')), trap = valid.filter(w => w.endsWith('ん'));
  const pick = [...pickN(safe.length ? safe : valid, 1), ...pickN(trap, 1)].slice(0, 2);
  g.opts = shuffle([...pick, ...pickN(free.filter(w => w[0] !== need), 4 - pick.length)]);
  g.need = need;
}
function shiriSheet() {
  const g = SHIRI_G, cur = g.chain[g.chain.length - 1];
  const b = openSheet(`<h2>끝말잇기 <span lang="ja">しりとり</span></h2>
  <p class="sub">앞말의 끝 글자로 시작하는 말을 고르세요. <span lang="ja">ん</span>으로 끝나는 말을 고르면 져요. 작은 글자는 큰 글자로, ー는 앞 글자로 이어요.</p>
  <div class="rd" style="max-height:30vh;overflow:auto">${g.chain.slice(-6).map(c => `<p>${c.by === 'cpu' ? '상대' : '나'}: ${ja(c.w)} ${hgSpan(c.w)} <small>${esc(c.ko)}</small></p>`).join('')}</div>
  <div class="md">${ja(cur.w)}</div>${sayBtn(cur.w)}
  ${g.note ? `<p class="note">${g.note}</p>` : ''}
  ${g.over ? `<p class="q">${g.over === 'win' ? '이겼어요!' : '졌어요'} · ${g.chain.length}개 이었어요</p><button class="go" data-snew>다시 하기</button>`
    : `<p class="q">"<span lang="ja">${g.need}</span>"(으)로 시작하는 말은?</p><div class="opts">${g.opts.map(w => `<button data-sw="${w}">${ja(w)}<br><span class="sub">${esc(SHIRI_POOL[w])}</span></button>`).join('')}</div>`}`, '끝말잇기');
  b.onclick = ev => {
    if (ev.target.closest('[data-snew]')) return shiriStart();
    const x = ev.target.closest('[data-sw]'); if (!x) return;
    const w = x.dataset.sw; say(w);
    if (w[0] !== g.need) { g.note = `${ja(w)}는 "${g.need}"(으)로 시작하지 않아요. 다시 골라 보세요.`; return shiriSheet(); }
    g.used.add(w); g.chain.push({ w, ko: SHIRI_POOL[w], by: 'me' }); bump();
    if (w.endsWith('ん')) { g.over = 'lose'; g.note = `${ja(w)}는 ん으로 끝나서 이을 수 없어요.`; save(); return shiriSheet(); }
    // 상대 차례: 내가 이어 갈 말이 남는 단어를 고른다
    const need = lastKana(w), free = Object.keys(SHIRI_POOL).filter(y => !g.used.has(y) && y[0] === need && !y.endsWith('ん'));
    const good = free.filter(y => Object.keys(SHIRI_POOL).some(z => !g.used.has(z) && z !== y && z[0] === lastKana(y)));
    const cpu = pickN(good.length ? good : free, 1)[0];
    if (!cpu) { g.over = 'win'; g.note = `상대가 "${need}"(으)로 시작하는 말을 찾지 못했어요.`; save(); return shiriSheet(); }
    g.used.add(cpu); g.chain.push({ w: cpu, ko: SHIRI_POOL[cpu], by: 'cpu' }); g.note = '';
    setTimeout(() => say(cpu), 700);
    shiriOptions(); save(); shiriSheet();
  };
}

// ═════════ 따라 쓰기 ═════════
let measureSvg;
function sampleStroke(d, n = 24) {
  if (!measureSvg) { measureSvg = document.createElementNS(NS, 'svg'); measureSvg.setAttribute('width', '0'); measureSvg.setAttribute('height', '0'); measureSvg.style.cssText = 'position:absolute;left:-9999px'; document.body.appendChild(measureSvg); }
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); measureSvg.appendChild(p);
  const L = p.getTotalLength(), pts = [];
  for (let i = 0; i < n; i++) { const q = p.getPointAtLength(L * i / (n - 1)); pts.push([q.x, q.y]); }
  p.remove();
  return { pts, L };
}
function resample(pts, n = 24) {
  const d = [0];
  for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = d[d.length - 1];
  if (!L) return { pts: Array(n).fill(pts[0]), L: 0 };
  const out = []; let j = 0;
  for (let i = 0; i < n; i++) {
    const t = L * i / (n - 1);
    while (j < d.length - 2 && d[j + 1] < t) j++;
    const r = (t - d[j]) / ((d[j + 1] - d[j]) || 1);
    out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * r, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * r]);
  }
  return { pts: out, L };
}
const meanDist = (a, b) => a.reduce((s, p, i) => s + Math.hypot(p[0] - b[i][0], p[1] - b[i][1]), 0) / a.length;
const sampleLen = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);

// guide: full = 회색 글자 전체, first = 첫 획만, none = 빈칸
function padHTML(c, cls = 'pad', guide = 'full') {
  const g = (SK[c] || []).filter((_, i) => guide === 'full' || (guide === 'first' && i === 0));
  return `<svg class="${cls}" viewBox="0 0 109 109" role="img" aria-label="${guide === 'none' ? '쓰기 칸' : c + ' 획순'}"><line x1="54.5" y1="2" x2="54.5" y2="107"/><line x1="2" y1="54.5" x2="107" y2="54.5"/>
  <g class="gg">${g.map(d => `<path class="g" d="${d}"/>`).join('')}</g><g class="dd"></g><g class="hh"></g><g class="uu"></g></svg>`;
}
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// 획을 순서대로 그리는 애니메이션
function animateStrokes(svg, c, cls = 'h', only = null, onEnd = null) {
  const g = $(only === null ? '.dd' : '.hh', svg);
  if (only === null) { g.innerHTML = ''; $('.hh', svg).innerHTML = ''; }
  const list = (SK[c] || []).map((d, i) => [d, i]).filter(([, i]) => only === null || i === only);
  let delay = 0; const run = (svg._run = (svg._run || 0) + 1);
  list.forEach(([d]) => {
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', cls); g.appendChild(p);
    if (reduceMotion() || !p.animate) return;
    const L = p.getTotalLength(), dur = Math.max(280, L * 9);
    p.style.strokeDasharray = `${L}px`; p.style.strokeDashoffset = `${L}px`;
    p.animate([{ strokeDashoffset: `${L}px` }, { strokeDashoffset: '0px' }], { duration: dur, delay, fill: 'forwards', easing: 'ease-in-out' });
    delay += dur + 160;
  });
  if (onEnd) setTimeout(() => { if (svg._run === run) onEnd(); }, delay + 250);
}

// 크기(s)와 위치(tx, ty)를 맞춰 본보기 좌표를 사용자 좌표로 옮기는 변환을 구한다
function simFit(u, e, scale = true) {
  const n = u.length, mu = [0, 0], me = [0, 0];
  for (let i = 0; i < n; i++) { mu[0] += u[i][0] / n; mu[1] += u[i][1] / n; me[0] += e[i][0] / n; me[1] += e[i][1] / n; }
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { const ex = e[i][0] - me[0], ey = e[i][1] - me[1]; num += (u[i][0] - mu[0]) * ex + (u[i][1] - mu[1]) * ey; den += ex * ex + ey * ey; }
  let s = scale && den > 1 ? num / den : 1;
  s = Math.min(1.8, Math.max(0.5, s));
  return { s, tx: mu[0] - s * me[0], ty: mu[1] - s * me[1] };
}
const applyFit = (f, pts) => pts.map(([x, y]) => [f.s * x + f.tx, f.s * y + f.ty]);

class Writer {
  // mode: full(덧쓰기) | first(첫 획만 보임) | none(혼자 쓰기)
  constructor(svg, c, msgEl, onDone, mode = 'full') {
    this.svg = svg; this.c = c; this.msgEl = msgEl; this.onDone = onDone; this.mode = mode;
    this.exp = SK[c].map(d => ({ d, ...sampleStroke(d) }));
    this.k = 0; this.fails = 0; this.total = 0; this.pts = null; this.pu = []; this.pe = []; this.fit = null;
    svg.addEventListener('pointerdown', e => this.down(e));
    svg.addEventListener('pointermove', e => this.move(e));
    svg.addEventListener('pointerup', e => this.up(e));
    svg.addEventListener('pointercancel', () => { this.pts = null; if (this.path) this.path.remove(); });
  }
  msg(t) { this.msgEl.textContent = t; }
  pt(e) { const r = this.svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 109, (e.clientY - r.top) / r.height * 109]; }
  down(e) {
    if (this.k >= this.exp.length) return;
    e.preventDefault(); this.svg.setPointerCapture && this.svg.setPointerCapture(e.pointerId);
    this.svg._run = (this.svg._run || 0) + 1; // 진행 중인 애니메이션 정리 예약 취소
    $('.dd', this.svg).querySelectorAll('.h').forEach(p => p.remove());
    this.pts = [this.pt(e)];
    this.path = document.createElementNS(NS, 'path'); this.path.setAttribute('class', 'u'); $('.uu', this.svg).appendChild(this.path); this.draw();
  }
  move(e) { if (!this.pts) return; e.preventDefault(); this.pts.push(this.pt(e)); this.draw(); }
  up() { if (!this.pts) return; const p = this.pts; this.pts = null; this.judge(p); }
  draw() { this.path.setAttribute('d', 'M' + this.pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')); }
  // 회색 안내선이 있는 획은 제자리에 쓰는지 본다.
  // 안내선이 없는 획은 앞에 쓴 획들로 글자의 크기와 위치를 추정해서, 그 자리에 맞는 모양인지 본다.
  guided() { return this.mode === 'full' || (this.mode === 'first' && this.k === 0); }
  score(u, ep, guided) {
    if (guided) { const d = meanDist(u.pts, ep); return { d, ok: d < 15 }; }
    if (this.fit && this.fit.scaled) { const d = meanDist(u.pts, applyFit(this.fit, ep)); return { d, ok: d < 9 * Math.max(1, this.fit.s) }; }
    // 첫 획(또는 앞 획이 점처럼 짧을 때): 지금 획까지 합쳐 크기와 위치를 맞춘다. 글자가 칸 안에 들어오는지도 본다
    const U2 = [...this.pu, ...u.pts], E2 = [...this.pe, ...ep];
    const f = simFit(U2, E2, sampleLen(ep) >= 15), d = Math.max(meanDist(u.pts, applyFit(f, ep)), this.pu.length ? meanDist(this.pu, applyFit(f, this.pe)) : 0);
    const cx = f.s * 54.5 + f.tx, cy = f.s * 54.5 + f.ty;
    return { d, ok: d < 10 && cx > 20 && cx < 89 && cy > 20 && cy < 89 };
  }
  judge(pts) {
    const u = resample(pts), e = this.exp[this.k];
    if (u.L < 3 && e.L > 12) { this.path.remove(); return; } // 단순 탭은 무시
    const guided = this.guided(), rev = p => p.slice().reverse();
    const F = this.score(u, e.pts, guided), R = this.score(u, rev(e.pts), guided);
    if (F.ok && (e.L < 12 || F.d <= R.d)) return this.accept(u.pts, e.pts);
    if (e.L < 12 && R.ok) return this.accept(u.pts, rev(e.pts));
    let why = 'pos';
    if (R.ok) why = 'dir';
    else if (this.exp.slice(this.k + 1).some(x => this.score(u, x.pts, guided).ok || this.score(u, rev(x.pts), guided).ok)) why = 'order';
    this.reject(why, guided);
  }
  accept(upts, epts) {
    this.path.remove();
    const guided = this.guided();
    this.pu.push(...upts); this.pe.push(...epts);
    const scaled = this.exp.slice(0, this.k + 1).some(x => x.L >= 15);
    this.fit = { ...simFit(this.pu, this.pe, scaled), scaled };
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', this.exp[this.k].d); p.setAttribute('class', 'd');
    if (!guided) p.setAttribute('transform', `matrix(${this.fit.s.toFixed(3)} 0 0 ${this.fit.s.toFixed(3)} ${this.fit.tx.toFixed(1)} ${this.fit.ty.toFixed(1)})`);
    $('.dd', this.svg).appendChild(p);
    $('.hh', this.svg).innerHTML = '';
    this.k++; this.fails = 0;
    if (this.k >= this.exp.length) { this.msg(this.total ? '다 썼어요!' : '잘 썼어요! 순서와 방향 모두 정확해요.'); this.onDone(this.total); }
    else this.msg(`좋아요. 이제 ${this.k + 1}번째 획이에요.`);
  }
  reject(why, guided) {
    this.total++; this.fails++;
    const p = this.path; p.setAttribute('class', 'bad'); setTimeout(() => p.remove(), 700);
    const pos = guided ? '위치나 모양이 조금 달라요. 회색 글자 위를 따라 써 보세요.'
      : this.fit ? '모양이나 위치가 조금 달라요. 앞에 쓴 획과 크기와 자리를 맞춰 보세요.' : '모양이 조금 달라요. 칸 가운데에 크게 써 보세요.';
    const m = { dir: '방향이 반대예요. 빨간 점에서 시작해 보세요.', order: `순서가 달라요. 지금은 ${this.k + 1}번째 획을 쓸 차례예요.`, pos }[why];
    this.msg(m + (this.fails >= 2 ? ' 빨간 선이 힌트예요.' : ''));
    this.hint();
  }
  hint() {
    const hh = $('.hh', this.svg); hh.innerHTML = '';
    const f = this.fit;
    if (!this.guided() && f) hh.setAttribute('transform', `matrix(${f.s.toFixed(3)} 0 0 ${f.s.toFixed(3)} ${f.tx.toFixed(1)} ${f.ty.toFixed(1)})`); else hh.removeAttribute('transform');
    const [x, y] = this.exp[this.k].pts[0];
    if (this.fails >= 2) animateStrokes(this.svg, this.c, 'h', this.k);
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 4.5); c.setAttribute('class', 'sp'); hh.appendChild(c);
  }
  reset() {
    this.k = 0; this.fails = 0; this.pts = null; this.pu = []; this.pe = []; this.fit = null;
    $('.dd', this.svg).innerHTML = ''; $('.hh', this.svg).innerHTML = ''; $('.uu', this.svg).innerHTML = ''; $('.hh', this.svg).removeAttribute('transform');
    this.msg(this.mode === 'full' ? '1번째 획부터 써 보세요.' : this.mode === 'first' ? '첫 획만 보여요. 나머지는 기억해서 써 보세요.' : '빈칸에 혼자 써 보세요.');
  }
}

// ═════════ 학습 세트 ═════════
let SESS = null, ACT = {};

function babyTasks(u) {
  const its = u.items, all = Object.keys(WORD);
  return [
    ...its.map(jp => ({ t: 'intro', k: 'w', ref: jp, step: '듣기' })),
    ...shuffle(its).map(jp => ({ t: 'lpic', ref: jp, opts: shuffle([jp, ...pickN(its, 3, [jp])]), step: '듣기' })),
    ...pickN(its, 3).map(jp => ({ t: 'lpic', ref: jp, opts: shuffle([jp, ...pickN(all, 3, [jp])]), step: '퀴즈' }))
  ];
}
// 같은 글자 종류에서 오답 고르기: 같은 단원 → 배운 글자 → 기본 글자 순
function distract(c, n, unit) {
  const kata = c !== toHira(c);
  const basic = [...GOJU.join('').replace(/・/g, '')].map(x => kata ? toKata(x) : x);
  const learned = Object.keys(S().srs).filter(k => k.startsWith('c:')).map(k => k.slice(2)).filter(x => (x !== toHira(x)) === kata);
  const out = pickN(unit.filter(x => x !== c), n);
  for (const pool of [learned, basic]) { if (out.length >= n) break; out.push(...pickN(pool, n - out.length, [c, ...out])); }
  return out.slice(0, n);
}
function kanaTasks(u) {
  const cs = u.items;
  const t = [];
  cs.forEach((c, i) => t.push({ t: 'intro', k: 'c', ref: c, tip: i === 0, step: '듣기' }));
  shuffle(cs).forEach(c => t.push({ t: 'lch', ref: c, opts: shuffle([c, ...distract(c, 3, cs)]), step: '듣기' }));
  shuffle(cs).forEach(c => t.push({ t: 'rch', ref: c, opts: shuffle([c, ...distract(c, 3, cs)]), step: '읽기' }));
  cs.forEach(c => t.push(...writeSteps(c)));
  pickN(cs.filter(c => CH[c].w.length > 1 && CH[c].w !== c), 2).forEach(c => {
    const w = CH[c].w, letters = [...w];
    const extra = pickN(cs.filter(x => !letters.includes(x)), 1);
    t.push({ t: 'build', ref: w, ko: CH[c].ko, tiles: shuffle([...letters, ...extra]), step: '단어 만들기' });
  });
  pickN(cs, 2).forEach((c, i) => t.push({ t: i % 2 ? 'lch' : 'rch', ref: c, opts: shuffle([c, ...distract(c, 3, cs)]), step: '퀴즈' }));
  pickN(cs, 2).forEach(c => t.push(kanaDict(c, '퀴즈')));
  return t;
}
// 여러 개 중 고르기 문제 (단어, 한자, 문장, 이야기 공통)
const mc = o => ({ t: 'mc', id: null, ...o });
const opts4 = (ans, pool) => shuffle([ans, ...pickN([...new Set(pool)].filter(x => x !== ans), 3)]);
const hasJa = s => /[\u3040-\u30ff\u4e00-\u9fff]/.test(s);
const plainJa = s => String(s).replace(FURI, '$1').replace(/\|/g, '');
const kanjiIn = text => [...new Set(plainJa(text).match(/[\u4e00-\u9fff]/g) || [])].filter(c => SK[c]);
const kSound = k => KJ[k].hun.split(' ').pop(); // 한국 한자음

function wordsTasks(u) {
  const ws = u.items, t = [];
  ws.forEach((w, i) => t.push({ t: 'intro', k: 'v', ref: w, tip: i === 0, step: '듣기', id: 'v:' + w }));
  pickN(ws, 5).forEach(w => t.push(vocabMean(w, ws, '읽기')));
  (u.writes || []).forEach(c => { if (SK[c]) t.push(...writeSteps(c)); });
  pickN(ws.filter(w => w.length > 1 && w.length <= 6), 2).forEach(w => {
    const letters = [...w], pool = [...new Set(ws.join(''))].filter(c => !letters.includes(c) && c !== 'ー');
    t.push({ t: 'build', id: 'v:' + w, ref: w, ko: VOC[w].ko, tiles: shuffle([...letters, ...pickN(pool, 1)]), step: '단어 만들기' });
  });
  pickN(ws, 3).forEach(w => t.push(vocabListen(w, ws, '퀴즈')));
  return t;
}
const vocabMean = (w, pool, step) => mc({ id: 'v:' + w, step, prompt: '무슨 뜻일까요?', big: w, opts: opts4(VOC[w].ko, pool.map(x => VOC[x].ko)), ans: VOC[w].ko, sayAfter: w, fb: `${ja(w)} ${hgSpan(w)} = ${esc(VOC[w].ko)}` });
const vocabListen = (w, pool, step) => mc({ id: 'v:' + w, step, prompt: '잘 듣고 들린 말을 고르세요', say: w, auto: 1, peek: `한글 발음: <b>${esc(hg(w))}</b>`, opts: opts4(w, pool), optJa: 1, ans: w, fb: `${ja(w)} = ${esc(VOC[w].ko)}` });

const kjFb = k => { const K = KJ[k]; return `${ja(k)} ${esc(K.hun)} · 음독 <span lang="ja">${esc(K.on)}</span> · 훈독 <span lang="ja">${esc(K.kun)}</span>`; };
const kanjiHun = (k, pool, step) => mc({ id: 'j:' + k, step, prompt: '이 한자의 뜻과 음은?', big: k, opts: opts4(KJ[k].hun, pool.map(x => KJ[x].hun)), ans: KJ[k].hun, fb: kjFb(k) });
const kanjiRead = (k, pool, step) => { const K = KJ[k]; return mc({ id: 'j:' + k, step, prompt: '어떻게 읽을까요?', big: K.ex, sub: K.mean, opts: opts4(K.rd, pool.map(x => KJ[x].rd)), optJa: 1, ans: K.rd, sayAfter: K.rd, fb: `${ja(K.ex)} = <span lang="ja">${esc(K.rd)}</span> (${esc(K.mean)})` }); };
// opt.write: 쓰기가 선택인 단원(wopt)에서 쓰기 연습까지 할 때
function kanjiTasks(u, opt = {}) {
  const ks = u.items, t = [], write = !u.wopt || opt.write;
  ks.forEach(k => t.push({ t: 'intro', k: 'j', ref: k, step: '듣기', id: 'j:' + k }));
  shuffle(ks).forEach((k, i) => t.push(i % 2 ? kanjiRead(k, ks, '읽기') : kanjiHun(k, ks, '읽기')));
  // 읽기만 하는 세트는 쓰기 대신 읽기 문제를 한 번 더 낸다
  if (!write) shuffle(ks).slice(0, 3).forEach((k, i) => t.push(i % 2 ? kanjiHun(k, ks, '읽기') : kanjiRead(k, ks, '읽기')));
  const wk = write ? pickN(ks, 3) : []; wk.forEach(k => t.push(...writeSteps(k)));
  pickN(ks.filter(k => [...KJ[k].ex].length > 1), 2).forEach(k => {
    const K = KJ[k], letters = [...K.ex];
    t.push({ t: 'build', id: 'j:' + k, ref: K.ex, ko: K.mean, say: K.rd, tiles: shuffle([...letters, ...pickN(ks.filter(x => !letters.includes(x)), 1)]), step: '단어 만들기' });
  });
  // 같은 한자를 쓰는 한국어 단어 → 한자
  pickN(ks.filter(k => KJ[k].kr !== '-'), 2).forEach(k => {
    const K = KJ[k], wrong = pickN(ks.filter(x => x !== k && !K.kr.includes(kSound(x))), 3);
    t.push(mc({ id: 'j:' + k, step: '퀴즈', prompt: `한국어 "${K.kr}"에도 쓰는 한자는?`, opts: shuffle([k, ...wrong]), optJa: 1, ans: k, fb: `${esc(K.kr)}의 "${esc(kSound(k))}" = ${ja(k)} (${esc(K.hun)})` }));
  });
  const k = pickN(ks, 1)[0], K = KJ[k];
  t.push(mc({ id: 'j:' + k, step: '퀴즈', prompt: '잘 듣고 들린 말을 고르세요', say: K.rd, auto: 1, peek: `한글 발음: <b>${esc(hg(K.rd))}</b>`, opts: opts4(K.ex, ks.map(x => KJ[x].ex)), optJa: 1, ans: K.ex, fb: `${ja(K.ex)} = <span lang="ja">${esc(K.rd)}</span> (${esc(K.mean)})` }));
  if (wk.length) t.push(kanjiDict(pickN(wk, 1)[0], '퀴즈'));
  return t;
}
// 쓰기: 덧쓰기 → 첫 획만 보고 쓰기
const writeSteps = (c, step = '쓰기') => [{ t: 'write', ref: c, mode: 'full', step }, { t: 'write', ref: c, mode: 'first', step }];
// 듣고 쓰기: 빈칸에 혼자 쓴다. 채점해서 복습 간격에 반영한다
const kanaDict = (c, step) => ({ t: 'write', ref: c, mode: 'none', dict: 'kana', id: 'c:' + c, step });
const kanjiDict = (k, step) => ({ t: 'write', ref: k, mode: 'none', dict: 'kanji', id: 'j:' + k, step });

// 문장 조립: 어순을 바꿔도 되는 문장은 마지막 어절(서술어)을 빼고 순서를 바꾼 것도 정답
function sentAnswers(s, re) {
  const ej = s.split(' ').map(x => x.replace(/\|/g, ''));
  if (!re || ej.length < 3) return [ej.join('')];
  const head = ej.slice(0, -1), last = ej[ej.length - 1], out = new Set();
  const perm = (arr, acc) => { if (!arr.length) { out.add(acc.join('') + last); return; } arr.forEach((x, i) => perm(arr.filter((_, j) => j !== i), [...acc, x])); };
  perm(head, []);
  return [...out];
}
function sentBuild(id, step) {
  const x = SENT[id], tiles = x.s.split(/[| ]/);
  return { t: 'build', sent: 1, id, ref: tiles.join(''), alt: sentAnswers(x.s, x.re), ko: x.ko, say: x.s, show: x.s, tiles: shuffle([...tiles, x.d]), extra: x.d, step };
}
const sentMean = (id, pool, step, listen) => { const x = SENT[id]; return mc({ id, step, prompt: listen ? '잘 듣고 뜻을 고르세요' : '무슨 뜻일까요?', big: listen ? '' : x.s, say: listen ? x.s : '', auto: listen ? 1 : 0, peek: listen ? ja(x.s) : '', opts: opts4(x.ko, pool.map(y => SENT[y].ko)), ans: x.ko, sayAfter: listen ? '' : x.s, fb: `${ja(x.s)} ${hgSpan(x.s)}<br>${esc(x.ko)}` }); };
// 동사 활용표(て형 등). rules: [동사 종류, 끝 글자, 바뀌는 꼴, 예]
const rulesHTML = g => `<table class="rules"><thead><tr><th>종류</th><th>끝 글자</th><th>바뀜</th><th>예</th></tr></thead><tbody>${g.rules.map(r => `<tr>${r.map((c, i) => `<td${i ? ' lang="ja"' : ''}>${i ? ja(c) : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${g.note ? `<p class="sub" style="text-align:left">${esc(g.note)}</p>` : ''}`;
// 활용 연습: 사전형을 보고 바뀐 꼴을 고른다. 복습 id는 f:사전형
const CONJ = {}; GRAM.forEach((g, gi) => (g.conj || []).forEach(c => CONJ[plainJa(c[0])] = { c, gi }));
const conjTask = ([dict, ko, ans, wrong], step) => mc({ id: 'f:' + plainJa(dict), step, prompt: `"${ko}"의 て형은?`, big: dict, opts: shuffle([ans, ...wrong]), optJa: 1, ans, sayAfter: ans, fb: `${ja(dict)} → ${ja(ans)}` });
function gramTasks(u) {
  const g = GRAM[u.gi], ids = u.items, t = [];
  ids.forEach((id, i) => t.push({ t: 'intro', k: 's', ref: id, tip: i === 0, step: '듣기', id }));
  pickN(ids, 2).forEach(id => t.push(sentMean(id, ids, '읽기')));
  pickN(kanjiIn(ids.map(id => SENT[id].s).join('')), 2).forEach(c => t.push(...writeSteps(c)));
  if (g.conj) pickN(g.conj, 6).forEach(c => t.push(conjTask(c, '활용 연습')));
  shuffle(ids).forEach(id => t.push(sentBuild(id, '문장 만들기')));
  g.q.forEach(([a, ans, b, wrong, ko]) => t.push(mc({ step: '퀴즈', prompt: '빈칸에 알맞은 말은?', big: a + '（　）' + b, sub: ko, opts: shuffle([ans, ...wrong]), optJa: 1, ans, sayAfter: a + ans + b, fb: `${ja(a + ans + b)}<br>${esc(ko)}<br><span class="sub">${esc(g.tip)}</span>` })));
  t.push(sentMean(pickN(ids, 1)[0], ids, '퀴즈', true));
  return t;
}

function storyTasks(u) {
  const st = STORY[u.si], t = [], idx = st.l.map((_, i) => i);
  t.push({ t: 'intro', k: 'story', ref: u.si, step: '듣기' });
  pickN(idx, 3).forEach(i => t.push(mc({ step: '읽기', prompt: '무슨 뜻일까요?', big: st.l[i][0], opts: opts4(st.l[i][1], st.l.map(x => x[1])), ans: st.l[i][1], sayAfter: st.l[i][0], fb: `${ja(st.l[i][0])}<br>${esc(st.l[i][1])}` })));
  let chars = kanjiIn(st.l.map(x => x[0]).join(''));
  if (!chars.length) chars = [...new Set(reading(st.t).replace(/\s/g, ''))].filter(c => SK[c]);
  pickN(chars, 2).forEach(c => t.push(...writeSteps(c)));
  const n = Math.min(4, st.l.length), s0 = Math.floor(Math.random() * (st.l.length - n + 1));
  const lines = idx.slice(s0, s0 + n);
  t.push({ t: 'order', si: u.si, lines, perm: shuffle(lines), step: '순서 맞추기' });
  st.q.forEach(([q, a, w]) => t.push(mc({ step: '퀴즈', prompt: hasJa(q) ? '이야기 내용에 맞게 고르세요' : q, big: hasJa(q) ? q : '', opts: shuffle([a, ...w]), optJa: hasJa(a) ? 1 : 0, ans: a, fb: `정답: ${hasJa(a) ? ja(a) : esc(a)}` })));
  return t;
}

const itemId = tk => ('id' in tk) ? tk.id : tk.t === 'lpic' ? 'w:' + tk.ref : ['lch', 'rch'].includes(tk.t) ? 'c:' + tk.ref : null;

async function startUnit(id, opt = {}) {
  if (!READY.has(id)) { toast('이 단원은 다음 단계에서 열려요.'); return; }
  const ses = S().session;
  if (ses && !(ses.kind === 'unit' && ses.uid === id)) {
    if (!await ask('하던 세트가 있어요', '새로 시작하면 하던 세트는 사라져요.', '새로 시작')) return;
  } else if (ses) return openLesson(ses);
  const u = U[id];
  const tasks = { baby: babyTasks, kana: kanaTasks, words: wordsTasks, kanji: kanjiTasks, gram: gramTasks, story: storyTasks }[u.kind](u, opt);
  openLesson({ kind: 'unit', uid: id, tasks, i: 0, n: 0, ok: 0, res: {}, age: curAge() });
}
async function startReview() {
  const due = shuffle(dueList()).slice(0, 20);
  if (!due.length) { toast('오늘 복습할 것이 없어요.'); return; }
  if (S().session && !await ask('하던 세트가 있어요', '복습을 시작하면 하던 세트는 사라져요.', '복습 시작')) return;
  const words = Object.keys(WORD);
  const tasks = due.map(id => {
    const v = id.slice(2);
    const two = Math.random() < .5, dict = Math.random() < 1 / 3;
    if (dict && id[0] === 'c' && SK[v] && CH[v]) return kanaDict(v, '복습');
    if (dict && id[0] === 'j' && KJ[v] && !KJ[v].opt) return kanjiDict(v, '복습'); // 쓰기가 선택인 한자는 복습에서도 읽기만
    if (id[0] === 'f') return conjTask(CONJ[v].c, '복습');
    if (id[0] === 'w') return { t: 'lpic', ref: v, opts: shuffle([v, ...pickN(words, 3, [v])]), step: '복습' };
    if (id[0] === 'v') { const pool = U[VOC[v].uid].items; return two ? vocabMean(v, pool, '복습') : vocabListen(v, pool, '복습'); }
    if (id[0] === 'j') { const pool = U[KJ[v].uid].items; return two ? kanjiHun(v, pool, '복습') : kanjiRead(v, pool, '복습'); }
    if (id[0] === 's') return sentBuild(id, '복습');
    const unit = CH[v] ? U[CH[v].uid].items : [];
    return { t: Math.random() < .5 ? 'rch' : 'lch', ref: v, opts: shuffle([v, ...distract(v, 3, unit)]), step: '복습' };
  });
  openLesson({ kind: 'review', tasks, i: 0, n: 0, ok: 0, res: {}, age: curAge() });
}
function openLesson(sess) {
  SESS = sess; S().session = sess; save();
  closeSheet();
  $('#ls').hidden = false; document.body.style.overflow = 'hidden';
  renderTask();
}
function closeLesson() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  $('#ls').hidden = true; document.body.style.overflow = ''; SESS = null; render();
}
function setFoot(html, cls = '') { const ft = $('#ft'); ft.className = cls; $('div', ft).innerHTML = html; }
function renderTask() {
  const s = SESS;
  const pct = Math.round(s.i / s.tasks.length * 100);
  $('.bar i').style.width = pct + '%'; $('.bar').setAttribute('aria-valuenow', pct);
  if (s.i >= s.tasks.length) return finishLesson();
  const tk = s.tasks[s.i];
  ACT = { next };
  setFoot('');
  const bd = $('#bd'); bd.scrollTop = 0;
  bd.innerHTML = `<div>${VIEWS[tk.t](tk)}</div>`;
  if (BIND[tk.t]) BIND[tk.t](tk);
  const h = $('#bd [data-focus]') || $('#bd button'); if (h) h.focus({ preventScroll: true });
}
function next() { SESS.i++; S().session = SESS; save(); renderTask(); }
function kindLabel(tk) { return `<p class="kind">${tk.step}</p>`; }
// 채점 결과 처리
function graded(tk, ok, why) {
  const s = SESS;
  s.n++; if (ok && !tk.again) s.ok++;
  bump();
  const id = itemId(tk);
  if (id) s.res[id] = (s.res[id] === undefined ? true : s.res[id]) && ok;
  if (!ok && !tk.again) {
    const copy = { ...tk, again: 1 };
    if (copy.opts) copy.opts = shuffle(copy.opts);
    if (copy.tiles) copy.tiles = shuffle(copy.tiles);
    s.tasks.push(copy);
  }
  S().session = s; save();
  setFoot(`<div class="fb" role="alert"><b>${ok ? '맞았어요!' : '아쉬워요'}</b>${why || ''}${!ok && !tk.again ? '<p class="sub small">이 문제는 세트 끝에 한 번 더 나와요.</p>' : ''}</div><button class="go" data-a="next">계속</button>`, ok ? 'ok' : 'no');
  $('#ft [data-a=next]').focus({ preventScroll: true });
}
const peekBtn = text => `<button class="alt" data-a="peek">글자로 보기</button><p class="pk peek" hidden>${text}</p>`;

const VIEWS = {
  intro(tk) {
    if (tk.k === 'w') {
      const w = WORD[tk.ref];
      return `${kindLabel(tk)}<div class="card"><div class="pic">${PIC[w.jp] || ''}</div>
      <div class="md">${ja(w.jp)}</div>${hgSpan(w.jp)}
      <p class="q">${esc(w.ko)}</p>${sayBtn(w.jp, true)}
      ${w.adult ? `<p class="adult">어른이 쓰는 말: ${ja(w.adult)} ${hgSpan(w.adult)} <button class="alt" style="min-height:40px;padding:2px 10px" data-say="${esc(w.adult)}">듣기</button></p>` : ''}</div>`;
    }
    if (tk.k === 'v') {
      const v = VOC[tk.ref], u = U[v.uid];
      return `${kindLabel(tk)}${tk.tip && u.tip ? `<p class="note" style="text-align:left">${esc(u.tip)}</p>` : ''}
      <div class="md">${ja(v.w)}</div>${hgSpan(v.w)}<p class="q">${esc(v.ko)}</p>${sayBtn(v.w, true)}`;
    }
    if (tk.k === 'j') {
      const K = KJ[tk.ref], none = x => x === '-' ? '없음' : x;
      return `${kindLabel(tk)}<div class="gl" lang="ja">${K.k}</div><p class="q">${esc(K.hun)}</p>
      <dl class="fact"><dt>음독</dt><dd lang="ja">${esc(none(K.on))}</dd><dt>훈독</dt><dd lang="ja">${esc(none(K.kun))}</dd>
      <dt>예시</dt><dd>${ja(K.ex)} <span lang="ja">(${esc(K.rd)})</span> ${hgSpan(K.rd)} ${sayBtn(K.rd)}<br>${esc(K.mean)}</dd>
      <dt>한국어</dt><dd>${K.kr === '-' ? '자주 쓰는 단어 없음' : esc(K.kr)}</dd><dt>JLPT</dt><dd>${jl(K.k)} (추정)</dd></dl>`;
    }
    if (tk.k === 's') {
      const x = SENT[tk.ref], g = GRAM[x.g];
      return `${kindLabel(tk)}${tk.tip ? `<p class="note" style="text-align:left"><b>${esc(g.d)}</b><br>${esc(g.tip)}</p>${g.rules ? rulesHTML(g) : ''}` : ''}
      <div class="st">${ja(x.s)}</div>${hgSpan(x.s)}<p class="q">${esc(x.ko)}</p>${sayBtn(x.s, true)}`;
    }
    if (tk.k === 'story') {
      const st = STORY[tk.ref];
      return `${kindLabel(tk)}<h2>${ja(st.t)}</h2><p class="sub">${esc(st.n)} · 문장을 누르면 들려요</p>
      <div class="row" style="justify-content:center"><button class="alt" data-a="sayall">전체 듣기</button><button class="alt" data-a="showko">뜻 보기</button></div>
      <div class="rd">${st.l.map(([j, k]) => `<button data-say="${esc(j)}">${ja(j)}<small hidden>${esc(k)}</small></button>`).join('')}</div>`;
    }
    const c = CH[tk.ref], u = U[c.uid];
    return `${kindLabel(tk)}${tk.tip && u.tip ? `<p class="note" style="text-align:left">${esc(u.tip)}</p>` : ''}
    <div class="gl" lang="ja">${tk.ref}</div><p class="q">${esc(soundOf(tk.ref))} <span class="sub">${esc(romaOf(tk.ref))}</span></p>${sayBtn(tk.ref, true)}
    ${c.w !== tk.ref ? `<div class="ph" style="width:100%;text-align:left">${sayBtn(c.w)}<div class="t">${ja(c.w, 'st')} ${hgSpan(c.w)}<div class="sub">${esc(c.ko)}</div></div></div>` : `<p class="sub">${esc(c.ko)}</p>`}`;
  },
  lpic(tk) {
    const w = WORD[tk.ref];
    return `${kindLabel(tk)}<p class="q">잘 듣고 알맞은 그림을 고르세요</p>${sayBtn(w.jp, true, '다시 듣기')}
    ${peekBtn(`${ja(w.jp)} ${hgSpan(w.jp)}`)}
    <div class="opts pics">${tk.opts.map(o => `<button data-a="pick" data-v="${esc(o)}" aria-label="${esc(WORD[o].ko)}">${PIC[o] || esc(WORD[o].ko)}</button>`).join('')}</div>`;
  },
  lch(tk) {
    return `${kindLabel(tk)}<p class="q">잘 듣고 들리는 글자를 고르세요</p>${sayBtn(tk.ref, true, '다시 듣기')}
    ${peekBtn(`소리: <b>${esc(soundOf(tk.ref))}</b> (${esc(romaOf(tk.ref))})`)}
    <div class="opts">${tk.opts.map(o => `<button data-a="pick" data-v="${o}" lang="ja" style="font-size:36px">${o}</button>`).join('')}</div>`;
  },
  rch(tk) {
    return `${kindLabel(tk)}<div class="gl" lang="ja">${tk.ref}</div><p class="q">어떻게 읽을까요?</p>
    <div class="opts">${tk.opts.map(o => `<button data-a="pick" data-v="${o}"><b>${esc(soundOf(o))}</b> <span class="sub">${esc(romaOf(o))}</span></button>`).join('')}</div>`;
  },
  write(tk) {
    const mode = tk.mode || 'full', c = tk.ref;
    let head;
    if (mode === 'none') {
      if (tk.dict === 'kanji') {
        const K = KJ[c];
        head = `<p class="q">듣고 빈칸에 들어갈 한자를 써 보세요</p><p class="md">${ja(K.ex.replace(c, '（　）'))}</p><p class="sub">${esc(K.mean)}</p><div class="row" style="justify-content:center">${sayBtn(K.rd, false, '다시 듣기')}${peekBtn(`읽기: <span lang="ja">${esc(K.rd)}</span> ${hgSpan(K.rd)}`)}</div>`;
      } else {
        head = `<p class="q">잘 듣고 들린 글자를 ${c === toHira(c) ? '히라가나' : '가타카나'}로 써 보세요</p><div class="row" style="justify-content:center">${sayBtn(c, false, '다시 듣기')}${peekBtn(`소리: <b>${esc(soundOf(c))}</b> (${esc(romaOf(c))})`)}</div>`;
      }
    } else head = `<p class="q">${mode === 'full' ? '획순을 보고 따라 써 보세요' : '첫 획만 보여요. 나머지는 기억해서 써 보세요'}</p>`;
    const first = { full: '빨간 선이 획순이에요. 끝나면 1번째 획부터 써요.', first: '회색 첫 획부터 써 보세요.', none: '빈칸에 혼자 써 보세요. 획순 보기를 누르면 틀린 것으로 기록돼요.' }[mode];
    return `${kindLabel(tk)}${head}
    ${padHTML(c, 'pad', mode)}<p class="wmsg" aria-live="polite">${first}</p>
    <div class="row" style="justify-content:center"><button class="alt" data-a="replay">획순 보기</button><button class="alt" data-a="clear">처음부터</button>${mode === 'none' ? '' : sayBtn(c)}</div>
    <p class="credit small" style="margin-top:0">${CREDIT_SHORT}</p>`;
  },
  build(tk) {
    const sy = tk.say || tk.ref;
    const head = tk.sent
      ? `<p class="sub">타일을 눌러 이 뜻의 일본어 문장을 만드세요</p><p class="q">${esc(tk.ko)}</p>${sayBtn(sy, false, '문장 듣기')}`
      : `<p class="q">듣고 글자를 순서대로 놓아 "${esc(tk.ko)}"를 만드세요</p>${sayBtn(sy, true, '다시 듣기')}${peekBtn(`한글 발음: <b>${esc(hg(sy))}</b>`)}`;
    return `${kindLabel(tk)}${head}
    <div class="tl ans" aria-label="만든 ${tk.sent ? '문장' : '단어'}" aria-live="polite"></div>
    <div class="tl src">${tk.tiles.map((c, i) => `<button data-a="tile" data-i="${i}">${ja(c)}</button>`).join('')}</div>`;
  },
  mc(tk) {
    const n = tk.big ? reading(tk.big).replace(/\s/g, '').length : 0;
    const big = tk.big ? `<div class="${n <= 2 ? 'gl' : n <= 6 ? 'md' : 'st'}">${ja(tk.big)}</div>` : '';
    const one = tk.opts.some(o => reading(o).length > (tk.optJa ? 6 : 9));
    return `${kindLabel(tk)}<p class="q">${esc(tk.prompt)}</p>${big}${tk.sub ? `<p class="sub">${esc(tk.sub)}</p>` : ''}
    ${tk.say ? sayBtn(tk.say, true, '다시 듣기') : ''}${tk.peek ? peekBtn(tk.peek) : ''}
    <div class="opts${one ? ' one' : ''}">${tk.opts.map((o, i) => `<button data-a="mcpick" data-i="${i}">${tk.optJa ? ja(o) : esc(o)}</button>`).join('')}</div>`;
  },
  order(tk) {
    const st = STORY[tk.si];
    return `${kindLabel(tk)}<p class="q">이야기 순서대로 문장을 누르세요</p><p class="sub">${ja(st.t)}</p>
    <div class="rd ans" aria-label="고른 순서" aria-live="polite"></div>
    <div class="rd src">${tk.perm.map(i => `<button data-a="oline" data-i="${i}">${ja(st.l[i][0])}</button>`).join('')}</div>`;
  }
};

function onPick(tk, why) {
  ACT.pick = btn => {
    if ($('#bd .opts').dataset.done) return;
    $('#bd .opts').dataset.done = 1;
    const ok = btn.dataset.v === tk.ref;
    $$('#bd .opts button').forEach(b => { b.disabled = true; if (b.dataset.v === tk.ref) b.classList.add('y'); });
    if (!ok) btn.classList.add('x');
    graded(tk, ok, ok ? '' : why(btn.dataset.v));
  };
}
const BIND = {
  intro(tk) {
    setFoot('<button class="go" data-a="next" data-focus>다음</button>');
    if (tk.k === 'story') {
      const st = STORY[tk.ref];
      ACT.sayall = () => sayAll(st.l.map(x => x[0]));
      ACT.showko = b => { $$('#bd .rd small').forEach(s => s.hidden = !s.hidden); b.textContent = b.textContent === '뜻 보기' ? '뜻 숨기기' : '뜻 보기'; };
      return;
    }
    const t = tk.k === 'j' ? KJ[tk.ref].rd : tk.k === 's' ? SENT[tk.ref].s : tk.ref;
    setTimeout(() => say(t), 250);
  },
  mc(tk) {
    if (tk.say && tk.auto) setTimeout(() => say(tk.say), 300);
    ACT.mcpick = btn => {
      const box = $('#bd .opts'); if (box.dataset.done) return; box.dataset.done = 1;
      const ok = tk.opts[+btn.dataset.i] === tk.ans;
      $$('#bd .opts button').forEach(b => { b.disabled = true; if (tk.opts[+b.dataset.i] === tk.ans) b.classList.add('y'); });
      if (!ok) btn.classList.add('x');
      if (tk.sayAfter) say(tk.sayAfter);
      graded(tk, ok, `<p>${tk.fb || ''}</p>`);
    };
  },
  order(tk) {
    const st = STORY[tk.si], placed = [];
    let done = false;
    const draw = () => {
      $('#bd .ans').innerHTML = placed.map((i, k) => `<button data-a="unline" data-k="${k}"><b>${k + 1}.</b> ${ja(st.l[i][0])}</button>`).join('');
      $$('#bd .src button').forEach(b => b.hidden = placed.includes(+b.dataset.i));
      $('#ft [data-a=check]').disabled = placed.length !== tk.lines.length;
    };
    ACT.oline = b => { if (!done) { placed.push(+b.dataset.i); draw(); } };
    ACT.unline = b => { if (!done) { placed.splice(+b.dataset.k, 1); draw(); } };
    ACT.check = () => {
      if (done) return; done = true;
      const ok = placed.every((x, i) => x === tk.lines[i]);
      $$('#bd .rd button').forEach(b => b.disabled = true);
      graded(tk, ok, ok ? '' : `<p>올바른 순서:</p>${tk.lines.map((i, k) => `<p>${k + 1}. ${ja(st.l[i][0])} <span class="sub">${esc(st.l[i][1])}</span></p>`).join('')}`);
    };
    setFoot('<button class="go" data-a="check" disabled>확인</button>');
  },
  lpic(tk) {
    setTimeout(() => say(tk.ref), 300);
    onPick(tk, v => { const w = WORD[tk.ref]; return `<p>들린 말: ${ja(w.jp)} = ${esc(w.ko)}${w.adult ? ` (어른 말: ${ja(w.adult)})` : ''}</p><p>고른 그림: ${esc(WORD[v].ko)} = ${ja(v)}</p>`; });
  },
  lch(tk) {
    setTimeout(() => say(tk.ref), 300);
    onPick(tk, v => `<p>들린 소리: ${ja(tk.ref)} "${esc(soundOf(tk.ref))}"</p><p>고른 글자: ${ja(v)} "${esc(soundOf(v))}"</p>`);
  },
  rch(tk) {
    const base = ACT;
    onPick(tk, v => `<p>${ja(tk.ref)} 읽는 법: "${esc(soundOf(tk.ref))}" (${esc(romaOf(tk.ref))})</p><p>"${esc(soundOf(v))}" 소리를 내는 글자: ${ja(v)}</p>`);
    const pick = base.pick; base.pick = b => { say(tk.ref); pick(b); };
  },
  write(tk) {
    const svg = $('#bd .pad'), msg = $('#bd .wmsg'), mode = tk.mode || 'full', c = tk.ref;
    let finished = false, peeked = false;
    const sound = tk.dict === 'kanji' ? KJ[c].rd : c;
    const w = new Writer(svg, c, msg, fails => {
      finished = true;
      if (mode === 'none') {
        // 듣고 쓰기는 채점한다: 획순을 보지 않고 2번 이하로 틀리면 정답
        const ok = !peeked && fails <= 2;
        const info = tk.dict === 'kanji' ? `${ja(c)} ${esc(KJ[c].hun)} · ${ja(KJ[c].ex)} <span lang="ja">(${esc(KJ[c].rd)})</span>` : `${ja(c)} "${esc(soundOf(c))}" (${esc(romaOf(c))})`;
        graded(tk, ok, `<p>${info}</p>${ok ? '' : `<p class="sub small">${peeked ? '획순을 봤어요.' : `${fails}번 틀렸어요.`} 내일 복습에서 다시 써 봐요.</p>`}`);
        say(sound);
        return;
      }
      bump(); SESS.n++;
      if (fails >= 3 && !tk.again) { SESS.tasks.push({ ...tk, again: 1 }); }
      S().session = SESS; save();
      setFoot(`<div class="fb" role="alert"><b>${fails ? '다 썼어요' : '잘 썼어요!'}</b>${fails >= 3 && !tk.again ? '<p class="sub small">세트 끝에 한 번 더 써 봐요.</p>' : ''}</div><button class="go" data-a="next">계속</button>`, 'ok');
      $('#ft [data-a=next]').focus({ preventScroll: true });
    }, mode);
    const demo = () => animateStrokes(svg, c, 'h', null, () => { if (!finished) { $('.dd', svg).innerHTML = ''; w.reset(); } });
    ACT.replay = () => { if (finished) return animateStrokes(svg, c, 'd'); peeked = true; w.reset(); demo(); };
    ACT.clear = () => { if (!finished) w.reset(); };
    if (mode === 'none') {
      // 건너뛰면 틀린 것으로 기록
      ACT.skipw = () => { if (finished) return; finished = true; graded(tk, false, `<p>정답: ${tk.dict === 'kanji' ? ja(c) + ' ' + esc(KJ[c].hun) : ja(c) + ' "' + esc(soundOf(c)) + '"'}</p>`); animateStrokes(svg, c, 'h'); say(sound); };
      setFoot('<button class="alt" data-a="skipw">모르겠어요</button>');
      setTimeout(() => say(sound), 300);
    } else {
      setFoot('<button class="alt" data-a="next">건너뛰기</button>');
      if (mode === 'full') demo();
    }
  },
  build(tk) {
    const placed = [];
    const draw = () => {
      $('#bd .ans').innerHTML = placed.map((i, k) => `<button data-a="untile" data-k="${k}" aria-label="${esc(plainJa(tk.tiles[i]))} 빼기">${ja(tk.tiles[i])}</button>`).join('');
      $$('#bd .src button').forEach(b => b.disabled = placed.includes(+b.dataset.i));
      const c = $('#ft [data-a=check]'); if (c) c.disabled = !placed.length;
    };
    ACT.tile = b => { if (done) return; placed.push(+b.dataset.i); draw(); };
    ACT.untile = b => { if (done) return; placed.splice(+b.dataset.k, 1); draw(); };
    let done = false;
    ACT.check = () => {
      if (done || !placed.length) return; done = true;
      const used = placed.map(i => tk.tiles[i]), ans = used.join('');
      const ok = (tk.alt || [tk.ref]).includes(ans);
      $$('#bd .tl button').forEach(b => b.disabled = true);
      const show = tk.show || tk.ref, sy = tk.say || tk.ref;
      say(sy);
      let why = `<p>${ja(show)} ${hgSpan(sy)} = ${esc(tk.ko)}</p>`;
      if (!ok) {
        why = `<p>정답: ${ja(show)} ${hgSpan(sy)}</p><p>만든 ${tk.sent ? '문장' : '말'}: ${ja(used.join(tk.sent ? ' ' : ''))}</p>`;
        if (tk.sent) {
          const cnt = (arr, x) => arr.filter(y => y === x).length;
          const canon = tk.tiles.slice(); canon.splice(canon.lastIndexOf(tk.extra), 1);
          if (cnt(used, tk.extra) > cnt(canon, tk.extra)) why += `<p>${ja(tk.extra)} 타일은 이 문장에 필요 없어요.</p>`;
          else if (used.length < canon.length) why += '<p>빠진 타일이 있어요.</p>';
          else why += '<p>순서를 확인하세요. 일본어는 한국어와 어순이 같아요.</p>';
          why += `<p class="sub small">${esc(GRAM[SENT[tk.id].g].tip)}</p>`;
        }
      }
      graded(tk, ok, why);
    };
    if (!tk.sent) setTimeout(() => say(tk.say || tk.ref), 300);
    setFoot('<button class="go" data-a="check" disabled>확인</button>');
  }
};

function finishLesson() {
  const s = SESS, st = S();
  const before = s.age;
  const notes = [];
  if (s.kind === 'unit') {
    const u = U[s.uid];
    st.done[u.id] = today();
    if (u.kind === 'baby') { u.items.forEach(w => srsAdd('w:' + w)); if (album('word', u.items[0])) notes.push('성장 앨범에 "첫 단어"가 생겼어요.'); }
    if (u.kind === 'kana') {
      u.items.forEach(c => srsAdd('c:' + c));
      const kata = u.items[0] !== toHira(u.items[0]);
      if (album(kata ? 'kata' : 'char', u.items[0])) notes.push(`성장 앨범에 "${kata ? '첫 가타카나' : '첫 히라가나'}"가 생겼어요.`);
    }
    if (u.kind === 'words') u.items.forEach(w => srsAdd('v:' + w));
    if (u.kind === 'kanji') { u.items.forEach(k => srsAdd('j:' + k)); if (album('kanji', u.items[0])) notes.push('성장 앨범에 "첫 한자"가 생겼어요.'); }
    if (u.kind === 'gram') { u.items.forEach(id => srsAdd(id)); Object.keys(s.res).filter(k => k.startsWith('f:')).forEach(srsAdd); /* 활용 연습에서 푼 동사 */ if (album('sent', plainJa(SENT[u.items[0]].s))) notes.push('성장 앨범에 "첫 문장"이 생겼어요.'); }
    if (u.kind === 'story' && album('story', plainJa(STORY[u.si].t))) notes.push('성장 앨범에 "첫 이야기"가 생겼어요.');
  } else {
    Object.entries(s.res).forEach(([id, ok]) => srsResult(id, ok));
    if (album('review', `${s.n}문제`)) notes.push('성장 앨범에 "첫 복습"이 생겼어요.');
  }
  if (streak() >= 7) album('week', `${streak()}일`);
  ageAlbums();
  st.session = null; save();
  const after = curAge();
  const grown = s.kind === 'unit' && after > before;
  $('.bar i').style.width = '100%';
  $('#bd').innerHTML = `<div>
    ${grown ? `<div class="scene" style="width:100%;border-radius:16px;height:220px">${sceneOf(stageOf(after))}</div><h1>${after}살이 되었어요!</h1>${stageOf(after) > stageOf(before) ? `<p>${STAGES[stageOf(after)].name}에 들어갔어요.</p>` : ''}` : '<h1>세트 완료!</h1>'}
    <p class="q">처음에 맞힌 문제 ${s.ok} / ${s.tasks.filter(t => !t.again && t.t !== 'intro' && !(t.t === 'write' && t.mode !== 'none')).length}</p>
    ${s.kind === 'unit' ? '<p class="sub">배운 것은 내일부터 복습에 나와요.</p>' : '<p class="sub">다음 복습 날짜가 정해졌어요.</p>'}
    ${notes.map(n => `<p class="note">${n}</p>`).join('')}
  </div>`;
  ACT = { end: closeLesson };
  setFoot('<button class="go" data-a="end">끝내기</button>');
  $('#ft button').focus();
}

// ═════════ 이벤트 ═════════
document.addEventListener('click', e => {
  const sayEl = e.target.closest('[data-say]');
  if (sayEl) { say(sayEl.dataset.say); return; }
  const tab = e.target.closest('[data-tab]');
  if (tab) { location.hash = '#' + tab.dataset.tab; return; }
});
$('#ls').addEventListener('click', e => {
  const a = e.target.closest('[data-a]'); if (!a || a.disabled) return;
  const k = a.dataset.a;
  if (k === 'peek') { const p = a.nextElementSibling; p.hidden = false; a.hidden = true; return; }
  if (ACT[k]) ACT[k](a);
});
$('#x').addEventListener('click', async () => {
  if (!SESS || SESS.i >= SESS.tasks.length) return closeLesson();
  if (await ask('그만할까요?', '지금까지 한 것은 저장돼요. 오늘 화면의 "이어서 하기"로 계속할 수 있어요.', '그만하기', false)) closeLesson();
});
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet' || e.target.closest('.shx')) closeSheet(); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('#sheet').hidden) closeSheet();
  else if (!$('#ls').hidden) $('#x').click();
});

$('#app').addEventListener('click', async e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const v = a.dataset.v;
  switch (a.dataset.act) {
    case 'bornpick': bornPick = v; render(); break;
    case 'borngo': {
      const s = S(); s.start = bornPick; album('born', 'おぎゃあ'); ageAlbums(); save(); location.hash = '#today'; render(); break;
    }
    case 'start': startUnit(a.dataset.u); break;
    case 'resume': if (S().session) openLesson(S().session); break;
    case 'review': startReview(); break;
    case 'unit': unitSheet(a.dataset.u); break;
    case 'maptab': MAPTAB = v; render(); break;
    case 'kanatab': KANATAB = v; render(); break;
    case 'ch': charSheet(a.dataset.c); break;
    case 'kj': kanjiSheet(a.dataset.c); break;
    case 'diary': diarySheet(); break;
    case 'shiri': shiriStart(); break;
    case 'voicehelp': openSheet(`<h2>일본어 음성</h2><div style="text-align:left;display:grid;gap:8px">${VOICE_HELP}</div>`, '일본어 음성'); break;
    case 'backup': {
      const code = Store.exportCode(), out = $('#bkout');
      out.value = code; out.hidden = false; out.select();
      let ok = false;
      try { await navigator.clipboard.writeText(code); ok = true; } catch (err) { try { ok = document.execCommand('copy'); } catch (e2) { ok = false; } }
      toast(ok ? '백업 코드를 복사했어요. 메모장 등에 붙여 넣어 보관하세요.' : '아래 코드를 길게 눌러 직접 복사해 주세요.', 3500);
      break;
    }
    case 'restore': {
      const code = $('#bkin').value.trim();
      const data = Store.parseCode(code);
      if (!data) { toast('코드를 읽지 못했어요. NJL1:로 시작하는 코드 전체를 붙여 넣었는지 확인해 주세요.', 3500); break; }
      if (await ask('기록을 복원할까요?', `지금 이 기기의 기록은 백업 코드의 기록(마친 단원 ${Object.keys(data.done).length}개)으로 바뀌어요.`, '복원하기')) {
        Store.importCode(code); toast('복원했어요.'); render();
      }
      break;
    }
    case 'reset': {
      if (!await ask('기록을 모두 지울까요?', '배운 단원, 복습, 앨범, 설정이 모두 지워지고 되돌릴 수 없어요. 먼저 백업 코드를 복사해 두세요.', '다음')) break;
      if (!await ask('정말 지울까요?', '마지막 확인이에요. 지우면 처음 태어나는 화면으로 돌아가요.', '모두 지우기')) break;
      Store.reset(); bornPick = 'zero'; location.hash = ''; render(); toast('기록을 지웠어요.');
      break;
    }
  }
});
$('#app').addEventListener('change', e => {
  const el = e.target.closest('[data-set]'); if (!el) return;
  const st = S().settings, k = el.dataset.set;
  if (el.type === 'checkbox') st[k] = el.checked;
  else if (k === 'rate') { st.rate = +el.value; $('#ratev').textContent = st.rate.toFixed(1) + '배'; }
  else st[k] = el.value;
  save(); applySettings();
});
$('#app').addEventListener('input', e => { if (e.target.id === 'rate') $('#ratev').textContent = (+e.target.value).toFixed(1) + '배'; });
window.addEventListener('hashchange', () => { if ($('#ls').hidden) { closeSheet(); render(); } });

// ───────── 시작 ─────────
Store.load();
initVoice();
render();
