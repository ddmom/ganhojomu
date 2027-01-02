'use strict';
/* 《간호조무사로 살아남기》 1탄. 다섯 장: 시험 과목, 간호 도구, 간호 용어, 해부학, 방탈출.
   방 하나 = 열쇠 여러 개. 열쇠 하나 = 수첩 읽고 귀신에게 쫓기며 10문제 달리기. */
const V = (() => {
  const TITLE = '간호조무사로 살아남기', uniq = a => [...new Set(a)];
  const CH = [
    { id: 1, n: '시험에서 살아남기', d: '합격해야 시작이에요. 국가시험 네 과목이 그대로 방이에요.', gh: '낙제 귀신', c: '#2f6fd6' },
    { id: 2, n: '도구를 외워 살아남기', d: '그림만 보고 이름과 쓰임을 떠올려요.', gh: '가위 귀신', c: '#0f8a5f' },
    { id: 3, n: '간호 용어로 살아남기', d: '못 알아들으면 못 살아남아요.', gh: '꼬부랑 글자 뱀', c: '#8a4fd0' },
    { id: 4, n: '해부학 용어로 살아남기', d: '뼈, 장기, 심장, 근육, 뇌를 그림으로 외워요.', gh: '덜컹 해골', c: '#c9562b' },
    { id: 5, n: '야간 근무 방탈출', d: '배운 것을 모두 써서 병원을 빠져나와요.', gh: '', c: '#b0263c' }];
  /* ---------- 방 만들기 ---------- */
  let ROOMS = null;
  const mc = (q, right, pool, e, more) => { const o = shuffle([right, ...shuffle(uniq(pool).filter(x => x !== right)).slice(0, 3)]); return { q, o, a: o.indexOf(right) + 1, e, ...more }; };
  /* 수업 노트가 시험의 어느 과목에 드는지. 적지 않은 노트는 기초간호학 개요입니다. */
  const NSUB = { '04': 2, '05': 1, '06': 1, '09': 3, '10': 3 };
  const rooms = () => ROOMS ||= [
    ...EXSUB.map(([s], i) => ({ id: 'x' + i, ch: 1, n: s, sets: [
      ...EXUNIT.filter(u => u.s === i).map(u => ({ n: u.n, unit: u, k: u.id, qs: () => shuffle(u.q) })),
      ...NOTES.filter(n => (NSUB[n.id] ?? 0) === i).map(n => ({ n: SHORT[n.id], note: n, k: `s${SUBJ.indexOf(n.subject)}-${NOTES.filter(x => x.subject === n.subject).indexOf(n)}`, qs: () => noteQs(n) }))] })),
    { id: 'exam', ch: 1, n: '합격 시험', sets: [{ n: '작은 모의시험 21문제', exam: [7, 3, 4, 7], k: 'exam-0', qs: () => examQs([7, 3, 4, 7]) }, { n: '실전 모의시험 105문제', exam: EXSUB.map(x => x[1]), big: 1, k: 'exam-1', qs: () => examQs(EXSUB.map(x => x[1])) }] },
    ...FLOORS.map((f, i) => ({ id: 't' + i, ch: 2, n: f[0], sets: [{ n: f[0], floor: i, qs: () => toolQs(i) }] })),
    ...PARTS.map((p, i) => { const ts = TERMS.filter((t, k) => COMICS[t[5][0] - 1].part === i && TERMS.findIndex(x => x[0] === t[0]) === k).sort((a, b) => a[5][0] - b[5][0]), n = Math.max(1, Math.round(ts.length / 10)), z = ts.length / n; return { id: 'w' + i, ch: 3, n: p[0], sets: Array.from({ length: n }, (_, k) => { const l = ts.slice(Math.round(k * z), Math.round((k + 1) * z)); return { n: `${l[0][0]}부터 ${l.length}개`, terms: l, qs: () => termQs(l, ts) }; }) }; }),
    ...ANA.ROOMS.map(r => ({ id: r.id, ch: 4, n: r.n, sets: [{ n: r.n, ana: r, qs: () => anaQs(r) }] }))];
  const noteQs = n => {
    const q = QUIZ.filter(x => n.quiz && x.n >= n.quiz[0] && x.n <= n.quiz[1]), all = NOTES.filter(x => x.subject === n.subject).flatMap(x => x.en).map(e => e[2]);
    const made = [...(n.check.length >= 4 ? n.check.map(c => mc(`‘${c[0]}’에 맞는 내용은?`, c[1], n.check.map(x => x[1]), `${c[0]}: ${c[1]}`)) : []), ...n.en.map(e => mc(`‘${e[0]}’(${e[1]})의 뜻은?`, e[2], all, `${e[0]} = ${e[2]}`))].filter(x => x.o.length === 4);
    return [...shuffle(q), ...shuffle(made)].slice(0, 10);
  };
  const examQs = c => EXSUB.flatMap(([s], i) => shuffle(EXUNIT.filter(u => u.s === i).flatMap(u => u.q)).slice(0, c[i]).map(q => ({ ...q, sub: s })));
  const need = (s, i) => Math.ceil(s.exam[i] * .4);
  const toolQs = f => {
    const ts = TOOLS.filter(t => t.f === f), nm = t => t.n.replace(/ \(.*/, ''), other = TOOLS.filter(t => t.f !== f && t.id !== 'ppo' && t.id !== 'ppe');
    const a = ts.flatMap(t => [mc('이 도구의 이름은?', nm(t), [...ts, ...other].filter(x => !(t.id.startsWith('pp') && x.id.startsWith('pp'))).map(nm), `${nm(t)}: ${t.u}.`, t.id.startsWith('pp') ? { q: '' } : { svg: fig(t, -1) }),
      (() => { const o = shuffle([t, ...shuffle([...ts.filter(x => x !== t && !(t.id.startsWith('pp') && x.id.startsWith('pp'))), ...other]).slice(0, 3)]); return { q: `${t.u}. 무엇일까요?`, o: o.map(nm), figs: o.map(x => fig(x, -1)), a: o.indexOf(t) + 1, e: `${nm(t)}예요.`.replace(/([가-힣])예요/, (m, c) => c + ((c.charCodeAt(0) - 0xAC00) % 28 ? '이에요' : '예요')) }; })()]).filter(x => x.q);
    return shuffle([...shuffle(a).slice(0, 5), ...shuffle(TQUIZ.filter(q => TBY[q.tool].f === f && q.o.length > 2)).slice(0, 5)]);
  };
  const termQs = (l, pool) => shuffle(l).slice(0, 10).map((t, i) => i % 3 === 2 ? mc(`‘${t[2]}’ 병원말로는?`, t[0], pool.filter(x => x[2] !== t[2]).map(x => x[0]), `${t[0]}(${t[1]}) = ${t[2]}`) : mc(`‘${t[0]}’의 뜻은?`, t[2], pool.filter(x => x[0] !== t[0]).map(x => x[2]), `${t[0]}(${t[1]})${t[3] ? `, ${t[3]}` : ''} = ${t[2]}`));
  const full = c => c[0] === c[1] ? c[0] : `${c[0]}(${c[1]})`;
  const anaQs = r => {
    const ex = c => `${full(c)}, ${c[2]}(${c[3]}). ${c[4]}${/[다요]$/.test(c[4]) ? '' : '.'}`, nm = r.c.map(full), pins = shuffle(r.c.filter(c => c[6])).slice(0, 4);
    const a = pins.map(c => mc(r.id === 'a1' ? '그림에서 ? 화살표는 어느 방향일까요?' : '그림에서 ? 표시한 곳은?', full(c), nm, ex(c), { svg: ANA.draw(r, r.c.indexOf(c)) })), rest = shuffle([...r.c.filter(c => !pins.includes(c)), ...shuffle(pins)]);
    return shuffle([...a, ...rest.slice(0, 6).map((c, i) => i % 2 ? mc(`‘${c[2]}’(${c[3]})의 뜻은?`, full(c), nm, ex(c)) : mc(`${c[4]}. 어디일까요?`.replace('어디일까요', r.id === 'a1' ? '무엇일까요' : '어디일까요'), full(c), nm, ex(c)))]);
  };
  /* ---------- 기록 ---------- */
  const sv = () => st.sv ||= {}, key = (r, i) => r.sets[i].k || `${r.id}-${i}`, got = r => r.sets.filter((_, i) => sv()[key(r, i)]).length;
  const esc5 = () => E.CASES.filter(k => st.g?.best?.[k.id]).length;
  const count = ch => ch === 5 ? [esc5(), E.CASES.length] : rooms().filter(r => r.ch === ch).reduce((a, r) => [a[0] + got(r), a[1] + r.sets.length], [0, 0]);
  const nextKey = () => { for (const r of rooms()) { if (r.id === 'exam' && EXSUB.some((_, i) => got(rooms()[i]) < rooms()[i].sets.length)) continue; const i = r.sets.findIndex((_, k) => !sv()[key(r, k)]); if (i >= 0) return [r, i]; } return null; };

  /* ---------- 그림 ---------- */
  const ink = 'stroke="#14202b" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"';
  const ME = `<g class="leg"><path d="M-6 74l-7 20M8 74l9 17" stroke="#14202b" stroke-width="8" stroke-linecap="round"/><path d="M-18 95h10M14 92h10" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g><path d="M-14 42q15 -8 30 0l4 34h-38z" fill="#8fd3c8" ${ink}/><path d="M-12 50l-12 12M14 50l14 -8" stroke="#8fd3c8" stroke-width="8" stroke-linecap="round"/><path d="M-4 42l5 8l5 -8" fill="#fff" ${ink}/><rect x="5" y="56" width="9" height="11" rx="2" fill="#fff" ${ink}/><circle cx="1" cy="22" r="20" fill="#ffe0c2" ${ink}/><path d="M-20 22q-2 -24 21 -24q22 0 21 24q-8 -12 -16 -13q-14 8 -26 13z" fill="#5a3b28" ${ink}/><circle cx="-21" cy="14" r="8" fill="#5a3b28" ${ink}/><path d="M2 22v4M13 22v4" stroke="#14202b" stroke-width="3.500" stroke-linecap="round"/><path d="M4 33q4 4 8 0" fill="none" ${ink}/><path d="M25 8q5 7 0 9q-5 -2 0 -9z" fill="#7cc4ff"/>`;
  const GHOST = {
    1: `<path d="M-26 88V34q0 -32 28 -32t28 32v54l-9 -8l-9 8l-10 -8l-10 8l-9 -8z" fill="#f4f7ff" ${ink}/><path d="M-32 4L2 -12L36 4L2 18z" fill="#22304a" ${ink}/><path d="M30 6v16" stroke="#ffd23f" stroke-width="4"/><circle cx="-6" cy="34" r="6" fill="#14202b"/><circle cx="16" cy="34" r="6" fill="#14202b"/><ellipse cx="5" cy="52" rx="8" ry="10" fill="#c0263c" ${ink}/><path d="M30 46l18 -8v24l-18 6z" fill="#fff" ${ink}/><text x="39" y="59" font-size="14" font-weight="900" fill="#e01e37" text-anchor="middle">59</text>`,
    2: `<path d="M-4 50L40 8M-4 42L40 84" stroke="#14202b" stroke-width="15" stroke-linecap="round"/><path d="M-4 50L40 8M-4 42L40 84" stroke="#c3ccd4" stroke-width="10" stroke-linecap="round"/><circle cx="-18" cy="62" r="17" fill="#2f9e6b" ${ink}/><circle cx="-18" cy="30" r="17" fill="#2f9e6b" ${ink}/><circle cx="-16" cy="30" r="8" fill="#fff" ${ink}/><circle cx="-16" cy="62" r="8" fill="#fff" ${ink}/><circle cx="-13" cy="31" r="3.500" fill="#14202b"/><circle cx="-13" cy="63" r="3.500" fill="#14202b"/><path d="M10 92q-14 6 -30 2" fill="none" ${ink}/>`,
    3: `<path d="M-40 84q14 -22 26 0t26 -2q10 -22 2 -48" fill="none" stroke="#14202b" stroke-width="25" stroke-linecap="round"/><path d="M-40 84q14 -22 26 0t26 -2q10 -22 2 -48" fill="none" stroke="#b58af0" stroke-width="20" stroke-linecap="round"/><path d="M-6 24q0 -22 24 -22t24 22q0 18 -24 18t-24 -18z" fill="#b58af0" ${ink}/><circle cx="14" cy="18" r="6" fill="#fff" ${ink}/><circle cx="30" cy="18" r="6" fill="#fff" ${ink}/><circle cx="15" cy="18" r="2.500"/><circle cx="31" cy="18" r="2.500"/><path d="M34 32l16 4l-6 3l5 5" fill="none" stroke="#e01e37" stroke-width="3"/><text x="-28" y="86" font-size="14" font-weight="900" fill="#fff">PRN</text>`,
    4: `<path d="M2 44V74M-14 52H18M-12 60H16M-8 68H12" stroke="#14202b" stroke-width="9" stroke-linecap="round"/><path d="M2 44V74M-14 52H18M-12 60H16M-8 68H12" stroke="#fff8e6" stroke-width="5" stroke-linecap="round"/><path d="M18 52L38 38M-14 52L-26 68M-2 76L-10 94M8 76L20 92" stroke="#14202b" stroke-width="9" stroke-linecap="round"/><path d="M18 52L38 38M-14 52L-26 68M-2 76L-10 94M8 76L20 92" stroke="#fff8e6" stroke-width="5" stroke-linecap="round"/><path d="M2 -6q-26 0 -26 23q0 11 8 15v8h36v-8q8 -4 8 -15q0 -23 -26 -23z" fill="#fff8e6" ${ink}/><circle cx="-6" cy="17" r="6.500" fill="#14202b"/><circle cx="13" cy="17" r="6.500" fill="#14202b"/><path d="M-6 36v5M2 36v5M10 36v5" ${ink}/>` };
  const hall = (c, n = 0) => `<rect width="720" height="200" fill="${c}"/><rect y="0" width="720" height="26" fill="#0003"/>${[40, 190, 340, 490].map((x, i) => `<rect x="${x}" y="52" width="74" height="104" fill="#0004" stroke="#0005" stroke-width="3"/><rect x="${x + 12}" y="64" width="50" height="32" fill="${(i + n) % 2 ? '#ffe9a8' : '#22304a'}" stroke="#0005" stroke-width="2"/><circle cx="${x + 62}" cy="112" r="4" fill="#ffd23f"/>`).join('')}${[140, 440].map(x => `<path d="M${x - 26} 26h52l14 130h-80z" fill="#fff" opacity=".09"/><rect x="${x - 24}" y="20" width="48" height="7" fill="#fff5cf"/>`).join('')}<path d="M0 156H720V200H0z" fill="#1b2433"/><path d="M0 156H720" stroke="#fff3" stroke-width="3"/>`;
  const door = o => `<g transform="translate(640 40)"><rect x="0" y="0" width="62" height="116" fill="${o ? '#ffe9a8' : '#7c4f2c'}" stroke="#ffd23f" stroke-width="5"/>${o ? '<path d="M8 106L31 60L54 106z" fill="#fff" opacity=".7"/>' : '<circle cx="50" cy="62" r="5" fill="#ffd23f"/><rect x="14" y="14" width="34" height="18" rx="3" fill="#1f9d5b"/><path d="M22 23h16m-5 -5l5 5l-5 5" stroke="#fff" stroke-width="3" fill="none"/>'}</g>`;

  /* ---------- 첫 화면: 생존 길 ---------- */
  const paint = (h, up = true) => { main.innerHTML = `<div class="esc sv">${h}</div>`; if (up) scrollTo(0, 0); };
  function home() {
    const c = CH.map(x => count(x.id)), a = c.reduce((s, x) => s + x[0], 0), b = c.reduce((s, x) => s + x[1], 0), nk = nextKey(), done = a === b;
    const bar = (x, y) => `<i class="kb"><u style="width:${100 * x / y}%"></u></i>`;
    paint(`<section class="hero3"><svg viewBox="0 0 720 300" aria-hidden="true"><g transform="scale(1 1.500)">${hall('#2c4a6e')}</g><g transform="translate(40 190)">${GHOST[4]}</g><g transform="translate(128 150)">${GHOST[3]}</g><g transform="translate(222 176)">${GHOST[2]}</g><g transform="translate(318 148)">${GHOST[1]}</g><g transform="translate(498 166) scale(1.15)">${ME}</g><g transform="translate(-10 30) scale(1.02 1.400)">${door(done)}</g></svg>
      <div><p class="vol">살아남기 시리즈 1탄</p><h1>${TITLE}</h1><p class="sub2">${done ? '모든 열쇠를 모았어요. 1탄 생존 성공!' : a ? `열쇠 ${b}개 가운데 ${a}개를 모았어요.` : '귀신보다 무서운 것은 모르는 것. 배우면서 달아나세요.'}</p>${bar(a, b)}<div class="row">${nk ? `<a class="btn go" href="#/live/${nk[0].id}/${nk[1]}">${a ? '이어서 살아남기' : '첫 방부터 시작'}</a>` : '<a class="btn go" href="#/escape">야간 근무 방탈출</a>'}<a class="btn" href="#/tools">도구 사용설명</a></div></div></section>
      ${CH.map((h, i) => `<section class="chp" style="--k:${h.c}"><header><span>${h.id}장</span><div><h2>${h.n}</h2><p>${h.d}</p></div><em>열쇠 ${c[i][0]} / ${c[i][1]}</em></header><div class="rms">${h.id === 5 ? `<a href="#/escape" class="wide"><b>방 9개 탈출하기</b><small>환자를 보고 병동과 도구를 찾아요</small>${bar(...c[i])}</a><a href="#/escape/rush"><b>긴급 호출</b><small>${st.g?.rush ? `최고 ${st.g.rush}건` : '12초 안에 고르기'}</small></a>` : rooms().filter(r => r.ch === h.id).map(r => { const g = got(r), n = r.sets.length; return `<a href="#/live/${r.id}" class="${g === n ? 'ok' : ''}${r.id === 'exam' ? ' ex' : ''}"><b>${r.n}</b><small>${r.id === 'exam' ? (g === n ? '합격!' : `열쇠 ${g} / ${n}`) : g === n ? '생존!' : `열쇠 ${g} / ${n}`}</small>${bar(g, n)}</a>`; }).join('')}</div></section>`).join('')}
      <section class="nxt"><a href="https://ddmom.github.io/nurse_test/"><svg viewBox="0 0 48 60" aria-hidden="true"><path d="M4 58V4h40v54z" fill="#ffe9a8" stroke="#ffd23f" stroke-width="3"/><path d="M4 58l9 -6V11L4 4z" fill="#7c4f2c"/><path d="M20 31h15m-6 -6l6 6l-6 6" fill="none" stroke="#1f9d5b" stroke-width="4"/></svg><b>2탄 간호사로 살아남기</b><small>문이 열려 있어요</small></a><a href="https://ddmom.github.io/doctors_test/"><svg viewBox="0 0 48 60" aria-hidden="true"><path d="M4 58V4h40v54z" fill="#ffe9a8" stroke="#ffd23f" stroke-width="3"/><path d="M4 58l9 -6V11L4 4z" fill="#7c4f2c"/><path d="M20 31h15m-6 -6l6 6l-6 6" fill="none" stroke="#1f9d5b" stroke-width="4"/></svg><b>3탄 의사로 살아남기</b><small>문이 열려 있어요</small></a></section>
      <p class="mute small">시험방 문제는 국가시험 출제범위에 맞추어 새로 지은 연습 문제예요. 실제 기출문제가 아니니 교재와 함께 공부하세요. 학습용 게임이니 실제 환자에게는 병원 지침과 간호사의 지시를 따르세요.</p>`);
  }
  /* ---------- 방: 열쇠 고르기 ---------- */
  function room(id, i) {
    const r = rooms().find(x => x.id === id); if (!r) return home();
    if (i && r.sets[+i]) return ready(r, +i);
    if (r.sets.length === 1) return ready(r, 0);
    const h = CH[r.ch - 1];
    paint(`<div class="etop"><a href="#/">생존 길</a><b>${h.n}</b><span></span></div><h1>${r.n}</h1><p class="sub2">열쇠 ${got(r)} / ${r.sets.length}. 하나씩 짧게 달려요.</p><div class="kys" style="--k:${h.c}">${r.sets.map((s, k) => { const hd = s.unit && !k ? '<h2>시험 범위</h2>' : s.note && !r.sets[k - 1]?.note ? '<h2>수업 노트로 한 번 더</h2>' : ''; const d = sv()[key(r, k)]; return `${hd}<a href="#/live/${r.id}/${k}" class="${d ? 'ok' : ''}"><i>${d ? '★'.repeat(d) + '☆'.repeat(3 - d) : k + 1}</i><b>${esc(s.n)}</b></a>`; }).join('')}</div>${r.ch === 3 ? '<p class="mute small">약어는 병원마다 조금씩 다르게 써요. 일하게 될 병원의 약어 목록도 꼭 확인하세요.</p>' : ''}`);
  }
  /* 생존 수첩: 달리기 전에 읽고, 달리는 중에도 펼칩니다. */
  const sheet = s => {
    if (s.exam) { const t = s.exam.reduce((a, b) => a + b), ok = t - Math.floor(t * .4 + 1e-9); return `<h3>합격하려면</h3><p class="bg">모두 ${t}문제 가운데 ${ok}문제 이상, 그리고 과목마다 40% 이상 맞혀야 해요.${s.big ? ' 과목별 문제 수가 실제 시험과 같아요. 중간에 나가도 이어서 풀 수 있어요.' : ''}</p><dl class="ck">${EXSUB.map(([n], i) => `<div><dt>${n}</dt><dd>${s.exam[i]}문제 가운데 ${need(s, i)}문제 이상</dd></div>`).join('')}</dl>`; }
    if (s.unit) return `<h3>꼭 기억할 것</h3><dl class="ck">${s.unit.l.map(([k, q, a, , e]) => `<div><dt>${esc(k)}</dt><dd>${/아닌|안 되는 것|않는 것|않는 것은|피해야|금지하는|피할 음식/.test(q) || a.startsWith(k) || k.startsWith(a) ? '' : `<b>${esc(a)}</b><br>`}${esc(e)}</dd></div>`).join('')}</dl>${/^(h01|p02|p05|p06)$/.test(s.unit.id) ? '<p class="bg">법과 제도는 바뀔 수 있어요. 시험 전에 최신 교재로 한 번 더 확인하세요.</p>' : ''}`;
    if (s.note) { const n = s.note; return `<h3>꼭 기억할 것</h3><dl class="ck">${n.check.map(c => `<div><dt>${esc(c[0])}</dt><dd>${esc(c[1])}</dd></div>`).join('')}</dl>${n.en.length ? `<h3>나오는 낱말</h3><div class="wd">${n.en.map(e => `<p><b>${esc(e[0])}</b> ${esc(e[1])}<span>${esc(e[2])}</span></p>`).join('')}</div>` : ''}<p class="ln"><a href="#/note/${n.id}">수업 노트 전체 읽기</a></p>`; }
    if (s.floor !== undefined) return `<div class="bits">${TOOLS.filter(t => t.f === s.floor).map(t => `<div>${fig(t, -1)}<p><b>${t.n}</b>${t.u}</p></div>`).join('')}</div><p class="ln"><a href="#/tools">쓰는 순서까지 배우기</a></p>`;
    if (s.terms) return `<div class="wd">${s.terms.map(t => `<p><b>${esc(t[0])}</b> ${esc(t[1])}<span>${esc(t[2])}</span>${t[3] && t[3] !== t[0] ? `<small>${esc(t[3])}</small>` : ''}</p>`).join('')}</div>`;
    return `${ANA.draw(s.ana)}<div class="wd an2">${s.ana.c.map((c, i) => `<p>${c[6] ? `<i>${i + 1}</i>` : ''}<b>${full(c)}</b> ${c[2]} <em>${c[3]}</em><span>${c[4]}${c[5] ? `<u>${c[5]}</u>` : ''}</span></p>`).join('')}</div>`;
  };
  function ready(r, i) {
    const s = r.sets[i], h = CH[r.ch - 1];
    paint(`<div class="etop"><a href="#/live/${r.sets.length > 1 ? r.id : ''}">${r.sets.length > 1 ? r.n : '생존 길'}</a><b>${s.exam ? '마지막 관문' : '생존 수첩'}</b><span></span></div><h1>${esc(s.n)}</h1><p class="sub2">${s.exam ? '쫓아오는 귀신이 가장 빨라요.' : `읽고 나서 ${h.gh}에게서 달아나세요. ${s.unit ? '여덟 문제가' : '열 문제쯤'} 나오고, 60% 이상 맞히면 살아남아요.`}</p>${s.big && st.ex ? `<button class="btn go big2" id="rs">이어서 풀기 (${st.ex.k} / ${st.ex.q.length})</button>` : ''}<button class="btn ${s.big && st.ex ? '' : 'go'} big2" id="in">${s.big && st.ex ? '처음부터 새로 풀기' : '달리기 시작'}</button><div class="nb f${[0, 0, 2, 3, 1, 1][r.ch]}"><div class="nbp">${sheet(s)}</div></div><div class="stack"><button class="btn go" id="in2">달리기 시작</button></div>`);
    $('#in').onclick = () => run(r, i); $('#in2').onclick = () => run(r, i, s.big && st.ex); if ($('#rs')) $('#rs').onclick = () => run(r, i, st.ex);
  }
  /* ---------- 달리기 ---------- */
  function run(r, i, old) {
    const s = r.sets[i], h = CH[r.ch - 1], ex = n => { const x = EQUIZ.find(y => y.n === n); return { ...x, sub: EXSUB[EXUNIT.find(u => u.id === x.unit).s][0] }; }, q = old ? old.q.map(ex) : s.qs(), N = q.length, max = Math.floor(N * .4 + 1e-9), R = old ? { k: old.k, bad: old.bad, miss: old.miss.map(ex), sub: { ...old.sub } } : { k: 0, bad: 0, miss: [], sub: {} };
    paint(`<div class="etop"><a href="#/live/${r.id}">그만하기</a><b>${esc(s.n)}</b><span id="no"></span></div><div class="trk"><svg viewBox="0 0 720 200" role="img" aria-label="${h.gh}에게서 달아나는 길"><g id="hl">${hall(h.c, i)}</g><g id="dr">${door(false)}</g><g class="mv" id="gh"><g class="bob">${GHOST[r.ch]}</g></g><g class="mv" id="me"><g class="bob b2">${ME}</g></g></svg></div><div class="row pk"><span id="lf" aria-live="polite"></span><button class="nbk" id="pk">생존 수첩 펼치기</button></div><div id="qa"></div>`);
    const place = () => { const me = 150 + 450 * R.k / N, gap = 120 * (1 - R.bad / (max + 1)); $('#me').style.transform = `translate(${me}px,70px)`; $('#gh').style.transform = `translate(${me - 42 - gap}px,72px)`; const l = max - R.bad; $('#lf').textContent = l > 1 ? `${l}번 더 틀려도 괜찮아요` : l === 1 ? '조심! 한 번 남았어요' : '바로 뒤에 있어요! 이제 틀리면 잡혀요'; $('#lf').className = l <= 1 ? 'hot2' : ''; $('#no').textContent = `${Math.min(R.k + 1, N)} / ${N}`; };
    const ask = () => {
      const x = q[R.k]; place();
      $('#qa').innerHTML = `<h1 class="rq">${esc(x.q)}</h1>${x.svg ? `<div class="pv">${x.svg}</div>` : x.tool ? J.pic(x).replace(/^<svg/, '<div class="pv"><svg').replace(/<\/svg>$/, '</svg></div>') : ''}<div class="${x.figs ? 'its' : 'eo'}">${x.o.map((o, k) => `<button data-c="${k + 1}">${x.figs ? `${x.figs[k]}<b>${esc(o)}</b>` : esc(o)}</button>`).join('')}</div><div id="ex" aria-live="polite"></div>`;
      $('#qa').querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
        const c = +b.dataset.c, ok = c === x.a; $('#qa').querySelectorAll('[data-c]').forEach(y => { y.disabled = true; if (+y.dataset.c === x.a) y.classList.add('yes'); else if (y === b) y.classList.add('no'); });
        if (x.n) J.record(x, c); if (x.sub) R.sub[x.sub] = (R.sub[x.sub] || 0) + (ok ? 1 : 0); R.k++; if (!ok) { R.bad++; R.miss.push(x); } place();
        $('.trk').classList.remove('hurt1'); void $('.trk').offsetWidth; if (!ok) $('.trk').classList.add('hurt1');
        const end = R.bad > max || R.k === N; if (s.big) { if (end) delete st.ex; else st.ex = { q: q.map(y => y.n), k: R.k, bad: R.bad, sub: R.sub, miss: R.miss.map(y => y.n) }; save(); }
        $('#ex').innerHTML = `<p class="emsg ${ok ? 'gd2' : ''}">${ok ? '한 걸음 달아났어요!' : `${h.gh.replace(/.$/, c2 => c2 + ((c2.charCodeAt(0) - 0xAC00) % 28 ? '이' : '가'))} 가까워졌어요.`}</p><p class="why2">${esc(x.e)}</p><div class="stack"><button class="btn go" id="fw">${end ? (R.bad > max ? '앗!' : '문으로!') : '다음'}</button></div>`;
        $('#fw').focus({ preventScroll: true }); const y = $('#fw').getBoundingClientRect().bottom - innerHeight + 76; if (y > 0) scrollBy({ top: y }); $('#fw').onclick = () => { if (end) return fin(); scrollTo(0, 0); ask(); };
      });
    };
    const fin = () => {
      const right = R.k - R.bad, subOk = !s.exam || EXSUB.every(([x], j) => (R.sub[x] || 0) >= need(s, j)), ok = R.bad <= max && subOk, k = key(r, i), star = R.bad === 0 ? 3 : R.bad <= max / 2 ? 2 : 1, was = count(r.ch).join(), all0 = CH.every(x => { const y = count(x.id); return y[0] === y[1]; });
      if (ok) { sv()[k] = Math.max(star, sv()[k] || 0); save(); }
      const nk = r.sets[i + 1] ? [r, i + 1] : nextKey(), all = !all0 && CH.every(x => { const y = count(x.id); return y[0] === y[1]; }), chd = was !== count(r.ch).join() && count(r.ch)[0] === count(r.ch)[1];
      paint(`<div class="efin"><div class="trk ${ok ? '' : 'cau'}"><svg viewBox="0 0 720 200" aria-hidden="true">${hall(ok ? '#d99a3c' : h.c, 1)}${door(ok)}<g transform="translate(${ok ? 130 : 262} 72)">${GHOST[r.ch]}</g><g transform="translate(${ok ? 590 : 330} 70)">${ME}</g></svg></div>
        <h1>${ok ? (s.exam ? '합격! 살아남았어요' : chd ? `${r.ch}장 생존 성공!` : '살아남았어요!') : s.exam && R.bad <= max ? '과목 하나가 모자라요' : '잡혔어요!'}</h1>${ok ? `<p class="star" aria-label="별 ${star}개">${'★'.repeat(star)}<span>${'★'.repeat(3 - star)}</span></p>` : ''}<p>${all ? '모든 열쇠를 모았어요. 1탄 《간호조무사로 살아남기》 완주를 축하해요! ' : ''}${R.k}문제 가운데 ${right}개를 맞혔어요. ${ok ? (R.bad ? '' : `${h.gh}도 포기했어요.`) : '수첩을 한 번 더 보면 달라져요.'}</p>
        ${s.exam ? `<dl class="sb">${EXSUB.map(([x], j) => `<div><dt>${x}</dt><dd class="${(R.sub[x] || 0) >= need(s, j) ? '' : 'no2'}">${R.sub[x] || 0} / ${s.exam[j]}</dd></div>`).join('')}</dl>` : ''}
        ${R.miss.length ? `<h2>다시 볼 것</h2><ul class="wrn">${R.miss.map(x => `<li>${x.svg || x.fig !== undefined ? '' : `<small>${esc(x.q)}</small><br>`}${x.unit ? `<b>${esc(x.o[x.a - 1])}</b><br>` : ''}${esc(x.e)}</li>`).join('')}</ul>` : ''}
        <div class="stack">${ok ? (nk ? `<a class="btn go" href="#/live/${nk[0].id}/${nk[1]}">다음 열쇠: ${esc(nk[0].sets[nk[1]].n)}</a>` : '<a class="btn go" href="#/escape">야간 근무 방탈출로</a>') : ''}<button class="btn ${ok ? '' : 'go'}" id="re">${ok ? '한 번 더 달리기' : '수첩 보고 다시 도전'}</button><a class="btn" href="#/">생존 길</a></div></div>`);
      $('#re').onclick = () => ok ? run(r, i) : ready(r, i);
    };
    $('#pk').onclick = () => { const d = document.createElement('dialog'); d.className = 'nbd'; d.setAttribute('aria-label', '생존 수첩'); d.innerHTML = `<div class="nb f${[0, 0, 2, 3, 1, 1][r.ch]}"><div class="nbp">${sheet(s).replace(/<p class="ln">.*?<\/p>/, '')}</div></div><button class="btn go cl">덮고 계속 달리기</button>`; $('.sv').append(d); d.querySelector('.cl').onclick = () => d.close(); d.onclose = () => d.remove(); d.onclick = e => { if (e.target === d) d.close(); }; d.showModal(); d.scrollTop = 0; };
    ask();
  }
  return { home, room, rooms, sheet, CH, TITLE };
})();
