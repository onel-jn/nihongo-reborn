// 저장 전담 모듈. 화면 코드(app.js)는 이 파일의 Store만 사용한다.
// 나중에 로그인과 서버 저장을 붙일 때는 backend 객체만 서버용으로 바꾸면 된다.
(function () {
  const KEY = 'nihongo-life';
  const VERSION = 1;
  const CODE_PREFIX = 'NJL1:';

  // 저장 장소. 지금은 이 기기의 localStorage.
  const backend = {
    read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    write(text) { try { localStorage.setItem(KEY, text); return true; } catch (e) { return false; } },
    clear() { try { localStorage.removeItem(KEY); } catch (e) { /* 무시 */ } }
  };

  function blank() {
    return {
      v: VERSION,
      created: Date.now(),
      start: null,          // 'zero' | 'hira' | 'kata'
      done: {},             // 단원 id -> 마친 날짜(YYYY-MM-DD)
      srs: {},              // 항목 id -> {b: 간격 단계, due: 'YYYY-MM-DD', n: 틀린 횟수}
      days: {},             // 날짜 -> 그날 푼 문제 수
      album: {},            // 성장 앨범: 이름 -> {d: 날짜, t: 내용}
      diary: [],            // 그림일기
      session: null,        // 하다 만 세트
      settings: { hg: true, furi: true, rate: 1, theme: 'auto' }
    };
  }

  // 버전이 바뀌면 여기에서 예전 기록을 새 구조로 옮긴다.
  function migrate(s) {
    if (!s || typeof s !== 'object') return blank();
    const b = blank();
    // 빠진 필드를 기본값으로 채운다
    for (const k of Object.keys(b)) if (s[k] === undefined) s[k] = b[k];
    s.settings = Object.assign({}, b.settings, s.settings || {});
    // if (s.v === 1) { ...v2로 변환...; s.v = 2; }
    s.v = VERSION;
    return s;
  }

  let state = null;

  function load() {
    const raw = backend.read();
    try { state = migrate(raw ? JSON.parse(raw) : null); }
    catch (e) { state = blank(); }
    return state;
  }

  function save() {
    if (!state) return false;
    return backend.write(JSON.stringify(state));
  }

  // UTF-8 안전한 base64 해독
  function fromB64(b64) { return new TextDecoder().decode(Uint8Array.from(atob(b64), c => c.charCodeAt(0))); }

  function exportCode() {
    const json = JSON.stringify(state);
    let bin = '';
    const bytes = new TextEncoder().encode(json);
    for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return CODE_PREFIX + btoa(bin);
  }

  // 붙여 넣은 코드를 검사만 한다. 성공하면 기록 객체, 실패하면 null
  function parseCode(code) {
    code = String(code || '').replace(/\s+/g, '');
    if (!code.startsWith(CODE_PREFIX)) return null;
    try {
      const s = JSON.parse(fromB64(code.slice(CODE_PREFIX.length)));
      if (!s || typeof s !== 'object' || typeof s.v !== 'number' || !s.done) return null;
      if (s.v > VERSION) return null; // 더 새로운 버전의 기록
      return migrate(s);
    } catch (e) { return null; }
  }

  function importCode(code) {
    const s = parseCode(code);
    if (!s) return false;
    state = s;
    save();
    return true;
  }

  function reset() {
    backend.clear();
    state = blank();
    save();
    return state;
  }

  window.Store = {
    VERSION,
    load, save, reset,
    exportCode, parseCode, importCode,
    get state() { return state || load(); }
  };
})();
