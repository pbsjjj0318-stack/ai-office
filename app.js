/* AI 오피스 — 화면 동작
 *
 * ╔═══════════════════════════════════════════════════════════════════╗
 * ║  여기만 고치면 이름·파트·역할·자리가 바뀝니다.                        ║
 * ║                                                                  ║
 * ║  AGENTS : 파트별 비서. 배열 순서 = 자리 번호 (파트5+총괄+빈자리)           ║
 * ║           가동 중이면 desk(책상 앞)로, 대기 중이면 라운지 자리로            ║
 * ║           캐릭터 그림이 실제로 걸어갑니다.                               ║
 * ║    part  파트명 ("운행", "집안" …)                                  ║
 * ║    name  비서 이름            role  맡은 일                          ║
 * ║    greet 한 줄 인사말         emoji 이모지(카드·시트)                 ║
 * ║    char  캐릭터 그림 파일 (assets/char-*.png — 배경 투명 PNG)          ║
 * ║    desk  { x, y, h } 책상 자리. x·y 는 그림 대비 %, y 는 발밑,         ║
 * ║                       h 는 그림 너비 대비 캐릭터 키(%)                  ║
 * ║                                                                  ║
 * ║  LOUNGE_SEATS : 라운지 자리 5곳 — 대기 중인 파트가 순서대로 들어갑니다.   ║
 * ║  ROOMS  : 사진 위 방 이름표. x, y (%)와 이름만 고치면 됩니다.         ║
 * ║           manager: true 인 방은 총괄 매니저 자리로 표시됩니다.        ║
 * ║                                                                  ║
 * ║  OFFICE : 헤더 문구 (비서실 이름, 총괄 매니저 이름)                  ║
 * ╚═══════════════════════════════════════════════════════════════════╝
 */
const OFFICE = {
  title: '콩이 비서실',
  manager: '콩이',           // 총괄 매니저
  managerRole: '총괄 매니저',
  owner: '병수님',
  place: '물금 오피스',
};

/* 파트별 비서 — 가동 중이면 그림 속 자기 책상 앞에 서 있고,
   대기 중이면 라운지 소파 앞으로 옮겨 갑니다. */
const AGENTS = [
  { part: '운행', name: '곰', emoji: '🐻', role: '배차·식단 확인', greet: '오늘 배차 확인해 뒀어요.',
    char: 'assets/char-bear.png',    desk: { x: 20.6, y: 47.6, h: 16.0 } },
  { part: '콘텐츠', name: '여우', emoji: '🦊', role: '쇼츠 대본·소재', greet: '오늘 소재 몇 개 뽑았어요.',
    char: 'assets/char-fox.png',     desk: { x: 38.8, y: 55.6, h: 16.5 } },
  { part: '사무', name: '너구리', emoji: '🦝', role: '메일·서류·신청', greet: '안 읽은 메일 세어 봤어요.',
    char: 'assets/char-raccoon.png', desk: { x: 58.4, y: 41.5, h: 16.8 } },
  { part: '집안', name: '강아지', emoji: '🐶', role: '예주·집안 일정', greet: '예주 일정 챙겨 뒀어요.',
    char: 'assets/char-dog.png',     desk: { x: 16.8, y: 63.6, h: 17.4 } },
  { part: '돈', name: '토끼', emoji: '🐰', role: '포인트·구독·청구서', greet: '이번 달 쓸 돈 정리했어요.',
    char: 'assets/char-rabbit.png',  desk: { x: 29.1, y: 73.1, h: 17.1 } },
];

/* 라운지 자리 — 오른쪽 아래 소파 앞. 대기 중인 파트가 이 순서대로 들어갑니다.
   앞줄(아래) 두 자리는 조금 크게 그려 원근을 맞춥니다. */
