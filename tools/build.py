#!/usr/bin/env python3
"""content/ 의 원고(notes/*.txt, quiz.json)를 읽어 assets/data.js 를 만듭니다.

원고 기호:  @ 머리글   ^ 한 줄 핵심   # 단원 | 부제   - 항목   ! 주의   " 교재 문장
            * 카드 제목 :: 내용   | 표   > 흐름   + 메모   ? 질문 :: 답   % 30초 체크 :: 내용
"""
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

dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
(ROOT / 'assets/data.js').write_text(
    f'// tools/build.py 가 만든 파일입니다. content/ 를 고친 뒤 다시 만드세요.\nconst NOTES={dump(notes)};\nconst QUIZ={dump(quiz)};\n',
    encoding='utf-8')
print(f'노트 {len(notes)}교시 · 문항 {len(quiz)}개')
