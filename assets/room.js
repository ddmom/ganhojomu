'use strict';
/* 도구 병원: 지도, 도구 방(보기 → 같이 → 혼자 → 복습), 실력 알아보기, 오답노트 */
const J = (() => {
  const top_ = window.top, GAP = [1, 2, 4, 7, 16], MARK = ['①', '②', '③', '④', '⑤'];
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const plus = k => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + k); return d; }, today = () => ymd(plus(0));
  const kor = d => `${d.getMonth() + 1}월 ${d.getDate()}일`;
  const j = () => { if (!st.j || !st.j.d) st.j = { d: {}, pace: 1 }; return st.j; };
  const rec = id => j().d[id], isDone = id => !!rec(id), isDue = id => isDone(id) && rec(id).r < GAP.length && rec(id).nx <= today(), isMaster = id => isDone(id) && rec(id).r >= GAP.length;
  const route = () => { const w = j().first; return w === undefined ? TOOLS : [...TOOLS.filter(t => t.f === w), ...TOOLS.filter(t => t.f !== w)]; };
  const next = () => route().find(t => !isDone(t.id));
  const no = t => `${t.f + 1}0${TOOLS.filter(x => x.f === t.f).indexOf(t) + 1}호`;
  const has = (w, a, b) => { const c = w.trim().replace(/\)$/, '').charCodeAt(w.trim().replace(/\)$/, '').length - 1) - 0xAC00; return c >= 0 && c < 11172 ? (c % 28 ? a : b) : b; };
  const josa = (w, a, b) => w + has(w, a, b);

  /* ---------- 지도 ---------- */
  function home() {
    const nx = next(), due = TOOLS.filter(t => isDue(t.id)), done = TOOLS.filter(t => isDone(t.id)).length, left = TOOLS.length - done, pace = j().pace || 1;
    const tdy = TOOLS.filter(t => rec(t.id)?.t === today()).length, off = tdy >= pace ? 1 : 0;
    const when = {}; route().filter(t => !isDone(t.id)).forEach((t, i) => { when[t.id] = off ? 1 + Math.floor(i / pace) : Math.floor((i + tdy) / pace); });
    const end = left ? Math.max(...Object.values(when)) : 0;
    const sum = r => GAP.slice(r).reduce((a, b) => a + b, 0);
    const conq = Math.max(left ? end + 30 : 0, ...TOOLS.filter(t => isDone(t.id) && !isMaster(t.id)).map(t => { const r = rec(t.id), w = Math.max(0, Math.round((new Date(r.nx + 'T12:00') - plus(0)) / 864e5)); return w + sum(r.r + 1); }), 0);
    const all = TOOLS.every(t => isMaster(t.id));
    const floor = f => { const ts = TOOLS.filter(t => t.f === f), nd = ts.filter(t => !isDone(t.id)), lit = ts.length - nd.length; return `<section class="fl f${f}"><header><b>${f + 1}층 ${FLOORS[f][0]}</b><span>${nd.length ? `${kor(plus(Math.max(...nd.map(t => when[t.id]))))} 도착` : '불이 다 켜졌어요'}</span></header><div class="ws">${ts.map(t => { const d = isDone(t.id), u = isDue(t.id), m = isMaster(t.id), me = t === nx; return `<a href="#/tool/${t.id}" class="win${d ? ' on' : ''}${u ? ' due' : ''}${m ? ' gold' : ''}${me ? ' me' : ''}" aria-label="${no(t)} ${t.n}, ${u ? '복습할 때' : m ? '정복' : d ? '마침' : me ? '지금 여기' : '아직'}"><i>${fig(t, -1).replace('role="img"', 'aria-hidden="true"')}</i><b>${t.n.replace(/ \(.*\)/, '')}</b><small>${me ? '지금 여기' : u ? '복습 호출' : m ? '정복' : d ? '마침' : kor(plus(when[t.id]))}</small></a>`; }).join('')}</div></section>`; };
    main.innerHTML = `<div class="tools"><div class="hero2"><div><h1>간호 도구 사용설명</h1><p>${done ? `${TOOLS.length}개 도구 중 ${done}개를 익혔어요.` : '방 하나에 도구 하나. 익힐 때마다 창문에 불이 켜져요.'}</p></div>
      <div class="row">${nx ? `<a class="btn pri in" href="#/tool/${nx.id}">${nx.n.replace(/ \(.*\)/, '')} 배우기</a>` : ''}${due.length ? `<a class="btn bell" href="#/tool/${due[0].id}">복습 ${due.length}개</a>` : ''}<a class="btn" href="#/level">${j().lv ? '실력 다시 보기' : '내 실력 알아보기'}</a></div></div>
      <a class="gate" href="#/escape"><svg viewBox="0 0 48 60" aria-hidden="true"><path d="M4 58V4h40v54z" fill="#7c4f2c" stroke="#ffd23f" stroke-width="3"/><rect x="28" y="26" width="10" height="16" rx="2" fill="#1b2430"/><circle cx="33" cy="31" r="2" fill="#ff5a5a"/></svg><div><b>방탈출: 야간 근무</b><span>환자를 보고 병동과 도구를 찾아 문을 여는 게임${st.g?.best && Object.keys(st.g.best).length ? `. ${Object.keys(st.g.best).length}번 방까지 나왔어요` : ''}</span></div></a>
      <div class="bld"><div class="roof"><div><b>${all ? '모두 정복했어요' : '옥상: 정복하는 날'}</b><span>${all ? '이제 가끔 들러 확인만 하세요.' : left ? `다 배우는 날 ${kor(plus(end))}, 복습까지 ${kor(plus(conq))}` : `복습까지 ${kor(plus(conq))}`}</span></div><label>하루에<select id="pace">${[1, 2, 3].map(n => `<option value="${n}"${n === pace ? ' selected' : ''}>도구 ${n}개</option>`).join('')}</select></label></div>
      ${[5, 4, 3, 2, 1, 0].map(floor).join('')}<div class="base">1층부터 위로 올라가요</div></div>
      <ul class="key"><li><i class="k1"></i>아직</li><li><i class="k2"></i>마침</li><li><i class="k3"></i>복습 호출</li><li><i class="k4"></i>다섯 번 복습해 정복</li></ul>
      <div class="also"><a href="#/table"><b>수업 노트 21교시</b><span>날짜와 교시로 찾아 읽기</span></a><a href="#/comic"><b>만화 100화</b><span>병원말을 만화로</span></a><a href="#/quiz/tools20"><b>도구 문제 20개</b><span>무작위로 빠르게</span></a></div>
      <div class="foot">사용설명은 공개된 지침과 수업 노트를 바탕으로 쉽게 정리한 학습 자료입니다. 실제 환자에게는 병원 지침, 기계 설명서, 간호사의 지시를 따르세요. 기록은 이 브라우저에만 저장됩니다.</div></div>`;
    $('#pace').onchange = e => { j().pace = +e.target.value; save(); home(); };
  }

  /* ---------- 도구 방 ---------- */
  let S = null;
  const qsOf = t => TQUIZ.filter(q => q.tool === t.id);
  const top = (t, on, extra = '') => `<div class="rtop"><a href="#/tools">지도</a><b>${no(t)} ${t.n}</b><span>${extra}</span></div><ol class="ph">${(S.rev ? ['복습'] : ['보기', '같이', '혼자']).map((n, i) => `<li${i === on ? ' aria-current="step"' : i < on ? ' class="ok"' : ''}>${n}</li>`).join('')}</ol>`;
  const paint = (h, f) => { main.innerHTML = `<div class="room f${S.t.f} 도구">${h}</div>`; if (f !== false) { scrollTo(0, 0); } };
  function room(id, mode) {
    const t = TBY[id]; if (!t) return home();
    if (isDone(id) && !mode) return card(t);
    S = { t, seen: new Set(), step: 0, got: {} };
    if (mode === 'review') return review(t);
    look();
  }
  function card(t) {
    S = { t, seen: new Set() }; const r = rec(t.id), due = isDue(t.id);
    paint(`<div class="rtop"><a href="#/tools">지도</a><b>${no(t)} ${t.n}</b><span></span></div><h1>${t.n}</h1>${fig(t)}<p class="lead">${isMaster(t.id) ? '다섯 번 복습을 마쳐 정복했어요.' : due ? '호출벨이 울렸어요. 잊기 전에 한 번 더 해요.' : `다음 복습은 ${kor(new Date(r.nx + 'T12:00'))}이에요.`}</p>
      <div class="stack"><a class="btn ${due ? 'pri in' : ''}" href="#/tool/${t.id}/review">${due ? '복습하기' : '미리 복습하기'}</a><a class="btn" href="#/tool/${t.id}/again">사용설명 다시 보기</a></div>${sheet(t)}`); pins(t);
  }
  const sheet = t => `<section class="sheet"><h2>한 장 사용설명</h2>${t.note ? `<p class="note2">${t.note}</p>` : ''}<h3>준비물</h3><p>${t.p.join(', ')}</p><h3>순서</h3><ol>${t.s.map(s => `<li><b>${s[0]}</b> ${s[1]}</li>`).join('')}</ol><h3>꼭 지킬 것</h3><ul>${t.w.map(w => `<li><b>${w[0]}.</b> ${w[2]}</li>`).join('')}</ul><p class="src">근거: ${t.src}</p></section>`;
  const partBox = (t, i) => i === null ? `<p class="mute">번호를 누르면 이름과 하는 일이 나와요.</p>` : `<b>${MARK[i]} ${t.parts[i][2]}</b><p>${t.parts[i][3]}</p>`;
  function pins(t, cb) {
    const svg = $('.fig'); if (!svg) return; if (!$('.pbox')) svg.insertAdjacentHTML('afterend', `<div class="pbox" aria-live="polite">${partBox(t, null)}</div><div class="pl">${t.parts.map((p, i) => `<button data-p="${i}">${i + 1}</button>`).join('')}</div>`);
    const show = i => { $('.pbox').innerHTML = partBox(t, i); document.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('sel', +x.dataset.p === i)); if (S.seen) S.seen.add(i); document.querySelectorAll('.pl button').forEach((b, k) => b.classList.toggle('ok', S.seen?.has(k))); cb?.(); };
    main.querySelectorAll('[data-p]').forEach(x => x.onclick = () => show(+x.dataset.p));
  }
  /* 보기: 그림 → 준비물 → 순서 → 지킬 것 */
  const TABS = ['그림', '준비물', '순서', '지킬 것'];
  function look(k = 0, step = 0) {
    const t = S.t, nav = (b, n, bn = '이전', nn = '다음') => `<div class="nav2">${b ? `<button class="btn" id="bk">${bn}</button>` : ''}<button class="btn pri in" id="fw">${nn}</button></div>`;
    const tabs = `<div class="tabs">${TABS.map((n, i) => `<button data-t="${i}" aria-pressed="${i === k}">${n}</button>`).join('')}</div>`;
    let body = '';
    if (k === 0) body = `<h1>${t.n}</h1><p class="lead">${t.u}.</p>${t.note ? `<p class="note2">${t.note}</p>` : ''}${fig(t)}${nav(0, 1, '', '준비물 보기')}`;
    if (k === 1) body = `<h1>먼저 챙겨요</h1><ul class="kit">${t.p.map(p => `<li>${p}</li>`).join('')}</ul><p class="mute">시작한 뒤에 가지러 가지 않도록 손 닿는 곳에 모두 모아요.</p>${nav(1, 1, '그림', '순서 보기')}`;
    if (k === 2) body = `<div class="one"><span>${step + 1} / ${t.s.length}</span><h1>${t.s[step][0]}</h1><p>${t.s[step][1]}</p></div><ol class="dots">${t.s.map((_, i) => `<li${i === step ? ' aria-current="step"' : i < step ? ' class="ok"' : ''}></li>`).join('')}</ol>${fig(t, -1)}${nav(1, 1, '이전', step < t.s.length - 1 ? '다음 순서' : '지킬 것 보기')}`;
    if (k === 3) body = `<h1>꼭 지켜요</h1><ul class="must">${t.w.map(w => `<li><b>${w[0]}</b><p>${w[2]}</p></li>`).join('')}</ul><p class="src">근거: ${t.src}</p>${nav(1, 1, '순서', '같이 해 보기')}`;
    paint(top(t, 0) + tabs + body); if (k === 0) pins(t);
    main.querySelectorAll('[data-t]').forEach(b => b.onclick = () => look(+b.dataset.t));
    $('#fw').onclick = () => k === 2 && step < t.s.length - 1 ? look(2, step + 1) : k < 3 ? look(k + 1) : pack();
    if ($('#bk')) $('#bk').onclick = () => k === 2 && step ? look(2, step - 1) : look(k - 1);
  }
  /* 같이 1: 준비물 담기 */
  function pack() {
    const t = S.t, items = shuffle([...t.p, ...t.x]), got = new Set(), bad = new Set();
    const draw = msg => {
      const ok = got.size === t.p.length;
      paint(`${top(t, 1, '1 / 3')}<h1>준비물을 담아 보세요</h1><p class="lead">${t.p.length}가지를 골라요.</p><div class="tray">${items.map((x, i) => `<button data-i="${i}" class="${got.has(x) ? 'in2' : bad.has(x) ? 'no' : ''}"${got.has(x) || bad.has(x) ? ' disabled' : ''}>${x}</button>`).join('')}</div><p class="msg" aria-live="polite">${ok ? '다 챙겼어요. 이제 시작할 수 있어요.' : msg || `${got.size} / ${t.p.length}`}</p>${ok ? '<div class="nav2"><button class="btn pri in" id="fw">다음</button></div>' : ''}`, msg === undefined);
      main.querySelectorAll('.tray button').forEach(b => b.onclick = () => { const x = items[b.dataset.i]; if (t.p.includes(x)) { got.add(x); draw(''); } else { bad.add(x); draw(`${josa(x, '은', '는')} 여기에 쓰지 않아요.`); } });
      if (ok) $('#fw').onclick = () => t.dial ? dial() : order(false);
    }; draw();
  }
  /* 같이 2: 눈금 맞추기, 썩션은 시간 지키기까지 */
  function dial() {
    const t = S.t, d = t.dial, r = v => -120 + 240 * (v - d.min) / (d.max - d.min); let v = d.min;
    const stepv = d.max <= 15 ? 1 : d.max <= 100 ? 1 : 5;
    const arc = (a, b) => { const P = g => { const q = (g - 90) * Math.PI / 180; return [160 + 92 * Math.cos(q), 112 + 92 * Math.sin(q)]; }, [x, y] = P(a), [X, Y] = P(b); return `M${x} ${y}A92 92 0 ${b - a > 180 ? 1 : 0} 1 ${X} ${Y}`; };
    const ticks = Array.from({ length: 7 }, (_, i) => { const val = Math.round(d.min + i * (d.max - d.min) / 6), q = (r(d.min + i * (d.max - d.min) / 6) - 90) * Math.PI / 180; return `<text x="${160 + 70 * Math.cos(q)}" y="${117 + 70 * Math.sin(q)}" text-anchor="middle" font-size="13">${val}</text>`; }).join('');
    paint(`${top(t, 1, '2 / 3')}<h1>${d.q}</h1><svg class="dial" viewBox="0 0 320 200" aria-hidden="true"><path d="${arc(-120, 120)}" class="a1"/><path class="a2" id="zone"/>${ticks}<g id="nd"><path d="M154 112L160 34L166 112Z"/><circle cx="160" cy="112" r="10"/></g></svg>
      <p class="val"><b id="vv">${v}</b> ${d.u}</p><div class="sl"><button id="mi" aria-label="내리기">−</button><input id="rg" type="range" min="${d.min}" max="${d.max}" step="${stepv}" value="${v}" aria-label="눈금"><button id="pl" aria-label="올리기">+</button></div><p class="msg" id="ms" aria-live="polite"></p><div class="nav2"><button class="btn pri in" id="fw">맞췄어요</button></div>`);
    const set = x => { v = Math.max(d.min, Math.min(d.max, +x)); $('#rg').value = v; $('#vv').textContent = v; $('#nd').setAttribute('transform', `rotate(${r(v)} 160 112)`); }; set(v);
    $('#rg').oninput = e => set(e.target.value); $('#mi').onclick = () => set(v - stepv); $('#pl').onclick = () => set(v + stepv);
    $('#fw').onclick = () => { if (v < d.lo || v > d.hi) { $('#ms').textContent = v < d.lo ? '더 올려야 해요.' : '너무 높아요. 내려 주세요.'; return; }
      $('#zone').setAttribute('d', arc(d.lo === d.hi ? r(d.lo) - 3 : r(d.lo), d.lo === d.hi ? r(d.hi) + 3 : r(d.hi))); $('#ms').textContent = d.ok; $('#ms').classList.add('good'); ['rg', 'mi', 'pl'].forEach(x => $('#' + x).disabled = true); $('#fw').textContent = '다음'; $('#fw').onclick = () => t.hold ? hold() : order(false); };
  }
  function hold() {
    const t = S.t; let a = 0, id = 0;
    paint(`${top(t, 1, '2 / 3')}<h1>한 번에 얼마나 빨아들일까요?</h1><p class="lead">단추를 누르고 있는 동안 흡인해요. 10초를 넘기고 15초 전에 손을 떼세요.</p><div class="tm"><i id="tb"></i></div><p class="val"><b id="ts">0</b> 초</p><button class="holdb" id="hb">누르고 있기</button><p class="msg" id="ms" aria-live="polite"></p><div class="nav2"><button class="btn" id="sk">건너뛰기</button></div>`);
    const hb = $('#hb'), stop = () => { if (!a) return; clearInterval(id); const s = (performance.now() - a) / 1000; a = 0; hb.classList.remove('dn'); $('#ms').textContent = s < 10 ? `${s.toFixed(1)}초예요. 연습이니 10초까지 감을 익혀 봐요.` : s <= 15 ? `${s.toFixed(1)}초, 딱 좋아요. 이제 30초~1분 쉬게 하고 살펴요.` : `${s.toFixed(1)}초는 너무 길어요. 산소가 모자라요. 다시 해 봐요.`; if (s >= 10 && s <= 15) { $('#ms').classList.add('good'); $('#sk').textContent = '다음'; $('#sk').className = 'btn pri in'; } };
    const go2 = e => { e.preventDefault(); if (a) return; a = performance.now(); $('#ms').textContent = ''; hb.classList.add('dn'); id = setInterval(() => { if (!document.body.contains(hb)) return clearInterval(id); const s = (performance.now() - a) / 1000; $('#ts').textContent = Math.floor(s); $('#tb').style.width = Math.min(100, s / 15 * 100) + '%'; $('#tb').className = s > 15 ? 'ov' : s >= 10 ? 'gd' : ''; if (s > 18) stop(); }, 100); };
    hb.onpointerdown = e => { try { hb.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ } go2(e); }; hb.onpointerup = hb.onpointercancel = stop; hb.oncontextmenu = e => e.preventDefault();
    hb.onkeydown = e => { if (/^( |Enter)$/.test(e.key) && !e.repeat) go2(e); }; hb.onkeyup = e => { if (/^( |Enter)$/.test(e.key)) stop(); };
    $('#sk').onclick = () => order(false);
  }
  /* 순서 맞추기. 같이에서는 첫 순서를 알려 줍니다. */
  function order(alone) {
    const t = S.t, N = t.s.length, put = alone ? [] : [0]; let miss = 0, no2 = -1; const mixd = shuffle(t.s.map((_, i) => i));
    const draw = first => {
      const ok = put.length === N;
      paint(`${top(t, S.rev ? 0 : alone ? 2 : 1, alone ? '' : '3 / 3')}<h1>쓰는 순서대로 누르세요</h1><ol class="ord">${put.map(i => `<li><b>${t.s[i][0]}</b><span>${t.s[i][1]}</span></li>`).join('')}</ol>${ok ? '' : `<div class="tray col">${mixd.filter(i => !put.includes(i)).map(i => `<button data-i="${i}" class="${i === no2 ? 'no' : ''}">${t.s[i][0]}</button>`).join('')}</div>`}<p class="msg${ok ? ' good' : ''}" aria-live="polite">${ok ? (miss ? `${miss}번 헷갈렸지만 끝까지 맞췄어요.` : '한 번도 틀리지 않았어요.') : no2 >= 0 ? `그건 조금 뒤예요. ‘${t.s[put.length ? put.at(-1) : 0][0]}’${put.length ? ' 다음을' : '처럼 처음 할 일을'} 떠올려 보세요.` : ''}</p>${ok ? `<div class="nav2"><button class="btn pri in" id="fw">${S.rev ? '복습 마치기' : alone ? '마치기' : '혼자 해 보기'}</button></div>` : ''}`, first);
      main.querySelectorAll('.tray button').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (i === put.length) { put.push(i); no2 = -1; } else { no2 = i; miss++; } draw(false); });
      if (ok) $('#fw').onclick = () => alone ? finish() : solo();
    }; draw();
  }
  /* 혼자: 6문제. 틀린 문제는 맞힐 때까지 다시 나옵니다. */
  function solo() { const q = qsOf(S.t); S.q = shuffle(q).slice(0, 6); S.all = 6; S.ok = 0; S.first = 0; S.tried = new Set(); quiz(); }
  function review(t) { S.rev = true; const q = qsOf(t); S.q = [...shuffle(q.filter(x => st.wrong.includes(x.n))), ...shuffle(q.filter(x => !st.wrong.includes(x.n)))].slice(0, 5); S.all = 5; S.ok = 0; S.first = 0; S.tried = new Set(); quiz(); }
  function quiz(c) {
    const q = S.q[0], t = S.t;
    paint(`${top(t, S.rev ? 0 : 2, `${S.ok} / ${S.all}`)}<div class="prog"><i style="width:${100 * S.ok / S.all}%"></i></div><h1 class="q" tabindex="-1">${esc(q.q)}</h1>${pic(q)}<div class="opts${q.o.length === 2 ? ' ox2' : ''}">${q.o.map((o, k) => { const v = k + 1, cl = c ? (v === q.a ? 'r' : v === c ? 'w' : '') : ''; return `<button data-c="${v}" class="${cl}"${c ? ' disabled' : ''}>${q.o.length === 2 ? '' : `<i>${v}</i>`}<span>${esc(o)}</span></button>`; }).join('')}</div><div aria-live="polite">${c ? `<div class="exp"><b class="${c === q.a ? 'o' : 'x'}">${c === q.a ? '맞았어요' : '틀렸어요. 조금 뒤에 다시 나와요.'}</b>${esc(q.e)}</div>` : ''}</div>${c ? '<div class="nav2"><button class="btn pri in" id="fw">다음</button></div>' : ''}`, !c);
    main.querySelectorAll('.opts button').forEach(b => b.onclick = () => { const v = +b.dataset.c, ok = v === q.a; if (!S.tried.has(q.n)) { S.tried.add(q.n); if (ok) S.first++; } record(q, v); if (ok) S.ok++; quiz(v); });
    if (c) { $('#fw').focus({ preventScroll: true }); $('#fw').onclick = () => { const x = S.q.shift(); if (c !== x.a) S.q.splice(Math.min(2, S.q.length), 0, x); S.q.length ? quiz() : order(true); }; }
  }
  function finish() {
    const t = S.t, d = j().d, r = d[t.id], was = S.rev, good = S.first / S.all >= .6;
    if (!r) d[t.id] = { t: today(), r: 0, nx: ymd(plus(GAP[0])) };
    else if (was && isDue(t.id)) { if (good) r.r++; r.nx = ymd(plus(r.r < GAP.length ? (good ? GAP[r.r] : 1) : 0)); }
    save(); const z = d[t.id], nx = next(), due = TOOLS.filter(x => isDue(x.id));
    const c = COMICS[(TOOLS.indexOf(t) * 4 + 3) % COMICS.length];
    paint(`<div class="fin"><div class="big"><i>${fig(t, -1)}</i></div><h1>${was ? (isMaster(t.id) ? `${josa(t.n, '을', '를')} 정복했어요` : '복습을 마쳤어요') : `${no(t)}에 불이 켜졌어요`}</h1><p class="lead">처음에 맞힌 문제 ${S.first} / ${S.all}. ${isMaster(t.id) ? '이제 몸에 익었어요.' : `다음 복습은 ${kor(new Date(z.nx + 'T12:00'))}이에요.`}</p>
      <div class="stack">${due.length ? `<a class="btn bell" href="#/tool/${due[0].id}">복습 호출 ${due.length}개</a>` : ''}${nx ? `<a class="btn pri in" href="#/tool/${nx.id}">다음 도구: ${nx.n}</a>` : ''}<a class="btn" href="#/tools">지도 보기</a></div>
      <a class="rest" href="#/comic/${c.n}"><img src="assets/comic/t${pad(c.n)}.webp" width="400" height="267" alt=""><span><small>쉬어 가는 만화</small><b>${c.n}화. ${esc(c.t)}</b></span></a></div>`);
  }

  /* ---------- 실력 알아보기 ---------- */
  function level() {
    const L = { i: 0, q: FLOORS.flatMap((_, f) => { const ts = shuffle(TOOLS.filter(t => t.f === f)); return [0, 1, 2].map(k => { const t = ts[k % ts.length]; return shuffle(qsOf(t).filter(q => q.o.length > 2))[k]; }); }), ok: FLOORS.map(() => 0) };
    const draw = () => {
      const q = L.q[L.i], t = TBY[q.tool];
      main.innerHTML = `<div class="room f${t.f} 도구"><div class="rtop"><a href="#/tools">지도</a><b>내 실력 알아보기</b><span>${L.i + 1} / ${L.q.length}</span></div><div class="prog"><i style="width:${100 * L.i / L.q.length}%"></i></div><h1 class="q">${esc(q.q)}</h1>${pic(q)}<div class="opts">${q.o.map((o, k) => `<button data-c="${k + 1}"><i>${k + 1}</i><span>${esc(o)}</span></button>`).join('')}<button data-c="0" class="dk"><span>모르겠어요</span></button></div></div>`; scrollTo(0, 0);
      main.querySelectorAll('.opts button').forEach(b => b.onclick = () => { const v = +b.dataset.c; if (v) record(q, v); if (v === q.a) L.ok[t.f]++; ++L.i < L.q.length ? draw() : res(); });
    };
    const res = () => { j().lv = { t: today(), ok: L.ok }; save(); show(); };
    draw();
    function show() {
      const ok = L.ok, sum = ok.reduce((a, b) => a + b), min = Math.min(...ok), weak = ok.indexOf(min), name = ['처음 만났어요', '조금 알아요', '거의 알아요', '잘 알아요'];
      main.innerHTML = `<div class="room 도구"><div class="rtop"><a href="#/tools">지도</a><b>내 실력</b><span></span></div><p class="score">${sum}<span class="mute" style="font-size:.4em"> / ${L.q.length}</span></p><p class="lead">${sum >= 15 ? '실습에서 바로 도울 만큼 알고 있어요.' : sum >= 9 ? '기본은 잡혔어요. 약한 층만 채우면 돼요.' : '괜찮아요. 1층부터 차근차근 올라가요.'}</p><div class="lv">${FLOORS.map((f, i) => `<div class="f${i}"><b>${f[0]}</b><span>${name[ok[i]]}</span><i><u style="width:${100 * ok[i] / 3}%"></u></i></div>`).join('')}</div><div class="stack">${min < 3 ? `<button class="btn pri in" id="wk">약한 ${FLOORS[weak][0]}부터 배우기</button>` : ''}<button class="btn" id="fr">1층부터 차례로</button></div><p class="mute small">층마다 3문제로 본 어림값이에요.</p></div>`; scrollTo(0, 0);
      if ($('#wk')) $('#wk').onclick = () => { j().first = weak; save(); location.hash = '#/tools'; };
      $('#fr').onclick = () => { delete j().first; save(); location.hash = '#/tools'; };
    }
  }

  /* ---------- 기록과 오답노트 ---------- */
  const pic = q => q.fig === undefined ? '' : fig(TBY[q.tool], q.fig);
  function record(q, c) {
    if (q.n < 5000) st.ans[q.n] = c; st.wrong = st.wrong.filter(x => x !== q.n); if (c !== q.a) st.wrong.push(q.n);
    (st.log ||= []).push([q.n, c, Date.now()]); if (st.log.length > 3000) st.log = st.log.slice(-2500); save();
  }
  const WHY = ['몰랐어요', '헷갈렸어요', '잘못 읽었어요', '찍었어요'];
  let tab = 'wrong', cls = '';
  function book() {
    const log = st.log || [], by = {}; log.forEach(([n, c, t]) => (by[n] ||= []).push([c, t])); Object.keys(st.ans).forEach(n => by[n] ||= [[st.ans[n], 0]]);
    const lists = { wrong: ALLQ.filter(q => st.wrong.includes(q.n)), fixed: ALLQ.filter(q => !st.wrong.includes(q.n) && by[q.n]?.some(x => x[0] !== q.a)), all: ALLQ.filter(q => by[q.n]) };
    const last = q => by[q.n]?.at(-1)[1] || 0, src2 = lists[tab], kinds = ['도구', ...EXSUB.map(x => x[0]), ...SUBJ, '만화'].filter(k => src2.some(q => src(q).cls === k)); if (!kinds.includes(cls)) cls = '';
    const l = src2.filter(q => !cls || src(q).cls === cls).sort((a, b) => last(b) - last(a)), show = l.slice(0, 80), memo = st.memo ||= {};
    main.innerHTML = `<div class="qz book"><h1>오답노트</h1><div class="tabs">${[['wrong', '틀린 문제'], ['fixed', '고친 문제'], ['all', '푼 문제 모두']].map(([k, n]) => `<button data-t="${k}" aria-pressed="${k === tab}">${n} ${lists[k].length}</button>`).join('')}</div>${kinds.length > 1 ? `<div class="chips">${['', ...kinds].map(k => `<button data-k="${k}" aria-pressed="${k === cls}">${k || '전체'}</button>`).join('')}</div>` : ''}
      ${l.length ? `<div class="row act">${tab === 'wrong' ? '<a class="btn pri" href="#/quiz/wrong">틀린 문제 다시 풀기</a>' : ''}${self === top_ ? '<button class="btn" id="pr">인쇄하기</button>' : ''}</div>${show.map(q => { const h = by[q.n] || [], ok = h.filter(x => x[0] === q.a).length, bad = h.filter(x => x[0] !== q.a).at(-1), m = memo[q.n] || {}; return `<div class="it" data-n="${q.n}">${pic(q)}${wrongItem(q, bad ? bad[0] : st.ans[q.n])}<p class="mute small">${h.length > 1 ? `${h.length}번 풀어 ${ok}번 맞음. ` : ''}${last(q) ? `마지막으로 푼 날 ${kor(new Date(last(q)))}` : ''}</p>${bad || tab === 'wrong' ? `<div class="chips why">${WHY.map(w => `<button data-w="${w}" aria-pressed="${m.w === w}">${w}</button>`).join('')}</div><textarea rows="1" placeholder="내 말로 한 줄 적기" aria-label="메모">${esc(m.m || '').replace(/&#10;/g, '\n')}</textarea>` : ''}<a class="again" href="#/q/${q.n}">이 문제 다시 풀기</a></div>`; }).join('')}${l.length > 80 ? `<p class="mute">최근 80문제만 보여 드려요.</p>` : ''}`
      : `<div class="empty"><h2>${tab === 'wrong' ? '틀린 문제가 없어요' : tab === 'fixed' ? '아직 고친 문제가 없어요' : '아직 푼 문제가 없어요'}</h2><p>${tab === 'fixed' ? '틀린 문제를 다시 풀어 맞히면 이곳으로 옮겨져요.' : '문제를 풀면 자동으로 저장돼요.'}</p><a class="btn pri" href="#/tools">도구 배우러 가기</a></div>`}</div>`;
    main.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; book(); });
    main.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { cls = b.dataset.k; book(); });
    if ($('#pr')) $('#pr').onclick = () => print();
    main.querySelectorAll('.it').forEach(el => { const n = el.dataset.n; el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const m = memo[n] ||= {}; m.w = m.w === b.dataset.w ? '' : b.dataset.w; save(); el.querySelectorAll('[data-w]').forEach(x => x.setAttribute('aria-pressed', x.dataset.w === m.w)); }); const ta = el.querySelector('textarea'); if (ta) ta.oninput = () => { (memo[n] ||= {}).m = ta.value.slice(0, 300); save(); }; });
  }
  return { home, room, level, book, record, pic };
})();