const LOUNGE_SEATS = [
  { x: 70.2, y: 72.2, h: 12.8 },   // 소파 왼쪽 좌석
  { x: 83.1, y: 73.8, h: 12.8 },   // 소파 오른쪽(긴 좌석)
  { x: 65.4, y: 80.7, h: 13.2 },   // 흰 1인 암체어
  { x: 70.6, y: 86.9, h: 13.8 },   // 소파 앞 자유석 (테이블 왼쪽)
  { x: 78.5, y: 83.6, h: 13.8 },   // 소파 앞 자유석 (테이블 오른쪽)
];

/* 나머지 두 자리 — 총괄 콩이(유리 회의실 원탁, 파트보다 큰 금색 링)와
   비어 있는 다음 파트 자리(라운지 빈 안락의자) */
const EXTRA_SPOTS = [
  { kind: 'manager', part: '', name: '콩이', emoji: '👑', role: '총괄 매니저 · 전체 지휘',
    greet: '다섯 파트를 제가 지휘하고 있어요.', tag: '콩이 · 총괄', x: 74.2, y: 41.0 },
  { kind: 'spare', part: '', name: '새 파트 자리', emoji: '➕', role: '비어 있는 자리',
    greet: '아직 비어 있어요. 파트를 늘리면 여기 들어옵니다.', tag: '새 파트', x: 58.5, y: 85.0 },
];

