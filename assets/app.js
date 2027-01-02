'use strict';
const $ = (s, r = document) => r.querySelector(s), main = $('#main');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// 별표와 [불명확] 표시를 꾸며 줍니다.
// 노트 본문의 영어 옆 독음. 한 단원에서 처음 나올 때만 붙입니다.
let rd = null;
const RX = w => new RegExp(`(?<![A-Za-z])(?:${w})(?![A-Za-z])`, 'g');
const rdFor = n => { const l = n.en.filter(e => e[5]).sort((a, b) => b[0].length - a[0].length); return l.length ? { re: RX(l.map(e => e[0]).join('|')), m: Object.fromEntries(l.map(e => [e[0], e[1].replace(/ \(.*/, '')])), seen: new Set() } : null; };
const addRead = s => rd ? s.replace(rd.re, w => rd.seen.has(w) ? w : (rd.seen.add(w), `${w}<i class="rd">${rd.m[w]}</i>`)) : s;
const rich = s => addRead(esc(s))
  .replace(/★+/g, m => `<span class="star" title="강사가 별표한 곳">${m}</span>`)
  .replace(/\[[^\]]*(?:불명확|불확실)[^\]]*\]/g, m => `<span class="unc" title="녹음에서 확실히 들리지 않은 부분">${m.slice(1, -1)}</span>`);

const SUBJ = ['아동간호', '보건간호', '노인간호', '모성간호'];
const DAYS = [['2026-12-22', '화'], ['2026-12-23', '수'], ['2026-12-28', '월'], ['2026-12-29', '화']];
const SHORT = { '01': '영아기~학령전기', '02': '학령기~중년기', '03': '노년기·성장 원리', '04': '정의·보건사업', '05': 'HP2030·보건교육', '06': '보건교육 계획',
  '07': '심리·물리 환경', '08': '낙상·화재·물품', '09': '입원·전동·퇴원', '10': '간호기록·활력징후', '11': '기질·프로이트', '12': '에릭슨·피아제', '13': '가족발달·신생아',
  '14': '노인 특성·원칙', '15': '감각·피부 간호', '16': '배란·수정·착상', '17': '태아의 발달', '18': '임신 중 변화', '19': '황달·광선요법', '20': '신생아 활력징후', '21': '신생아 간호' };
const byId = Object.fromEntries(NOTES.map(n => [n.id, n]));
const qs = n => n.quiz ? QUIZ.slice(n.quiz[0] - 1, n.quiz[1]) : [];
const noteOf = q => NOTES.find(n => n.quiz && q.n >= n.quiz[0] && q.n <= n.quiz[1]);
const ALLQ = [...QUIZ, ...CQUIZ, ...TQUIZ, ...EQUIZ];
const epq = e => CQUIZ.filter(q => q.ep === e);
// 문항이 나온 곳: 노트 교시 또는 만화 화
const src = q => { if (q.unit) { const u = EXUNIT.find(x => x.id === q.unit), s = EXSUB[u.s][0]; return { cls: s, no: `${s}, ${u.n}`, href: `#/live/x${u.s}/${EXUNIT.filter(x => x.s === u.s).indexOf(u)}`, go: '생존 수첩 보기', key: u.id }; }
  if (q.tool) { const t = TBY[q.tool]; return { cls: '도구', no: `도구, ${t.n}`, href: `#/tool/${t.id}`, go: `${t.n} 사용설명 보기`, key: 't' + t.id }; } if (q.ep) return { cls: '만화', no: `만화 ${q.ep}화 문제 ${q.k}`, href: `#/comic/${q.ep}`, go: `만화 ${q.ep}화 다시 보기`, key: 'c' + q.ep };
  const n = noteOf(q); return { cls: n.subject, no: `${q.n}번, ${n.subject} ${n.period}교시`, href: `#/note/${n.id}`, go: `${n.subject} ${n.period}교시 노트 보기`, key: n.id }; };
const day = d => `${+d.slice(5, 7)}월 ${+d.slice(8)}일`;

// 풀이 기록: { 문항번호: 고른 보기 }, 오답: 다시 맞히면 빠집니다. 이 브라우저에만 저장됩니다.
const KEY = 'ganhojomu.v1';
let st = { ans: {}, wrong: [] };
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.ans && Array.isArray(v.wrong)) st = v; } catch { /* 저장소를 쓸 수 없는 환경 */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* 저장 없이 계속 */ } };
const stat = list => { const d = list.filter(q => st.ans[q.n]); return { all: list.length, done: d.length, ok: d.filter(q => st.ans[q.n] === q.a).length }; };

