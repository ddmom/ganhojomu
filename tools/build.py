#!/usr/bin/env python3
"""content/ 의 원고(notes/*.txt, quiz.json)를 읽어 assets/data.js 를 만듭니다.

원고 기호:  @ 머리글   ^ 한 줄 핵심   # 단원 | 부제   - 항목   ! 주의   " 교재 문장
            * 카드 제목 :: 내용   | 표   > 흐름   + 메모   ? 질문 :: 답   % 30초 체크 :: 내용
"""
import hashlib
import sys
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
KIND = {'-': 'li', '!': 'warn', '"': 'quote', '*': 'card', '|': 'table', '>': 'flow', '+': 'memo', '?': 'qa'}


def pair(s, where):
    a, sep, b = s.partition(' :: ')
    if not sep:
        raise SystemExit(f'{where}: " :: " 가 없습니다')
    return [a.strip(), b.strip()]


def parse(path):
    note = {'id': path.stem, 'sections': [], 'check': []}
    for no, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
        if not line.strip():
            continue
        mark, body, where = line[0], line[1:].strip(), f'{path.name}:{no}'
        if mark == '@':
            subj, period, date, title, pages, quiz = [x.strip() for x in line[1:].split('|')]
            a, b = map(int, pages.split('-'))
            note.update(subject=subj, period=int(period[0]), date=date, title=title, pages=[a, b],
                        quiz=list(map(int, quiz.split('-'))) if quiz else None)
        elif mark == '^':
            note['core'] = body
        elif mark == '#':
            t, _, sub = body.partition(' | ')
            note['sections'].append({'t': t, 'sub': sub, 'b': []})
        elif mark == '%':
            note['check'].append(pair(body, where))
        elif mark in KIND:
            blocks, kind = note['sections'][-1]['b'], KIND[mark]
            if kind in ('card', 'qa'):
                item = pair(body, where)
            elif kind == 'table':
                item = [c.strip() for c in body.split(' | ')]
                if len(item) == 1 or line.rstrip().endswith(' |'):
                    item = [c.strip() for c in re.split(r' \|(?: |$)', body)]
            elif kind == 'flow':
                item = [c.strip() for c in body.split(' > ')]
            else:
                item = body
            # 표의 머리행이 다시 나오면 새 표
            fresh = kind in ('quote', 'memo', 'flow') or not blocks or blocks[-1][0] != kind
            if fresh:
                blocks.append([kind, []])
            rows = blocks[-1][1]
            if kind == 'table' and rows and len(rows[0]) != len(item):
                raise SystemExit(f'{where}: 표의 칸 수가 {len(rows[0])}≠{len(item)}')
            rows.append(item)
        else:
            raise SystemExit(f'{where}: 알 수 없는 기호 {mark!r}')
    return note


notes = [parse(p) for p in sorted((ROOT / 'content/notes').glob('*.txt'))]
quiz = json.loads((ROOT / 'content/quiz.json').read_text(encoding='utf-8'))

assert len(notes) == 21 and [q['n'] for q in quiz] == list(range(1, 165))
assert all(len(q['o']) == 4 and 1 <= q['a'] <= 4 and q['e'] for q in quiz)
covered = [n for x in notes if x['quiz'] for n in range(x['quiz'][0], x['quiz'][1] + 1)]
assert covered == list(range(1, 165)), '문항 범위가 겹치거나 빠졌습니다'
pages = [p for x in notes for p in range(x['pages'][0], x['pages'][1] + 1)]
assert pages == list(range(3, 64)), '쪽 범위가 겹치거나 빠졌습니다'

# ---- 만화 ----
rows = lambda f: [x.strip() for x in (ROOT / 'content/comic' / f).read_text(encoding='utf-8').splitlines() if x.strip() and not x.startswith('# ')]
cells = lambda x, n: (lambda c: c if len(c) == n and all(c) else sys.exit(f'칸 수가 {n}이 아님: {x}'))([v.strip() for v in x.split(' | ')])
parts, comics = [], []
for x in rows('episodes.txt'):
    if x.startswith('= '):
        parts.append(cells(x[2:], 2))
    else:
        n, t, k = cells(x, 3)
        comics.append({'n': int(n), 'part': len(parts) - 1, 't': t, 'k': k})
