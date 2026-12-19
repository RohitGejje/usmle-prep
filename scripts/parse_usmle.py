#!/usr/bin/env python3
"""Parse official USMLE sample-question booklets (Step 1 / Step 2 CK / Step 3)
into the app's questions.jsonl schema.

Sources: usmle.org sample test question PDFs (public release booklets).
"""
import re, json, sys, unicodedata

def norm_ws(s):
    s = s.replace('\u00ad', '').replace('\u2019', "'").replace('\u2018', "'")
    s = s.replace('\u201c', '"').replace('\u201d', '"')
    s = s.replace('\u2013', '-').replace('\u2014', '-').replace('\ufffd', "'")
    s = s.replace('\u00a0', ' ')
    return re.sub(r'[ \t]+', ' ', s).strip()

def strip_page_furniture(text, step_markers):
    out = []
    for ln in text.splitlines():
        s = ln.strip()
        if re.fullmatch(r'\d{1,3}', s):
            continue
        if s.startswith('\x0c'):
            s = s.lstrip('\x0c').strip()
            if not s:
                continue
        if any(m in s.upper() for m in step_markers):
            continue
        if re.match(r'^BLOCK \d+,?\s*(ITEMS|:)', s.upper()):
            continue
        if 'THIS IS THE END OF BLOCK' in s.upper() or 'ANY REMAINING TIME MAY BE USED' in s.upper():
            continue
        if 'ALL ITEMS REQUIRE SELECTION' in s.upper():
            continue
        if s.upper().strip(' .') == 'END OF SET':
            continue
        if re.match(r'^(Block \d+|Items \d+-\d+; Time)', s):
            continue
        out.append(ln)
    return '\n'.join(out)

def split_options(text):
    """Split stem and (A)-(H) options from a question block."""
    text = norm_ws(text.replace('\n', ' '))
    matches = list(re.finditer(r'\(([A-H])\)\s', text))
    if not matches:
        return text.strip(), {}
    stem = text[:matches[0].start()].strip()
    opts = {}
    for i, m in enumerate(matches):
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        opts[m.group(1)] = text[m.end():end].strip(' .;')
    return stem, opts

def parse_booklet(text, kind):
    """Return {num: {'stem','options'}} plus answer key dict {num: 'A'}.

    kind: 'step1' | 'step2ck' | 'step3'
    """
    if kind == 'step1':
        st = text.index('USMLE STEP 1 SAMPLE TEST QUESTIONS\n')
        m = re.search(r'BLOCK 1, ITEMS 1-\d+', text[st:])
        if m:
            st = st + m.start()
        en = text.index('ANSWER FORM FOR USMLE STEP 1 SAMPLE TEST QUESTIONS', st)
        key_marker = 'ANSWER KEY FOR USMLE STEP 1 SAMPLE TEST QUESTIONS'
    elif kind == 'step2ck':
        m = re.search(r'USMLE STEP 2 CK SAMPLE TEST QUESTIONS\s*\n\s*BLOCK 1, ITEMS 1-\d+', text)
        st = m.start() if m else text.index('USMLE STEP 2 CK SAMPLE TEST QUESTIONS\n')
        en = text.index('ANSWER FORM FOR USMLE STEP 2 CK SAMPLE TEST QUESTIONS', st)
        key_marker = 'Answer Key for USMLE Step 2 CK Sample Test Questions'
    else:  # step3
        st = text.index('USMLE STEP 3 SAMPLE TEST QUESTIONS\n', 20000)
        en = text.rfind('Answer Key for USMLE Step 3 Sample Questions')
        key_marker = 'Answer Key for USMLE Step 3 Sample Questions'

    body = strip_page_furniture(text[st:en], [
        'USMLE STEP 1 SAMPLE TEST QUESTIONS',
        'USMLE STEP 2 CK SAMPLE TEST QUESTIONS',
        'USMLE STEP 3 SAMPLE TEST QUESTIONS',
        'USMLE LABORATORY VALUES',
    ])

    # cut everything before the first actual question line
    lines = body.splitlines()
    starts = []
    for i, ln in enumerate(lines):
        s = ln.strip()
        m = re.match(r'^(\d{1,3})\.\s*(.*)$', s)
        if not m:
            continue
        num = int(m.group(1))
        rest = m.group(2)
        if not rest.strip():
            continue
        if num > 400:
            continue
        if not (rest[:1].isupper() or rest[:1] in '"\''):
            continue
        starts.append((num, i))

    # keep only one sequential pass: first occurrence of each number in order
    seen = set()
    ordered = []
    for num, i in starts:
        if num in seen:
            continue
        if ordered and num != ordered[-1][0] + 1:
            # allow gaps only for step3 abstract-starts; accept numbering sequence
            if num != 1 and not ordered:
                continue
            if num < ordered[-1][0]:
                continue
            if num > ordered[-1][0] + 1:
                continue
        seen.add(num)
        ordered.append((num, i))

    qblocks = {}
    for j, (num, i) in enumerate(ordered):
        end = ordered[j + 1][1] if j + 1 < len(ordered) else len(lines)
        qblocks[num] = '\n'.join(lines[i:end])

    # answer key
    kidx = text.rfind(key_marker)
    key_text = text[kidx:]
    pairs = re.findall(r'(\d{1,3})\s*\.\s*([A-H])\b', key_text)
    keys = {int(n): a for n, a in pairs}
    return qblocks, keys

def load(path, kind):
    text = open(path, encoding='utf-8', errors='replace').read()
    qblocks, keys = parse_booklet(text, kind)
    m = re.search(r'updated ([A-Za-z]+ \d{4})', text)
    edition = m.group(1) if m else 'unknown'
    out = []
    for num, block in sorted(qblocks.items()):
        stem, opts = split_options(block)
        if len(opts) < 4:
            continue
        ans = keys.get(num)
        if not ans or ans not in opts:
            continue
        out.append({
            'num': num, 'stem': stem, 'options': opts, 'answer': ans, 'edition': edition,
        })
    return out

if __name__ == '__main__':
    import glob, os
    for f in sys.argv[1:]:
        print(f)