/* ---------- 시간표 ---------- */
function home() {
  const cells = [];
  for (let p = 1; p <= 8; p++) {
    cells.push(`<div class="p" aria-hidden="true">${p}</div>`);
    for (const [d] of DAYS) {
      const n = NOTES.find(x => x.date === d && x.period === p);
      if (!n) { cells.push('<div class="none"></div>'); continue; }
      const s = stat(qs(n)), full = s.all && s.done === s.all;
      cells.push(`<a class="cell ${n.subject}${full ? ' full' : ''}" href="#/note/${n.id}" aria-label="${day(d)} ${p}교시 ${n.subject}, ${esc(n.title)}"><b>${esc(SHORT[n.id]).replace(/[·~]/g, '$&<wbr>')}</b><small><span>${n.subject}</span><span>${s.all ? (s.done ? `${s.done}/${s.all}` : `${s.all}문항`) : '노트'}</span></small></a>`);
    }
  }
  const t = stat(QUIZ);
  main.innerHTML = `<div class="hero"><div><h1>간호조무사 필기노트와 문제</h1><p>칸을 누르면 그 교시 노트가 열립니다. ${t.done ? `164문항 중 ${t.done}문항을 풀었어요.` : '노트를 읽고 바로 문제를 풀어 보세요.'}</p></div>
    <div class="row"><a class="btn pri" href="#/quiz/${t.done && t.done < 164 ? 'rest' : 'all'}">${t.done && t.done < 164 ? '안 푼 문제 이어 풀기' : '164문항 풀기'}</a><a class="btn" href="#/quiz/random">무작위 20문항</a></div></div>
    <div class="tt"><div></div>${DAYS.map(([d, w]) => `<div class="d">${+d.slice(5, 7)}.${d.slice(8)}<span>${w}</span></div>`).join('')}${cells.join('')}</div>
    ${band()}<div class="subs">${SUBJ.map(s => { const x = stat(NOTES.filter(n => n.subject === s).flatMap(qs)); return `<div class="${s}"><h2>${s}</h2><div class="bar"><i style="width:${100 * x.done / x.all}%"></i></div><p class="small mute">${x.all}문항 중 ${x.done}문항 풀이${x.done ? `, 정답 ${x.ok}` : ''}</p><a href="#/quiz/${s}">${s} 풀기</a></div>`; }).join('')}</div>
    <div class="foot">2026년 12월 22일~29일 수업 노트를 정리한 개인 학습 자료입니다. 시험 전에는 교재와 함께 확인하세요. 풀이 기록은 이 브라우저에만 저장됩니다.${Object.keys(st.ans).length || st.ep || st.j || st.log || st.g || st.sv ? '<br><button id="reset">풀이 기록 모두 지우기</button>' : ''}</div>`;
  const r = $('#reset');
  if (r) r.onclick = () => { if (!r.dataset.sure) { r.dataset.sure = 1; r.textContent = '도구 지도와 오답노트까지 모두 지워집니다. 지우려면 한 번 더 누르세요'; } else { st = { ans: {}, wrong: [] }; save(); home(); } };
}

/* ---------- 만화 ---------- */
// 용어 → 한글 독음. 괄호로 덧붙인 다른 읽기는 뺍니다.
const READ = Object.fromEntries(TERMS.map(t => [t[0], t[1].replace(/ \(.*\)$/, '')]));
const withRead = s => s.replace(/[A-Za-z][A-Za-z0-9/-]*/g, w => READ[w] ? `${w}(${READ[w]})` : w);
const RE_TERM = new RegExp(`(?<![A-Za-z0-9/])(?:${Object.keys(READ).filter(t => /^[A-Za-z]/.test(t)).sort((a, b) => b.length - a.length).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![A-Za-z0-9/])`, 'g');
const say = l => `<p class="say"><b>읽는 법</b>${l.map(([t, r]) => `<span>${esc(t)} <i>${esc(r)}</i></span>`).join('')}</p>`;
const readLine = q => { if (q.tool || q.unit) return ''; const l = [...new Set([q.q, ...q.o, q.e].join(' ').match(RE_TERM) || [])]; if (!q.ep) { const t = [q.q, ...q.o, q.e].join(' '), e = noteOf(q).en.filter(x => RX(x[0]).test(t)); return e.length ? say(e.map(x => [x[0], x[1]])) : ''; }
  return l.length ? say(l.map(t => [t, READ[t]])) : ''; };
