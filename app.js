/* AI 오피스 — 화면 동작
 *
 * ╔═══════════════════════════════════════════════════════════════════╗
 * ║  여기만 고치면 이름·파트·역할이 바뀝니다.                            ║
 * ║                                                                  ║
 * ║  AGENTS : 파트별 비서. 배열 순서 = 초록 점 번호(사진 왼쪽 위부터)     ║
 * ║    part  파트명 ("일정", "메일" …)                                  ║
 * ║    name  비서 이름            role  맡은 일                          ║
 * ║    greet 한 줄 인사말         emoji 캐릭터 이모지                    ║
 * ║    x, y  초록 점 위치 (사진 가로·세로 대비 %)                        ║
 * ║                                                                  ║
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

/* 파트별 비서 — 배열 순서 = 사진 왼쪽 위부터의 초록 점 순서 */
const AGENTS = [
  { part: '일정', name: '토끼', emoji: '🐰', role: '일정 담당', greet: '오늘 일정 정리해 뒀어요.', x: 18.48, y: 21.94 },
  { part: '자료', name: '고양이', emoji: '🐱', role: '자료 조사', greet: '찾아본 거 정리해 둘까요?', x: 34.26, y: 36.46 },
  { part: '회의', name: '곰', emoji: '🐻', role: '회의 기록', greet: '회의 내용 요약해 뒀어요.', x: 65.36, y: 42.83 },
  { part: '메일', name: '판다', emoji: '🐼', role: '메일 정리', greet: '안 읽은 메일 세어 봤어요.', x: 19.82, y: 56.53 },
  { part: '배송', name: '병아리', emoji: '🐣', role: '쇼핑·배송', greet: '배송 어디쯤인지 볼까요?', x: 60.11, y: 55.38 },
  { part: '돈', name: '햄스터', emoji: '🐹', role: '돈 관리', greet: '이번 달 쓴 돈 정리했어요.', x: 47.28, y: 71.89 },
  { part: '아이디어', name: '여우', emoji: '🦊', role: '아이디어', greet: '오늘 영상 소재 몇 개 뽑았어요.', x: 70.84, y: 80.76 },
];

const ROOMS = [
  { emoji: '🌿', name: '대회의실', x: 14, y: 45 },
  { emoji: '👑', name: '지휘실', x: 74, y: 18, manager: true },   // 총괄 매니저 자리
  { emoji: '📚', name: '자료실', x: 50, y: 11 },
  { emoji: '🚪', name: '현관', x: 15, y: 74 },
  { emoji: '🛋️', name: '라운지', x: 80, y: 68 },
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

  /* ── 초록 점(파트 비서) 버튼 ────────────────────── */
  const spots = AGENTS.map((a, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hotspot';
    b.style.setProperty('--x', a.x + '%');
    b.style.setProperty('--y', a.y + '%');
    b.setAttribute('aria-label', a.part + ' 파트 담당 비서 ' + a.name + ' — ' + a.role);
    b.dataset.index = String(i);

    const ring = document.createElement('span');
    ring.className = 'ring';
    b.appendChild(ring);

    b.addEventListener('click', (e) => {
      e.stopPropagation();       // 바깥 탭 닫기와 겹치지 않게
      openSheet(i);
    });
    scene.appendChild(b);
    return b;
  });

  /* ── 시트 ─────────────────────────────────────── */
  function openSheet(i) {
    const a = AGENTS[i];
    if (!a) return;

    elEmoji.textContent = a.emoji;
    elName.textContent = a.name;
    elRole.textContent = a.part + ' 파트 · 담당 비서 ' + a.name;
    elGreet.textContent = a.greet;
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

  /* ── 작업실: 파트별 카드 ───────────────────────── */
  const agentList = $('agentList');
  $('workCount').textContent = AGENTS.length;

  // 맨 위: 총괄 매니저(콩이) — 7개 파트를 거느리는 자리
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
    btn.innerHTML =
      '<span class="aava" aria-hidden="true">' + a.emoji + '</span>' +
      '<span class="amain"><b>' + a.part + ' 파트</b>' +
      '<small>' + a.name + ' · ' + a.role + '</small></span>' +
      '<span class="ast">대기 중</span>';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();        // 바깥 탭 닫기와 겹치지 않게
      openSheet(i);
    });
    li.appendChild(btn);
    agentList.appendChild(li);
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
  });

  $('statAgents').textContent = AGENTS.length;
  $('statRooms').textContent = AGENTS.length;
  $('gaugeLabel').textContent = AGENTS.length + '개 파트 모두 대기 중';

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
})();