# [용어, 독음, 뜻, 원말, 원말 독음, 나오는 화]
terms = [[t, r, m, '' if f == '-' else f, '' if fr == '-' else fr, list(map(int, e.split()))] for t, r, m, f, fr, e in (cells(x, 6) for x in rows('terms.txt'))]
assert all(bool(t[3]) == bool(t[4]) for t in terms), '원말에 독음이 없습니다'
cquiz, seq = [], {}
for x in rows('quiz.txt'):
    ep, q, *opts, why = cells(x, 7)
    ep = int(ep)
    seq[ep] = k = seq.get(ep, 0) + 1
    # 질문 글자로 순서를 정하므로 다시 만들어도 보기 순서가 같습니다.
    o = sorted(opts, key=lambda v: hashlib.md5((q + v).encode()).hexdigest())
    assert len(set(opts)) == 4, x
    cquiz.append({'n': 1000 + ep * 10 + k, 'ep': ep, 'k': k, 'q': q, 'o': o, 'a': o.index(opts[0]) + 1, 'e': why})
assert [c['n'] for c in comics] == list(range(1, 101)) and seq == {n: 2 for n in range(1, 101)}
assert {e for t in terms for e in t[5]} == set(range(1, 101))

# ---- 필기노트에 나오는 영어의 독음 ----
# 노트마다 실제로 나오는 말만 [표기, 독음, 뜻, 원말, 원말 독음, 본문 표시] 로 담습니다.
LETTER = 'A-Za-z'
word = lambda w: re.compile(f'(?<![{LETTER}]){re.escape(w)}(?![{LETTER}])')
english = [[v.strip() for v in x.split(' | ')] for x in (ROOT / 'content/english.txt').read_text(encoding='utf-8').splitlines() if x.strip() and not x.startswith('# ')]
assert all(len(e) == 7 and all(e) for e in english)
flat = lambda x: x if isinstance(x, str) else '\n'.join(map(flat, x)) if isinstance(x, list) else ''
used = set()
for note in notes:
    own = '\n'.join([note['title'], note['core'], flat([[s['t'], s['sub'], *[b[1] for b in s['b']]] for s in note['sections']]), flat(note['check'])])
    text = own + '\n' + '\n'.join('\n'.join([q['q'], *q['o'], q['e']]) for q in quiz if note['quiz'] and note['quiz'][0] <= q['n'] <= note['quiz'][1])
    note['en'] = []
    for i, (w, r, m, f, fr, only, inline) in enumerate(english):
        if (only == '-' or note['id'] in only.split()) and word(w).search(text):
            used.add(i)
            note['en'].append([w, r, m, '' if f == '-' else f, '' if fr == '-' else fr, inline == 'o'])
    # 독음이 빠진 영어 찾기 (O/X 표시와 A·B·C, R·P·T 낱글자는 제외)
    rest = text
    for e in sorted(note['en'], key=lambda e: -len(e[0])):
        rest = word(e[0]).sub(' ', rest)
        if e[3]:
            rest = word(e[3]).sub(' ', rest)
    left = set(re.findall(r'[A-Za-z]+', rest)) - set('ABCOXRPT') - {'OX'}
    if left:
        sys.exit(f"{note['id']}: 독음이 없는 영어 {sorted(left)}")
assert len(used) == len(english), [english[i][0] for i in range(len(english)) if i not in used]

dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
(ROOT / 'assets/data.js').write_text(
    f'// tools/build.py 가 만든 파일입니다. content/ 를 고친 뒤 다시 만드세요.\nconst NOTES={dump(notes)};\nconst QUIZ={dump(quiz)};\n'
    f'const PARTS={dump(parts)};\nconst COMICS={dump(comics)};\nconst TERMS={dump(terms)};\nconst CQUIZ={dump(cquiz)};\n',
    encoding='utf-8')
print(f'노트 {len(notes)}교시 · 문항 {len(quiz)}개 · 만화 {len(comics)}화 · 만화 문항 {len(cquiz)}개 · 용어 {len(terms)}개')
print('정답 위치', [sum(q['a'] == i for q in cquiz) for i in (1, 2, 3, 4)], '정답이 가장 긴 문항', sum(all(len(q['o'][q['a'] - 1]) > len(o) for i, o in enumerate(q['o'], 1) if i != q['a']) for q in cquiz))