const ROOMS = [
  { emoji: '🌿', name: '대회의실', x: 82.5, y: 20.5 },                 // 오른쪽 유리 회의실
  { emoji: '📚', name: '자료실', x: 94.0, y: 45.5 },                  // 오른쪽 책장
  { emoji: '🚪', name: '현관', x: 26, y: 83 },                        // 아래 계단·출입구
  { emoji: '🛋️', name: '라운지', x: 72.0, y: 57.0 },                 // 오른쪽 아래 소파
];

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const scene = $('scene');
  const sheet = $('sheet');
  const scrim = $('scrim');
  const elEmoji = $('sheetEmoji');
  const elName = $('sheetName');
  const elRole = $('sheetRole');
  const elGreet = $('sheetGreet');

  let current = -1;
  let hideTimer = null;

  /* ── 헤더 문구 ─────────────────────────────────── */
  $('officeTitle').textContent = OFFICE.title;
  $('officeSub').textContent = OFFICE.managerRole + ' ' + OFFICE.manager + ' · ' + AGENTS.length + '개 파트';
  $('introName').textContent = OFFICE.title + ' 본부';
  $('introTitle').textContent = OFFICE.owner + ', ' + AGENTS.length + '개 파트가 대기 중이에요';

  /* ── 방 이름표 ─────────────────────────────────── */
  ROOMS.forEach((r) => {
    const label = document.createElement('span');
    label.className = 'room' + (r.manager ? ' room-manager' : '');
    label.style.setProperty('--x', r.x + '%');
    label.style.setProperty('--y', r.y + '%');
    label.innerHTML = '<span class="room-ico" aria-hidden="true">' + r.emoji + '</span>' +
      (r.manager ? r.name + ' · ' + OFFICE.manager + '(총괄)' : r.name);
    scene.appendChild(label);
  });

  /* ── 누를 자리 (파트 5 + 총괄 + 빈 자리) ───────────
   *  화면에는 캐릭터 그림이 보이고, 그 발밑에 투명한 버튼이 함께 움직입니다.
   *  (그림 자체는 pointer-events:none — 누르는 일은 이 버튼이 맡습니다.) */
  const SPOTS = AGENTS.map((a) => Object.assign({ kind: 'part' }, a)).concat(EXTRA_SPOTS);

  function placeAt(el, pos) {
    el.style.setProperty('--x', pos.x + '%');
    el.style.setProperty('--y', pos.y + '%');
  }

  /* 누를 곳은 캐릭터 그림에 딱 맞춰 둡니다(그림이 작으니 44px 사각형이면 옆 캐릭터를 가림) */
  function sizeSpot(el, h) {
    if (!h) return;
    el.style.setProperty('--w', Math.max(10, h * 0.8) + 'cqw');
    el.style.setProperty('--h', (h + 0.6) + 'cqw');
  }

  const spots = SPOTS.map((a, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hotspot' + (a.kind === 'part' ? ' part' : '') +
      (a.kind === 'manager' ? ' mgr' : '') + (a.kind === 'spare' ? ' spare' : '');
    placeAt(b, a.desk || a);
    b.setAttribute('aria-label', a.kind === 'part'
      ? a.part + ' 파트 담당 비서 ' + a.name + ' — ' + a.role
      : a.name + ' — ' + a.role);
    b.dataset.index = String(i);

    const ring = document.createElement('span');
    ring.className = 'ring';
    b.appendChild(ring);

    // 빈 자리처럼 이름표가 필요한 자리
    if (a.tag) {
      const tag = document.createElement('span');
      tag.className = 'spot-tag';
      tag.setAttribute('aria-hidden', 'true');
      tag.textContent = a.tag;
      b.appendChild(tag);
    }

    b.addEventListener('click', (e) => {
      e.stopPropagation();       // 바깥 탭 닫기와 겹치지 않게
      openSheet(i);
    });
    scene.appendChild(b);
    return b;
  });

  /* ── 캐릭터 — 배경 위에 얹는 투명 PNG ───────────────
   *  applyStates() 가 상태에 따라 책상(desk) ↔ 라운지(LOUNGE_SEATS)로 옮깁니다.
   *  left·top 이 바뀌면 CSS transition 이 부드럽게 걸어가게 합니다. */
  const chars = AGENTS.map((a) => {
    const wrap = document.createElement('span');
    wrap.className = 'char-wrap';
    wrap.dataset.part = a.part;

    const img = document.createElement('img');
    img.className = 'char';
    img.src = a.char;
    img.alt = '';               // 이름은 발밑 이름표·시트가 읽어 줍니다
    img.decoding = 'async';
    img.draggable = false;

    const tag = document.createElement('span');
    tag.className = 'char-tag';
    tag.setAttribute('aria-hidden', 'true');
    tag.textContent = a.part;

    wrap.append(img, tag);
    placeAt(wrap, a.desk);
    wrap.style.setProperty('--h', a.desk.h + 'cqw');
    scene.appendChild(wrap);
    return wrap;
  });

  /* 발밑 위치와 키를 함께 지정 */
  function placeChar(el, pos) {
    placeAt(el, pos);
    el.style.setProperty('--h', pos.h + 'cqw');
  }

  /* ── 시트 ─────────────────────────────────────── */
  function openSheet(i) {
    const a = SPOTS[i];
    if (!a) return;

    elEmoji.textContent = a.emoji;
    elName.textContent = a.name;
    elRole.textContent = a.kind === 'part'
      ? a.part + ' 파트 · 담당 비서 ' + a.name
      : a.role;                                     // 총괄 → '총괄 매니저 · 전체 지휘'
    setSheetState(a);
    elGreet.textContent = a.greet;
    renderSheetLog(a);
    current = i;
    spots.forEach((s, k) => s.classList.toggle('on', k === i));

    clearTimeout(hideTimer);
    sheet.hidden = false;
    scrim.hidden = false;
    requestAnimationFrame(() => {
      sheet.classList.add('show');
      scrim.classList.add('show');
      sheet.classList.remove('swapping');
      void sheet.offsetWidth;
      sheet.classList.add('swapping');
    });
    document.body.classList.add('locked');
  }

  /* 시트 안 상태 한 줄 — 가동 중 / 대기 중 (총괄은 늘 가동, 빈 자리는 없음) */
  function setSheetState(a) {
    const st = $('sheetState');
    if (!st) return;
    if (a.kind === 'spare') {
      st.hidden = true;
      return;
    }
    const on = a.kind === 'manager' ? true : isActive(a.part);
    st.hidden = false;
    st.textContent = on ? '가동 중' : '대기 중';
    st.className = 'sheet-state' + (on ? ' on' : '');
  }

  function closeSheet() {
    if (current < 0) return;
    current = -1;
    spots.forEach((s) => s.classList.remove('on'));
    sheet.classList.remove('show', 'swapping');
    scrim.classList.remove('show');
    document.body.classList.remove('locked');
    hideTimer = setTimeout(() => {
      sheet.hidden = true;
      scrim.hidden = true;
    }, 320);
  }

  $('sheetClose').addEventListener('click', (e) => {
    e.stopPropagation();
    closeSheet();
  });

  sheet.addEventListener('click', (e) => e.stopPropagation());

  document.addEventListener('click', (e) => {
    if (current < 0) return;
    if (e.target.closest('.sheet') || e.target.closest('.hotspot')) return;
    closeSheet();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current >= 0) closeSheet();
  });

  // 아래로 쓸어내려 닫기
  let startY = null;
  sheet.addEventListener('touchstart', (e) => { startY = e.touches[0].clientY; }, { passive: true });
  sheet.addEventListener('touchmove', (e) => {
    if (startY === null) return;
    const dy = e.touches[0].clientY - startY;
    if (dy > 0) sheet.style.transform = 'translate(-50%, ' + dy + 'px)';
  }, { passive: true });
  sheet.addEventListener('touchend', (e) => {
    if (startY === null) return;
    const dy = e.changedTouches[0].clientY - startY;
    sheet.style.transform = '';
    startY = null;
    if (dy > 70) closeSheet();
  });

  /* ── 탭 ───────────────────────────────────────── */
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const panels = {
    map: $('panel-map'),
    work: $('panel-work'),
    status: $('panel-status'),
    memo: $('panel-memo'),
  };

  function selectTab(key) {
    tabs.forEach((t) => {
      const on = t.dataset.tab === key;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Object.keys(panels).forEach((k) => { panels[k].hidden = k !== key; });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  tabs.forEach((t) => t.addEventListener('click', () => selectTab(t.dataset.tab)));

  /* ── 파트별 최근 기록 (data/log.json) ─────────────
   *  data/log.json 만 고쳐서 push 하면 화면 기록이 바뀝니다.
   *  { updated, tasks: [{ date, part, agent, text, status }] }
   *  status: done(완료) / doing(진행 중) / wait(대기)   part: AGENTS 의 part 와 똑같이
   */
  const LOG_URL = 'data/log.json';
  const STATUS_LABEL = { done: '완료', doing: '진행 중', wait: '대기' };
  const PART_MAX = 2;      // 작업실·시트에 보이는 파트당 기록 수
  const RECENT_MAX = 5;    // 비서현황 '최근 한 일' 개수
  let LOG = { updated: '', tasks: [] };

  const partTasks = (part) => {
    const out = [];
    for (let i = 0; i < LOG.tasks.length && out.length < PART_MAX; i++) {
      if (LOG.tasks[i].part === part) out.push(LOG.tasks[i]);
    }
    return out;
  };

  /* ── 상태 판정 규칙 (여기 한 곳에서만) ───────────────
   *  그 파트의 '가장 최근 기록'의 status 가 doing 이면 '가동 중',
   *  그 외(done · wait · 기록 없음)는 '대기 중'.
   *  가장 최근 기록 = data/log.json 을 normalizeLog 로 정리(최신순)한 뒤
   *  그 파트에서 처음 나오는 항목. */
  function latestOf(part) {
    for (let i = 0; i < LOG.tasks.length; i++) {
      if (LOG.tasks[i].part === part) return LOG.tasks[i];
    }
    return null;
  }

  function isActive(part) {
    const t = latestOf(part);
    return !!t && t.status === 'doing';
  }

  function normalizeLog(raw) {
    const known = {};
    AGENTS.forEach((a) => { known[a.part] = true; });
    const tasks = [];
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.tasks)) {
      return { updated: '', tasks: tasks };
    }
    raw.tasks.forEach((t) => {
      if (!t || typeof t !== 'object') return;
      if (!known[t.part]) return;                       // 오타 난 파트는 조용히 건너뜀
      const text = String(t.text == null ? '' : t.text).trim();
      if (!text) return;
      const date = /^\d{4}-\d{2}-\d{2}$/.test(String(t.date || '')) ? String(t.date) : '';
      tasks.push({
        date: date,
        part: t.part,
        agent: typeof t.agent === 'string' ? t.agent : '',
        text: text,
        status: STATUS_LABEL[t.status] ? t.status : 'done',
      });
    });
    tasks.sort((a, b) => b.date.localeCompare(a.date));   // 최신순(같은 날은 파일 순서)
    const updated = typeof raw.updated === 'string' ? raw.updated : '';
    return { updated: updated, tasks: tasks };
  }

  function shortDate(d) {
    const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(d);
    return m ? Number(m[1]) + '.' + m[2] : '';
  }

  function badge(status) {
    const s = document.createElement('span');
    s.className = 'lbadge lb-' + status;
    s.textContent = STATUS_LABEL[status] || STATUS_LABEL.done;
    return s;
  }

  const partLogNodes = {};   // part → 작업실 카드의 기록 칸

  function renderPartLogs() {
    AGENTS.forEach((a) => {
      const box = partLogNodes[a.part];
      if (!box) return;
      box.textContent = '';
      const list = partTasks(a.part);
      if (!list.length) {
        const none = document.createElement('span');
        none.className = 'alog-none';
        none.textContent = '아직 기록 없음';
        box.appendChild(none);
        return;
      }
      list.forEach((t) => {
        const row = document.createElement('span');
        row.className = 'alog';
        const date = document.createElement('i');
        date.className = 'alog-date';
        date.textContent = shortDate(t.date);
        const txt = document.createElement('em');
        txt.className = 'alog-text';
        txt.textContent = t.text;
        row.append(date, txt);
        box.appendChild(row);
      });
    });
  }

  function renderRecent() {
    const list = $('recentList');
    const empty = $('recentEmpty');
    const dateEl = $('recentDate');
    if (!list || !empty) return;
    list.textContent = '';
    dateEl.textContent = LOG.updated ? '기준 ' + shortDate(LOG.updated) : '';
    const rows = LOG.tasks.slice(0, RECENT_MAX);
    empty.hidden = rows.length > 0;
    rows.forEach((t) => {
      const li = document.createElement('li');
      li.className = 'rrow';
      const top = document.createElement('span');
      top.className = 'rtop';
      const part = document.createElement('b');
      part.textContent = t.part;
      const date = document.createElement('i');
      date.textContent = shortDate(t.date);
      top.append(part, date);
      const txt = document.createElement('p');
      txt.className = 'rtext';
      txt.textContent = t.text;
      li.append(top, badge(t.status), txt);
      list.appendChild(li);
    });
  }

  function renderSheetLog(spot) {
    const list = $('sheetLogList');
    const box = $('sheetLog');
    if (!list || !box) return;
    list.textContent = '';

    let rows = [];
    let withPart = false;
    if (spot.kind === 'spare') {
      box.hidden = true;                 // 빈 자리는 기록 칸 없이
      return;
    }
    box.hidden = false;
    if (spot.kind === 'manager') {
      rows = LOG.tasks.slice(0, PART_MAX);   // 총괄은 전체에서 최신
      withPart = true;
    } else {
      rows = partTasks(spot.part);
    }

    if (!rows.length) {
      const li = document.createElement('li');
      li.className = 'slog-none';
      li.textContent = '아직 기록 없음';
      list.appendChild(li);
      return;
    }
    rows.forEach((t) => {
      const li = document.createElement('li');
      const date = document.createElement('i');
      date.className = 'slog-date';
      date.textContent = withPart ? t.part + ' ' + shortDate(t.date) : shortDate(t.date);
      const txt = document.createElement('span');
      txt.className = 'slog-text';
      txt.textContent = t.text;
      li.append(date, txt, badge(t.status));
      list.appendChild(li);
    });
  }

  function renderLogs() {
    renderPartLogs();
    renderRecent();
    if (current >= 0 && SPOTS[current]) renderSheetLog(SPOTS[current]);
  }

  function loadLog() {
    let url = LOG_URL;
    try { url += '?v=' + Date.now(); } catch (e) { /* 그냥 기본 주소로 */ }
    fetch(url, { cache: 'no-store' })
      .then((res) => (res && res.ok ? res.json() : null))
      .then((data) => { LOG = normalizeLog(data); renderLogs(); revealStates(); })
      .catch(() => { LOG = { updated: '', tasks: [] }; renderLogs(); revealStates(); });   // 없거나 깨져도 화면은 그대로
  }

  /* 첫 배치는 다들 책상 앞에 서 있고, 기록을 읽은 다음 프레임에 자리를 잡습니다.
   *  (그때부터 CSS transition 이 걸려 대기 중인 파트가 라운지로 걸어갑니다.) */
  let revealed = false;
  function revealStates() {
    if (revealed) { applyStates(); return; }
    revealed = true;
    scene.classList.add('ready');
    requestAnimationFrame(function () { requestAnimationFrame(applyStates); });
  }

  /* ── 작업실: 파트별 카드 ───────────────────────── */
  const agentList = $('agentList');
  const partCards = [];      // 파트 카드 (상태 배지·정렬용)
  const partRows = [];       // 비서현황 줄
  $('workCount').textContent = AGENTS.length;

  // 맨 위: 총괄 매니저(콩이) — 파트 전체를 지휘하는 자리
  const mgrCard = document.createElement('li');
  mgrCard.className = 'mgr-card';
  mgrCard.innerHTML =
    '<span class="aava aava-mgr" aria-hidden="true">👑</span>' +
    '<span class="amain"><b>' + OFFICE.managerRole + ' ' + OFFICE.manager + '</b>' +
    '<small>' + AGENTS.length + '개 파트 비서를 지휘해요</small></span>' +
    '<span class="ast ast-on">가동 중</span>';
  agentList.appendChild(mgrCard);

  AGENTS.forEach((a, i) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'acard-btn';

    const ava = document.createElement('span');
    ava.className = 'aava';
    ava.setAttribute('aria-hidden', 'true');
    ava.textContent = a.emoji;

    const main = document.createElement('span');
    main.className = 'amain';
    const part = document.createElement('b');
    part.textContent = a.part + ' 파트';
    const sub = document.createElement('small');
    sub.textContent = a.name + ' · ' + a.role;
    main.append(part, sub);

    const st = document.createElement('span');
    st.className = 'ast';
    st.textContent = '대기 중';

    const logs = document.createElement('span');
    logs.className = 'alogs';
    partLogNodes[a.part] = logs;

    btn.append(ava, main, st, logs);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();        // 바깥 탭 닫기와 겹치지 않게
      openSheet(i);
    });
    li.appendChild(btn);
    agentList.appendChild(li);
    partCards[i] = { li: li, st: st };
  });

  /* ── 비서현황 ─────────────────────────────────── */
  const statusRows = $('statusRows');
  const mgr = document.createElement('li');
  mgr.className = 'srow-mgr';
  mgr.innerHTML = '<span class="sdot sdot-mgr" aria-hidden="true">👑</span>' +
    '<b>' + OFFICE.manager + '</b><span class="srole">' + OFFICE.managerRole + '</span>' +
    '<span class="sstate sstate-on">가동 중</span>';
  statusRows.appendChild(mgr);

  AGENTS.forEach((a) => {
    const li = document.createElement('li');
    li.innerHTML = '<span class="sdot" aria-hidden="true"></span>' +
      '<b>' + a.name + '</b><span class="srole">' + a.part + ' 파트 · ' + a.role + '</span>' +
      '<span class="sstate sstate-idle">대기 중</span>';
    statusRows.appendChild(li);
    partRows.push({ li: li, state: li.querySelector('.sstate'), dot: li.querySelector('.sdot') });
  });

  $('statAgents').textContent = AGENTS.length;
  $('statRooms').textContent = AGENTS.length;

  /* ── 상태에 따라 자리 배치 ────────────────────────
   *  가동 중 → 사무실 책상 점 · 대기 중 → 라운지 칩.
   *  data/log.json 을 읽은 뒤(loadLog) 부를 때마다 다시 그립니다. */
  function applyStates() {
    const on = AGENTS.map((a) => isActive(a.part));
    const nOn = on.filter(Boolean).length;
    const nIdle = on.length - nOn;

    /* 1) 지도 — 캐릭터를 제 자리로 옮기고, 그 발밑에 누를 곳을 맞춰 둡니다.
     *    가동 중 → 책상 앞(desk) · 대기 중 → 라운지 자리(LOUNGE_SEATS) 순서대로 */
    let seat = 0;
    AGENTS.forEach((a, i) => {
      const pos = on[i] ? a.desk : LOUNGE_SEATS[seat++ % LOUNGE_SEATS.length];
      placeChar(chars[i], pos);
      chars[i].classList.toggle('at-desk', on[i]);      // 발밑 이름표는 책상에서 일할 때만
      placeAt(spots[i], pos);
      sizeSpot(spots[i], pos.h);
      spots[i].setAttribute('aria-label', a.part + ' 파트 담당 비서 ' + a.name + ' — ' +
        a.role + ' · ' + (on[i] ? '가동 중, 사무실 책상' : '대기 중, 라운지'));
    });
    // 첫 배치는 제자리에 그냥 놓고, 그 뒤부터는 걸어가는 애니메이션
    if (!scene.classList.contains('ready')) scene.classList.add('ready');

    /* 2) 요약 한 줄 */
    if ($('mapOnCount')) $('mapOnCount').textContent = String(nOn);
    if ($('mapIdleCount')) $('mapIdleCount').textContent = String(nIdle);

    /* 3) 작업실 — 배지 + 가동 중 먼저 정렬 */
    AGENTS.forEach((a, i) => {
      const c = partCards[i];
      if (!c) return;
      c.st.textContent = on[i] ? '가동 중' : '대기 중';
      c.st.className = 'ast' + (on[i] ? ' ast-on' : '');
    });
    AGENTS.map((a, i) => i)
      .sort((x, y) => (on[y] ? 1 : 0) - (on[x] ? 1 : 0) || x - y)
      .forEach((i) => { if (partCards[i]) agentList.appendChild(partCards[i].li); });

    /* 4) 비서현황 — 같은 상태로 */
    AGENTS.forEach((a, i) => {
      const r = partRows[i];
      if (!r) return;
      r.state.textContent = on[i] ? '가동 중' : '대기 중';
      r.state.className = 'sstate ' + (on[i] ? 'sstate-on' : 'sstate-idle');
      if (r.dot) r.dot.classList.toggle('sdot-idle', !on[i]);
    });
    AGENTS.map((a, i) => i)
      .sort((x, y) => (on[y] ? 1 : 0) - (on[x] ? 1 : 0) || x - y)
      .forEach((i) => { if (partRows[i]) statusRows.appendChild(partRows[i].li); });
    $('gaugeLabel').textContent = '가동 중 ' + nOn + ' · 대기 중 ' + nIdle;
    if ($('gaugeFill')) $('gaugeFill').style.width = (AGENTS.length ? nOn / AGENTS.length * 100 : 0) + '%';

    /* 5) 머리말 문구 */
    if ($('chipActive')) {
      $('chipActive').textContent = nOn + '개 파트 가동';
      const chip = $('chipActive').parentElement;
      if (chip) chip.classList.toggle('chip-on', nOn > 0);
    }
    $('introTitle').textContent = nOn === 0
      ? OFFICE.owner + ', 지금은 모두 라운지에서 대기 중이에요'
      : (nIdle === 0
        ? OFFICE.owner + ', ' + AGENTS.length + '개 파트 모두 사무실에서 일하고 있어요'
        : OFFICE.owner + ', ' + nOn + '개 파트가 일하고 ' + nIdle + '개는 라운지에 있어요');

    /* 6) 시트가 열려 있으면 그 상태 줄도 맞춤 */
    if (current >= 0 && SPOTS[current]) setSheetState(SPOTS[current]);
  }

  /* ── 메모 (localStorage) ──────────────────────── */
  const MEMO_KEY = 'aiOffice.memos.v1';
  const memoForm = $('memoForm');
  const memoInput = $('memoInput');
  const memoList = $('memoList');
  const memoEmpty = $('memoEmpty');

  function readMemos() {
    try {
      const raw = localStorage.getItem(MEMO_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function writeMemos(list) {
    try { localStorage.setItem(MEMO_KEY, JSON.stringify(list)); } catch (e) { /* 저장 못 해도 화면은 유지 */ }
  }

  function renderMemos() {
    const list = readMemos();
    memoList.innerHTML = '';
    list.forEach((m, i) => {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.className = 'mtext';
      span.textContent = m.text;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'mdel';
      del.setAttribute('aria-label', '메모 삭제');
      del.textContent = '✕';
      del.addEventListener('click', () => {
        const now = readMemos();
        now.splice(i, 1);
        writeMemos(now);
        renderMemos();
      });
      li.append(span, del);
      memoList.appendChild(li);
    });
    memoEmpty.hidden = list.length > 0;
    $('statMemos').textContent = list.length;
  }

  memoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = memoInput.value.trim();
    if (!text) return;
    const list = readMemos();
    list.unshift({ text: text, ts: Date.now() });
    writeMemos(list);
    memoInput.value = '';
    renderMemos();
  });

  renderMemos();

  /* ── 기록 불러오기 (실패해도 조용히 '기록 없음') ─── */
  renderLogs();
  loadLog();
})();

