# USMLE Mock Test Platform — Gap Analysis vs NBME CBSSA + Plan

Researched: NBME Comprehensive Basic Science Self-Assessment (CBSSA) page, plus the
sample Examinee Performance Report (PDF), the INSIGHTS Sample Rationale (PDF), and the
"Gauging Readiness for USMLE Step 1" guide.

---

## 1. What CBSSA gives its users (source: nbme.org + sample reports)

### The exam
- 7 separate fixed forms (Forms 26–32), 40 questions × 7 blocks, 75 min/block.
- NBME exam-driver interface: Question Status rail, mark, strikeout, notes,
  calculator, lab values, settings (resize text, dark theme), End Block warning.
- **Pause / Resume** — pauses the timer, closes the session; resume lands on the
  same block/question.
- **2-year access** to the interactive score report and item review.

### Examinee Performance Report (score report)
1. **Total Equated Percent Correct (EPC) score** — 0–100 scale, equated to a
   national cohort (2023 LCME-accredited first-takers).
2. **Likely score range** — your EPC ± 4 points (score would fall here 2/3 of the time).
3. **Step 1 low-pass (LP) range** overlay on a 0–100 distribution strip
   (0-10, 11-20 … 91-100), with a marker for your score.
4. **Estimated probability of passing Step 1** (1–99%, "if you test within a week").
5. **Performance by Physician Task** — 3 rows, each with:
   your EPC, comparison-group average EPC, Lower/Same/Higher (statistical
   comparison), % of questions on the exam.
6. **Performance by System** — 9 categories (Reproductive/Endocrine; Respiratory &
   Renal/Urinary; Behavioral Health & Nervous System/Special Senses; Blood &
   Lymphoreticular/Immune; Multisystem; Musculoskeletal/Skin; Cardiovascular;
   Gastrointestinal; Biostatistics & Epidemiology/Population Health).
7. **Performance by Discipline** — 9 categories (Pathology; Physiology; Microbiology
   & Immunology; Pharmacology; Biochemistry & Nutrition; Gross Anatomy & Embryology;
   Behavioral Sciences; Histology & Cell Biology; Genetics).
8. Interpretation text for every number.

### Longitudinal report (up to 6 attempts)
- Overall performance history table: date, form, total EPC.
- Longitudinal graph: EPC dots + precision (vertical) lines; comparison-group
  average line; low-pass shaded band.
- Same longitudinal graph for every content area (Physician Task / System / Discipline).

### INSIGHTS (interactive score report)
- Question-level feedback: **time spent per question**, your answer vs. correct
  answer, **answer rationales** (why correct is correct, why each distractor is wrong,
  educational objective).
- Performance by content area across attempts, trends across forms.
- All results in one place.

---

## 2. Where our app stands today

| Area | State |
|---|---|
| Exam UI | NBME replica done (top bar, status rail, options + strikeout, mark, notes, calculator, lab values, settings/dark/zoom, End Block warning, lock) |
| Question bank | 844 official USMLE sample questions (2020–2026), 40-question random block |
| Timer | 75-min countdown; auto-finish at 0 |
| Scoring | raw % + bySystem / byDiscipline counts (localStorage) |
| Dashboard | latest attempt, % correct, previous attempt list (numbers only) |
| Persistence | localStorage only; no accounts, no server sync |
| Content tags | **all `system_tag: "Step 1/2/3"`, `discipline_tag: "General"`** → breakdown is meaningless |
| Explanations | empty for all 844 questions |
| Flows | single 40-question block only; no pause/resume; no review screen |

### Gaps (features CBSSA has that we don't)
1. **Content taxonomy per question** — system / discipline / physician task.
2. **Equated-percent-correct score + likely score range + low-pass band +
   probability of passing** instead of a raw %.
3. **Content-area score report** — per-area EPC, comparison-group average,
   Lower/Same/Higher, % of questions.
4. **Longitudinal report** — multi-attempt history + graph, per-area graphs.
5. **Question-level review** — per-question time, your answer, correct answer,
   rationale, educational objective.
6. **Pause/Resume + session recovery** (block state saved; timer stops).
7. **Multi-block full exam flow** (7 blocks, block breaks) — currently one block.
8. **Per-question time tracking**.
9. **Server persistence** (attempts, answers, timings) instead of localStorage.
10. **Answer rationales** for the question bank.
11. Same features for Step 2 CK / Step 3 (CCSSA equivalents) — later.

---

## 3. Plan — remaining phases

### Phase 6 — Content intelligence (blocker for all analytics)
| # | Task | Notes |
|---|------|-------|
| 6.1 | Tag 844 questions: `system_tag`, `discipline_tag`, `physician_task` | keyword/LLM classifier over stem + options; use NBME's 9 systems / 9 disciplines / 3 physician tasks from the sample report |
| 6.2 | Add answer rationales (explanation, distractor notes, educational objective) | needs content work; can flag low-confidence for review |

### Phase 7 — Full exam flow
| # | Task | Notes |
|---|------|-------|
| 7.1 | 7-block × 40-question exam (280 Q) with block breaks | pick 280 from 844 bank; block transitions |
| 7.2 | Pause / Resume + session recovery | save block state; timer stops on pause, resumes on resume |
| 7.3 | Per-question time tracking | ms per item, stored with answer |
| 7.4 | Question-level review screen | after End Block: your answer, correct, time, rationale |

### Phase 8 — Score report (CBSSA-style)
| # | Task | Notes |
|---|------|-------|
| 8.1 | EPC score model + likely range (±4) + low-pass band + pass probability | calibrated to 0–100 strip; labelled "estimate" |
| 8.2 | Content-area report — Physician Task, System, Discipline: EPC, comparison average, Lower/Same/Higher, % of questions | uses phase 6 tags + stored reference averages |
| 8.3 | Longitudinal report + graphs | attempt history, per-area trend, precision lines |

### Phase 9 — Persistence & deployment
| # | Task | Notes |
|---|------|-------|
| 9.1 | Supabase persistence (attempts, answers, timings) | replaces localStorage |
| 9.2 | Shared-password auth | re-enable |
| 9.3 | Deploy to Vercel | env vars, verify build |

### Phase 10 — QA
| # | Task | Notes |
|---|------|-------|
| 10.1 | Test suite for scoring, pause/resume, report math | |
| 10.2 | Accessibility + keyboard pass | |

---

## 4. Suggested order

6.1 → 7.3 → 8.1 → 8.2 → 8.3 → 7.1 → 7.2 → 7.4 → 6.2 → 9.1 → 9.2 → 9.3 → 10.x

The analytics (8.x) are what makes the platform "CBSSA-like" — they only work once
6.1 (content tags) is done. Pause/resume + per-question timing (7.2/7.3) are small
and unblock review (7.4).