const pad = n => String(n).padStart(2, '0');
const readBtn = () => `<a class="btn pri in" href="#/comic/${st.ep || 1}">${st.ep ? `${st.ep}화 이어 보기` : '1화부터 보기'}</a>`;
function band() {
  return `<section class="band 만화"><img src="assets/comic/cover.webp" width="919" height="1599" alt="만화 ‘병원말 통역 좀요’ 표지" loading="lazy"><div><h2>만화로 배우는 의학용어 ${COMICS.length}화</h2><p>NPO, BST, ABR처럼 병원에서 매일 듣는 말을 만화로 익히고 바로 문제를 풀어 보세요.</p><div class="row">${readBtn()}<a class="btn" href="#/comic">${COMICS.length}화 모두 보기</a></div></div></section>`;
}
function comics() {
  const x = stat(CQUIZ);
  main.innerHTML = `<div class="만화"><div class="chead"><img src="assets/comic/cover.webp" width="919" height="1599" alt="표지"><div><h1>병원말 통역 좀요</h1><p class="mute">만화로 배우는 의학용어 ${COMICS.length}화. 화마다 문제가 2개씩 있습니다.${x.done ? ` ${CQUIZ.length}문항 중 ${x.done}문항을 풀었어요.` : ''}</p>
    <div class="row">${readBtn()}<a class="btn" href="#/quiz/comic20">무작위 20문항</a><a class="btn" href="#/comic/terms">용어 사전</a></div></div></div>
    ${PARTS.map(([t, d], i) => `<section class="part"><div class="ph"><div><h2>${i + 1}부. ${t}</h2><p class="mute">${d}</p></div><a href="#/quiz/p${i + 1}">${i + 1}부 문제 풀기</a></div><div class="eps">${COMICS.filter(c => c.part === i).map(c => { const s = stat(epq(c.n)); return `<a href="#/comic/${c.n}"><img src="assets/comic/t${pad(c.n)}.webp" width="400" height="267" loading="lazy" alt=""><b>${c.n}화. ${esc(c.t)}</b><span>${esc(withRead(c.k))}</span>${s.done === s.all ? `<small>${s.ok}/${s.all} 정답</small>` : ''}</a>`; }).join('')}</div></section>`).join('')}</div>`;
}
const termList = (l, link) => `<dl class="terms">${l.map(([t, r, m, f, fr, e]) => `<div><dt>${esc(t)}<span>${esc(r)}</span></dt><dd>${esc(m)}${f ? `<span>${esc(f)} <i>${esc(fr)}</i></span>` : ''}</dd>${link ? `<dd class="tl">${e.map(n => `<a href="#/comic/${n}">${n}화</a>`).join('')}</dd>` : ''}</div>`).join('')}</dl>`;
function comic(n) {
  const c = COMICS[n - 1]; if (!c) return comics();
  st.ep = n; save();
  const ts = TERMS.filter(t => t[5].includes(n)), prev = COMICS[n - 2], next = COMICS[n];
  main.innerHTML = `<article class="만화 reader"><header><p class="k"><a href="#/comic">만화 목록</a></p><h1>${n}화. ${esc(c.t)}</h1><p class="mute">${esc(withRead(c.k))}</p></header>
    <div class="strip">${[1, 2].map(k => `<img src="assets/comic/${pad(n)}-${k}.webp" width="919" height="1599" alt="${n}화 ${esc(c.t)}, ${k}번째 쪽. ${esc(ts.map(t => `${t[0]}(${t[1]}): ${t[2]}`).join(', '))}">`).join('')}</div>
    <h2>이 화의 용어</h2>${termList(ts)}
    <div class="end"><a class="btn pri in" href="#/quiz/c${n}">${n}화 문제 풀기</a>${next ? `<a class="btn" href="#/comic/${n + 1}">다음 화 보기</a>` : ''}</div>
    <nav class="pn" aria-label="이전·다음 화">${prev ? `<a href="#/comic/${n - 1}"><small>이전</small>${n - 1}화. ${esc(prev.t)}</a>` : ''}${next ? `<a href="#/comic/${n + 1}"><small>다음</small>${n + 1}화. ${esc(next.t)}</a>` : ''}</nav></article>`;
}
function terms() {
  main.innerHTML = `<div class="만화 dict"><p class="k"><a href="#/comic">만화 목록</a></p><h1>용어 사전 ${TERMS.length}개</h1><label class="sf"><input id="tq" type="search" placeholder="영어, 독음, 뜻으로 찾기" aria-label="용어 찾기" autocomplete="off"></label><div id="tl" aria-live="polite"></div></div>`;
  const show = () => { const w = $('#tq').value.trim().toLowerCase(), l = TERMS.filter(t => t.slice(0, 5).join(' ').toLowerCase().includes(w)); $('#tl').innerHTML = l.length ? termList(l, true) : '<p class="mute">찾는 용어가 없습니다. 더 짧게 적어 보세요.</p>'; };
  $('#tq').oninput = show; show();
}