/* ── 홈 화면 설치(PWA) ─────────────────────────────
 *  서비스워커 등록 + '홈 화면에 추가' 버튼.
 *  지원하지 않는 브라우저이거나 등록에 실패해도 화면은 그대로 동작합니다. */
(function () {
  'use strict';

  var row = document.getElementById('installRow');
  var btn = document.getElementById('installBtn');

  /* 오프라인·빠른 실행용 서비스워커 */
  try {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () { /* 실패해도 그냥 웹으로 씀 */ });
      });
    }
  } catch (e) { /* 서비스워커 없는 브라우저 */ }

  /* 이미 홈 화면에서 앱처럼 열렸는지 */
  function runningStandalone() {
    try {
      return window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: minimal-ui)').matches ||
        window.navigator.standalone === true;
    } catch (e) { return false; }
  }

  var deferred = null;

  function hideInstall() { if (row) row.hidden = true; }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();                     // 크롬 기본 배너 대신 작은 버튼만 띄웁니다
    deferred = e;
    if (row && !runningStandalone()) row.hidden = false;
  });

  if (btn) {
    btn.addEventListener('click', function () {
      var p = deferred;
      deferred = null;
      hideInstall();
      if (!p) return;
      try {
        p.prompt();
        if (p.userChoice && typeof p.userChoice.then === 'function') p.userChoice.then(function () {}, function () {});
      } catch (e) { /* 무시 */ }
    });
  }

  window.addEventListener('appinstalled', function () {
    deferred = null;
    hideInstall();
  });

  if (runningStandalone()) hideInstall();
})();
