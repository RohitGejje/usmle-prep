#!/usr/bin/env python3
"""Build questions.jsonl from the official USMLE sample-question booklets.

Sources live in sources/usmle/*.txt — text extracted with `pdftotext -layout`
from the public-release PDFs on usmle.org (Step 1, Step 2 CK, Step 3 sample
questions, 2020-2026 editions).

Usage:  python scripts/build_question_bank.py
Output: questions.jsonl  (one JSON question per line, validated by
        scripts/build-questions.js before `npm run dev` / `npm run build`)
"""
import glob
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)

from parse_usmle import load  # noqa: E402

SRC_DIR = os.path.join(ROOT, 'sources', 'usmle')
OUT = os.path.join(ROOT, 'questions.jsonl')

STEP_NAMES = {'step1': 'Step 1', 'step2ck': 'Step 2 CK', 'step3': 'Step 3'}
STEP_ORDER = ['step1', 'step2ck', 'step3']

EDITION_RE = re.compile(r'(\w+) (\d{4})')


def edition_key(edition):
    months = {m: i + 1 for i, m in enumerate(
        ['January', 'February', 'March', 'April', 'May', 'June',
         'July', 'August', 'September', 'October', 'November', 'December'])}
    m = EDITION_RE.search(edition or '')
    if not m:
        return (0, 0)
    return (int(m.group(2)), months.get(m.group(1), 0))


def file_kind(name):
    if 'step1' in name:
        return 'step1'
    if 'step2' in name:
        return 'step2ck'
    return 'step3'


def norm_key(stem):
    return re.sub(r'\W+', ' ', stem.lower()).strip()[:200]


def strip_number(stem):
    return re.sub(r'^\s*\d{1,3}\.\s*', '', stem).strip()


def main():
    files = sorted(glob.glob(os.path.join(SRC_DIR, '*.txt')))
    if not files:
        sys.exit('No source .txt files in sources/usmle/')

    # key -> chosen record (latest edition wins); number prefix differs across editions
    best = {}
    for path in files:
        kind = file_kind(os.path.basename(path))
        for q in load(path, kind):
            key = (kind, norm_key(strip_number(q['stem'])))
            prev = best.get(key)
            if prev is None or edition_key(q['edition']) > edition_key(prev['edition']):
                best[key] = q

    # group by step, order by question number within edition
    per_step = {k: [] for k in STEP_ORDER}
    for (kind, _), q in best.items():
        per_step[kind].append(q)

    out = []
    for kind in STEP_ORDER:
        qs = sorted(per_step[kind], key=lambda x: (edition_key(x['edition']), x['num']))
        for i, q in enumerate(qs, start=1):
            stem = strip_number(q['stem'])
            opts = {k: v.strip() for k, v in q['options'].items() if v.strip()}
            if len(opts) < 4 or q['answer'] not in opts:
                continue
            out.append({
                'id': f'{kind}-{i:04d}',
                'question_number': q['num'],
                'form_id': f'{kind}-{edition_key(q["edition"])[0]}-{edition_key(q["edition"])[1]:02d}',
                'step': STEP_NAMES[kind],
                'edition': q['edition'],
                'source': f'USMLE {STEP_NAMES[kind]} Sample Questions ({q["edition"]})',
                'stem': stem,
                'options': opts,
                'correct_answer': q['answer'],
                'explanation': '',
                'system_tag': STEP_NAMES[kind],
                'discipline_tag': 'General',
                'difficulty': 'Medium',
            })

    with open(OUT, 'w', encoding='utf-8') as f:
        for q in out:
            f.write(json.dumps(q, ensure_ascii=False) + '\n')

    print(f'Wrote {OUT}: {len(out)} questions')
    from collections import Counter
    c = Counter(q['step'] for q in out)
    for k in STEP_ORDER:
        print(f'  {STEP_NAMES[k]}: {c.get(STEP_NAMES[k], 0)}')


if __name__ == '__main__':
    main()