/* ---------- 노트 ---------- */
// " / " 로 나뉜 긴 카드는 목록으로. 괄호 안의 빗금은 나누지 않습니다.
function parts(s) {
  const p = s.split(' / '), bal = x => (x.match(/\(/g) || []).length === (x.match(/\)/g) || []).length;
  return p.length > 1 && p.every(bal) ? p : [s];
}
const tag = s => { const m = s.match(/^(.+?) (\([^()]+\))( ★+)?$/); return m ? `${rich(m[1] + (m[3] || ''))} <span>${rich(m[2])}</span>` : rich(s); };
const lead = s => { const i = s.indexOf(': '); return i > 0 && i < 26 ? `<b>${rich(s.slice(0, i))}</b> ${rich(s.slice(i + 2))}` : `<b>${rich(s)}</b>`; };
const R = {
  li: b => `<ul class="li">${b.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`,
  warn: b => `<ul class="warn">${b.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`,
  quote: b => b.map(x => `<blockquote><small>교재 문장</small>${rich(x)}</blockquote>`).join(''),
  memo: b => b.map(x => `<p class="memo">${rich(x)}</p>`).join(''),
  card: b => `<dl class="cards${b.some(x => x[1].length > 95) ? ' wide' : ''}${b.length === 4 ? ' four' : ''}">${b.map(([t, v]) => { const p = parts(v); return `<div><dt>${tag(t)}</dt><dd>${p.length > 1 ? `<ul>${p.map(x => `<li>${rich(x)}</li>`).join('')}</ul>` : rich(v)}</dd></div>`; }).join('')}</dl>`,
  flow: b => b.map(f => `<ol class="flow${f.every(x => x.length < 16) ? ' short' : ''}">${f.map(x => `<li>${lead(x)}</li>`).join('')}</ol>`).join(''),
  qa: b => `<div>${b.map(([q, a]) => `<details><summary>${rich(q)}</summary><p>${rich(a)}</p></details>`).join('')}</div>`,
  table: ([h, ...rows]) => {
    const ox = h[1] === 'O/X', cell = (c, i) => ox && i === 1 ? `<span class="ox${c === 'X' ? ' x' : ''}">${esc(c)}</span>` : rich(c);
    return `<table class="${h.length > 2 ? 'multi' : 'two'}${ox ? ' oxt' : ''}"><thead><tr>${h.map(x => `<th scope="col">${rich(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(h[i])}">${cell(c, i)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
};
function note(id, view, sec) {
  const n = byId[id]; if (!n) return home();
  const i = NOTES.indexOf(n), prev = NOTES[i - 1], next = NOTES[i + 1], q = qs(n), orig = view === 'original';
  const nums = Array.from({ length: n.pages[1] - n.pages[0] + 1 }, (_, k) => n.pages[0] + k);
  const quizBtn = q.length ? `<a class="btn pri in" href="#/quiz/${id}">이 교시 ${q.length}문항 풀기</a>` : '<span class="mute small">이 교시는 퀴즈 문항이 없습니다.</span>';
  const en = n.en.length ? `<section class="sec" id="en"><h2>이 교시에 나온 영어 읽기</h2>${termList(n.en)}</section>` : '';
  rd = null;
  const body = orig ? '' : n.sections.map((s, k) => { rd = rdFor(n); return `<section class="sec" id="s${k}"><h2>${esc(s.t).replace(/★+/g, '<span class="star">$&</span>')}</h2>${s.sub ? `<p class="sub">${rich(s.sub)}</p>` : ''}${s.b.map(([t, b]) => R[t](b)).join('')}</section>`; }).join('');
  rd = rdFor(n); const core = rich(n.core); rd = rdFor(n);
  const chk = n.check.map(([a, b]) => `<div><dt>${rich(a)}</dt><dd>${rich(b)}</dd></div>`).join(''); rd = null;
  main.innerHTML = `<article class="note ${n.subject}"><header class="nh"><p class="k">${n.subject} ${n.period}교시, ${day(n.date)}</p><h1>${esc(n.title)}</h1>
      <div class="row"><div class="seg" role="group" aria-label="보기 방식"><button data-v="" aria-pressed="${!orig}">읽기</button><button data-v="original" aria-pressed="${orig}">원본 노트</button></div></div>
      ${orig ? '' : `<div class="core"><b>이 시간 한 줄 핵심</b>${core}</div>`}</header>
    ${orig ? `<div class="pages">${nums.map(p => `<figure><a href="assets/pages/${String(p).padStart(2, '0')}.webp" target="_blank" rel="noopener"><img loading="lazy" width="1240" height="1754" src="assets/pages/${String(p).padStart(2, '0')}.webp" alt="필기노트 합본 ${p}쪽"></a><figcaption>합본 ${p}쪽. 누르면 크게 볼 수 있어요.</figcaption></figure>`).join('')}<div class="end">${quizBtn}</div></div>`
    : `<div>${body}${en}
      <section class="check" id="check"><h2>시험 직전 30초 체크</h2><dl>${chk}</dl></section><div class="end">${quizBtn}</div></div>`}
    ${orig ? '' : `<nav class="toc" aria-label="이 노트의 단원"><b>단원</b>${n.sections.map((s, k) => `<a href="#/note/${id}/s${k}">${esc(s.t)}</a>`).join('')}${en ? `<a href="#/note/${id}/en">영어 읽기</a>` : ''}<a href="#/note/${id}/check">시험 직전 30초 체크</a></nav>`}
    <nav class="pn" aria-label="이전·다음 교시">${prev ? `<a href="#/note/${prev.id}"><small>이전</small>${prev.subject} ${prev.period}교시</a>` : ''}${next ? `<a href="#/note/${next.id}"><small>다음</small>${next.subject} ${next.period}교시</a>` : ''}</nav></article>`;
  main.querySelectorAll('.seg button').forEach(b => b.onclick = () => { location.hash = `#/note/${id}${b.dataset.v ? '/' + b.dataset.v : ''}`; });
  if (sec) { const el = document.getElementById(sec); if (el) el.scrollIntoView(); }
}

/* ---------- 문제 ---------- */
function pick() {
  main.innerHTML = `<h1>어떤 문제를 풀까요?</h1><div class="row" style="margin-top:20px"><a class="btn pri" href="#/quiz/all">164문항 전체</a><a class="btn" href="#/quiz/random">무작위 20문항</a><a class="btn" href="#/quiz/rest">안 푼 문제만</a></div>
    <section class="시험 cpick"><h2>국가시험 과목 ${EQUIZ.length}문항</h2><p class="small mute">출제범위에 맞추어 새로 지은 다섯 보기 연습 문제예요. 실제 기출문제가 아니에요.</p><div class="pick">${EXSUB.map(([s], i) => `<section class="${s}"><h2>${s}</h2>${EXUNIT.filter(u => u.s === i).map(u => { const x = stat(u.q); return `<a class="unit" href="#/quiz/${u.id}"><b>${esc(u.n)}</b><span>${x.done ? `${x.ok}/${x.all} 정답` : `${x.all}문항`}</span></a>`; }).join('')}<a class="unit" href="#/quiz/x${i}"><b>${s} 전체</b><span>${EXUNIT.filter(u => u.s === i).length * 8}문항</span></a></section>`).join('')}</div></section>
    <div class="pick">${SUBJ.map(s => { const ns = NOTES.filter(n => n.subject === s && n.quiz); return `<section class="${s}"><h2>${s}</h2>${ns.map(n => { const x = stat(qs(n)); return `<a class="unit" href="#/quiz/${n.id}"><b>${esc(n.title)}</b><span>${x.done ? `${x.ok}/${x.all} 정답` : `${x.all}문항`}</span></a>`; }).join('')}<a class="unit" href="#/quiz/${s}"><b>${s} 전체</b><span>${ns.flatMap(qs).length}문항</span></a></section>`; }).join('')}</div>
    <section class="도구 cpick"><h2>간호 도구 ${TQUIZ.length}문항</h2><div class="pick"><a class="unit" href="#/quiz/tools20"><b>도구 무작위</b><span>20문항</span></a><a class="unit" href="#/quiz/tools"><b>도구 전체</b><span>${TQUIZ.length}문항</span></a></div></section>
    <section class="만화 cpick"><h2>만화 의학용어 ${CQUIZ.length}문항</h2><div class="pick">${PARTS.map(([t], i) => { const x = stat(CQUIZ.filter(q => COMICS[q.ep - 1].part === i)); return `<a class="unit" href="#/quiz/p${i + 1}"><b>${i + 1}부. ${t}</b><span>${x.done ? `${x.ok}/${x.all} 정답` : `${x.all}문항`}</span></a>`; }).join('')}<a class="unit" href="#/quiz/comic"><b>만화 문제 전체</b><span>${CQUIZ.length}문항</span></a><a class="unit" href="#/quiz/comic20"><b>만화 무작위</b><span>20문항</span></a></div></section>`;
}
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let run = null;
function start(k) {
  let list, name;
  if (k === 'all') [list, name] = [QUIZ, '전체 문제'];
  else if (k === 'random') [list, name] = [shuffle(QUIZ).slice(0, 20), '무작위 20문항'];
  else if (k === 'rest') [list, name] = [QUIZ.filter(q => !st.ans[q.n]), '안 푼 문제'];
  else if (k === 'wrong') [list, name] = [ALLQ.filter(q => st.wrong.includes(q.n)), '오답 다시 풀기'];
  else if (k === 'tools') [list, name] = [TQUIZ, '도구 문제 전체'];
  else if (k === 'tools20') [list, name] = [shuffle(TQUIZ).slice(0, 20), '도구 무작위 20문항'];
  else if (/^x[0-3]$/.test(k)) [list, name] = [EXUNIT.filter(u => u.s === +k[1]).flatMap(u => u.q), EXSUB[k[1]][0]];
  else if (EXUNIT.some(u => u.id === k)) [list, name] = [EXUNIT.find(u => u.id === k).q, EXUNIT.find(u => u.id === k).n];
  else if (k === 'comic') [list, name] = [CQUIZ, '만화 문제 전체'];
  else if (k === 'comic20') [list, name] = [shuffle(CQUIZ).slice(0, 20), '만화 무작위 20문항'];
  else if (/^p[1-8]$/.test(k)) [list, name] = [CQUIZ.filter(q => COMICS[q.ep - 1].part === k[1] - 1), `만화 ${k[1]}부`];
  else if (/^c\d+$/.test(k) && COMICS[k.slice(1) - 1]) [list, name] = [epq(+k.slice(1)), `만화 ${k.slice(1)}화`];
  else if (SUBJ.includes(k)) [list, name] = [NOTES.filter(n => n.subject === k).flatMap(qs), k];
  else if (byId[k] && byId[k].quiz) [list, name] = [qs(byId[k]), `${byId[k].subject} ${byId[k].period}교시`];
  else return pick();
  if (!list.length) { main.innerHTML = `<div class="empty"><h1>${k === 'wrong' ? '틀린 문제가 없어요' : '모든 문제를 풀었어요'}</h1><p>다른 범위를 골라 다시 풀어 볼 수 있습니다.</p><a class="btn pri" href="#/quiz">문제 고르기</a></div>`; return; }
  run = { key: k, name, list, i: 0, got: {} }; ask();
}
function ask(focus) {
  const q = run.list[run.i], n = src(q), c = run.got[q.n], last = run.i === run.list.length - 1;
  main.innerHTML = `<div class="qz ${n.cls}"><div class="qtop"><span>${run.name}</span><span>${run.i + 1} / ${run.list.length}</span></div><div class="prog"><i style="width:${100 * (run.i + (c ? 1 : 0)) / run.list.length}%"></i></div>
    <h1 class="q" tabindex="-1"><small>${n.no}</small>${esc(q.q)}</h1>${J.pic(q)}
    <div class="opts">${q.o.map((o, k) => { const v = k + 1, cl = c ? (v === q.a ? 'r' : v === c ? 'w' : '') : ''; return `<button data-c="${v}" class="${cl}"${c ? ' disabled' : ''}><i>${v}</i><span>${esc(o)}</span>${cl ? `<em>${cl === 'r' ? '정답' : '내 답'}</em>` : ''}</button>`; }).join('')}</div>
    <div aria-live="polite">${c ? `<div class="exp"><b class="${c === q.a ? 'o' : 'x'}">${c === q.a ? '맞았어요' : `틀렸어요. 정답은 ${q.a}번입니다.`}</b>${rich(q.e)}${readLine(q)}<br><a href="${n.href}">${n.go}</a></div>` : ''}</div>
    <div class="row qnav">${run.i ? '<button class="btn" id="pv">이전</button>' : ''}<button class="btn ${c ? 'pri in' : ''}" id="nx">${last ? '결과 보기' : c ? '다음 문제' : '건너뛰기'}</button></div></div>`;
  main.querySelectorAll('.opts button').forEach(b => b.onclick = () => choose(+b.dataset.c));
  $('#nx').onclick = go; if (run.i) $('#pv').onclick = () => { run.i--; ask(true); };
  if (c) $('#nx').focus({ preventScroll: true }); else if (focus) { scrollTo(0, 0); $('.q').focus({ preventScroll: true }); }
}
function choose(c) {
  const q = run.list[run.i]; if (run.got[q.n] || c > q.o.length) return;
  run.got[q.n] = c; J.record(q, c); ask();
}
function go() { if (run.i < run.list.length - 1) { run.i++; ask(true); } else result(); }
const wrongItem = (q, c) => { const n = src(q); return `<div class="wrong ${n.cls}"><h2 class="q"><small>${n.no}</small>${esc(q.q)}</h2>${c && c !== q.a ? `<p class="y">내 답 ${c}번. ${esc(q.o[c - 1])}</p>` : ''}<p class="a">정답 ${q.a}번. ${esc(q.o[q.a - 1])}</p><p>${rich(q.e)}</p>${readLine(q)}</div>`; };
function result() {
  const done = run.list.filter(q => run.got[q.n]), bad = done.filter(q => run.got[q.n] !== q.a), ok = done.length - bad.length, r = run, skip = r.list.length - done.length;
  run = null;
  main.innerHTML = `<div class="qz"><p class="mute">${r.name} 결과</p><p class="score">${ok}<span class="mute" style="font-size:.45em;letter-spacing:0"> / ${r.list.length}</span></p><p>${bad.length ? `${bad.length}문항을 틀렸어요. 오답노트에 담아 두었습니다.` : done.length ? '푼 문제를 모두 맞혔어요.' : '푼 문제가 없습니다.'}${skip ? ` 건너뛴 문제는 ${skip}개입니다.` : ''}</p>
    <div class="row" style="margin:22px 0 34px">${bad.length ? '<a class="btn pri" href="#/quiz/wrong">오답 다시 풀기</a>' : ''}<button class="btn" id="again">같은 범위 다시</button>${/^c\d/.test(r.key) && COMICS[r.key.slice(1)] ? `<a class="btn" href="#/comic/${+r.key.slice(1) + 1}">다음 화 보기</a>` : ''}<a class="btn" href="#/quiz">다른 문제</a></div>${bad.map(q => wrongItem(q, r.got[q.n])).join('')}</div>`;
  $('#again').onclick = () => { start(r.key); scrollTo(0, 0); }; scrollTo(0, 0);
}

/* ---------- 검색 ---------- */
const flat = x => Array.isArray(x) ? x.map(flat).join(' · ') : x;
const INDEX = [
  ...TOOLS.map(t => ({ s: '도구', h: `#/tool/${t.id}`, k: '도구 사용설명', t: t.n, x: [t.u, '준비물: ' + t.p.join(', '), ...t.parts.map(p => `${p[2]}: ${p[3]}`), ...t.s.map(x => x.join(': ')), ...t.w.map(w => `${w[0]}. ${w[2]}`)].join(' · ') })),
  ...NOTES.flatMap(n => [{ s: n.subject, h: `#/note/${n.id}`, k: `${n.subject} ${n.period}교시 노트`, t: n.title, x: [n.core, ...n.en.map(e => `${e[0]}(${e[1]}) ${e[2]}`)].join(' · ') },
    ...n.sections.map((s, i) => ({ s: n.subject, h: `#/note/${n.id}/s${i}`, k: `${n.subject} ${n.period}교시 노트`, t: s.t, x: [s.sub, ...s.b.map(b => flat(b[1]))].filter(Boolean).join(' · ') }))]),
  ...TERMS.map(t => ({ s: '만화', h: `#/comic/${t[5][0]}`, k: `의학용어, 만화 ${t[5][0]}화`, t: `${t[0]}(${t[1]}) = ${t[2]}`, x: t[3] ? `${t[3]} ${t[4]}` : '' })),
  ...[...QUIZ, ...CQUIZ, ...EQUIZ].map(q => { const n = src(q); return { s: n.cls, h: `#/q/${q.n}`, k: q.ep || q.unit ? n.no : `${n.cls} ${q.n}번 문제`, t: q.q, x: `${q.o.join(' · ')} · ${q.e}` }; })
].map(e => ({ ...e, l: (e.t + ' ' + e.x).toLowerCase() }));
function hl(s, ws) { const re = new RegExp(`(${ws.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi'); return s.split(re).map((p, i) => i % 2 ? `<mark>${esc(p)}</mark>` : esc(p)).join(''); }
let lastQ = '';
function search() {
  main.innerHTML = `<div class="qz"><h1>도구, 노트, 문제 검색</h1><label class="sf"><input id="sq" type="search" placeholder="예: 썩션, 멸균, 황달" aria-label="검색어" autocomplete="off"></label><div id="hits" aria-live="polite"></div></div>`;
  const box = $('#sq'), out = $('#hits');
  const show = () => {
    lastQ = box.value; const ws = lastQ.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!ws.length) { out.innerHTML = `<p class="mute">도구 24가지, 노트 21교시, 만화 용어, 문제에서 찾습니다.</p>`; return; }
    const hit = INDEX.filter(e => ws.every(w => e.l.includes(w))).sort((a, b) => ws.some(w => b.t.toLowerCase().includes(w)) - ws.some(w => a.t.toLowerCase().includes(w)));
    out.innerHTML = `<p class="mute">${hit.length ? `${hit.length}건${hit.length > 60 ? ', 앞의 60건만 보여 드려요' : ''}` : '찾는 내용이 없습니다. 더 짧은 낱말로 찾아보세요.'}</p>` + hit.slice(0, 60).map(e => {
      const at = Math.max(0, ...ws.map(w => e.x.toLowerCase().indexOf(w))), a = Math.max(0, at - 36);
      return `<a class="hit ${e.s}" href="${e.h}"><small>${e.k}</small><b>${hl(e.t, ws)}</b><br><span class="mute small">${a ? '…' : ''}${hl(e.x.slice(a, a + 130), ws)}${e.x.length > a + 130 ? '…' : ''}</span></a>`;
    }).join('');
  };
  box.value = lastQ; box.oninput = show; show(); box.focus({ preventScroll: true });
}

/* ---------- 이동 ---------- */
let cur = '';
function route() {
  const [, a = '', b = '', c = ''] = decodeURIComponent(location.hash).split('/');
  const page = [a, b, c === 'original'].join('/'), same = page === cur && a === 'note'; cur = page; run = null;
  if (same) { const el = c && document.getElementById(c); if (el) el.scrollIntoView(); else scrollTo(0, 0); return; }
  if (!/^(s\d+|en|check)$/.test(c)) scrollTo(0, 0);
  let nav = 'tool', title = '';
  if (a === 'tools') { J.home(); title = '간호 도구 사용설명'; }
  else if (a === 'live') { nav = 'live'; V.room(b, c); title = '생존 방'; }
  else if (a === 'tool') { J.room(b, c); title = TBY[b] ? TBY[b].n : ''; }
  else if (a === 'escape') { nav = 'live';  E.route(b); title = '방탈출: 야간 근무'; }
  else if (a === 'level') { J.level(); title = '내 실력 알아보기'; }
  else if (a === 'table') { nav = 'home'; title = '시간표'; home(); }
  else if (a === 'note') { nav = 'home'; note(b, c, /^(s\d+|en|check)$/.test(c) && c); title = byId[b] ? `${byId[b].subject} ${byId[b].period}교시` : ''; }
  else if (a === 'quiz') { nav = 'quiz'; title = '문제 풀기'; b ? start(b) : pick(); }
  else if (a === 'q' && ALLQ.some(q => q.n === +b)) { const q = ALLQ.find(q => q.n === +b), n = src(q); nav = 'quiz'; title = n.no; run = { key: n.key, name: '문제 하나', list: [q], i: 0, got: {} }; ask(); }
  else if (a === 'comic') { nav = 'comic'; title = b === 'terms' ? '용어 사전' : COMICS[b - 1] ? `${+b}화. ${COMICS[b - 1].t}` : '만화'; b === 'terms' ? terms() : b ? comic(+b) : comics(); }
  else if (a === 'review') { nav = 'review'; title = '오답노트'; J.book(); }
  else if (a === 'search') { nav = 'search'; title = '검색'; search(); }
  else { nav = 'live'; V.home(); }
  document.title = (title ? title + ' | ' : '') + '간호조무사로 살아남기';
  document.querySelectorAll('[data-nav]').forEach(x => x.dataset.nav === nav ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
}
addEventListener('hashchange', route);
addEventListener('keydown', e => {
  if (!run || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (/^[1-5]$/.test(e.key)) choose(+e.key);
  else if (e.key === 'ArrowRight') go();
  else if (e.key === 'ArrowLeft' && run.i) { run.i--; ask(true); }
});
$('.skip').onclick = e => { e.preventDefault(); main.focus(); };
route();
