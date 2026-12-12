# USMLE Mock Test Platform — Project State

**Project:** NBME-Authentic Mock Test Platform for USMLE Prep
**Target User:** Rahul (USMLE candidate)
**Stack:** Next.js 15, Supabase/PostgreSQL, Vercel, OpenRouter (free models)
**Repository:** `C:/Users/Rahul Gejje/usmle-prep`

---

## 🎯 Vision

A **fully free** mock test platform that replicates the **NBME CBSE/USMLE interface exactly**:
- Gray header, block timer, lab values modal, strikethrough options
- 7 blocks × 40 questions, 75 min/block
- Server-authoritative timers, session recovery
- Scoring + analytics by system/discipline
- Question ingestion from JSON/CSV/Markdown

---

## 🤖 Agent Roster (6 Bots + Lead)

| Bot | Profile | Role | Model |
|-----|---------|------|-------|
| `@usmle-lead` | `usmle-lead` | Lead Coordinator | `nvidia/nemotron-3.5-lightning:free` |
| `@usmle-db` | `usmle-db` | Database/Schema | `nvidia/nemotron-3.5-lightning:free` |
| `@usmle-ui` | `usmle-ui` | Frontend/UI | `nvidia/nemotron-3.5-lightning:free` |
| `@usmle-engine` | `usmle-engine` | Test Engine | `nvidia/nemotron-3.5-lightning:free` |
| `@usmle-ingest` | `usmle-ingest` | Data Ingestion | `nvidia/nemotron-3.5-lightning:free` |
| `@usmle-qa` | `usmle-qa` | QA/Testing | `nvidia/nemotron-3.5-lightning:free` |

**All models:** Free via OpenRouter (Nvidia Nemotron 3.5 Lightning)

---

## 📋 Phase Plan

| Phase | Focus | Primary Agents |
|-------|-------|----------------|
| **1. Foundation** | Repo, Supabase project, CI/CD, auth | Lead |
| **2. Database** | Schema, RLS, RPCs, seed data | DB |
| **3. Test Engine** | Timers, navigation, scoring, recovery | Engine |
| **4. UI** | NBME interface, components, themes | UI |
| **5. Data Ingestion** | Parsers, seeding, validation | Ingest |
| **6. Integration** | Connect all, auth, deployment | All |
| **7. QA** | Timer edge cases, load test, a11y | QA |

---

## 🗄️ Database Schema (Planned)

```sql
users (id, name, password_hash, created_at)
questions (id, stem, lead_in, options[], answer, explanation,
           system_tag, discipline_tag, difficulty, source, nbme_form)
exam_sessions (id, user_id, form_id, started_at, completed_at,
               current_block, block_start_time, status)
exam_blocks (id, session_id, block_number, questions[],
             started_at, ended_at, time_spent_seconds)
user_answers (id, session_id, block_id, question_id,
              selected_option, is_correct, time_spent, flagged)
performance_analytics (id, user_id, system_tag, discipline_tag,
                       correct, total, avg_time, last_attempted)
```

**RLS:** Per-user isolation. **RPCs:** Scoring, percentiles, analytics.

---

## 🌐 Deployment

| Env | URL |
|-----|-----|
| Production | `https://usmle-prep.vercel.app` |
| Preview | Vercel preview deployments |
| Local | `http://localhost:3000` |

**Supabase Project:** To be created (free tier)

---

## 🔐 Auth (MVP — Password Disabled)

**Password authentication disabled for now** — the website has open access, no login required.

- Single user: Rahul (implicit, no auth cookie)
- No `SHARED_PASSWORD_HASH_B64` required — access is open
- HttpOnly cookie session: **not used** (open access mode)
- Password auth can be re-added in a later phase (after Phase 3 core test flow is working)

**Implications:**
- All bots/users access the exam directly at `http://localhost:3000` or the Vercel URL
- RLS policies use single-user mode (fixed user ID) instead of `auth.uid()` per user
- Timer/session state is simpler — one session, no login recovery needed
- QA tests start directly at /exam, no login flow
- Password auth can be added in a later phase (after Phase 3)

---

## 📦 Current Status

- [x] Bot profiles created (`usmle-lead`, `usmle-db`, `usmle-ui`, `usmle-engine`, `usmle-ingest`, `usmle-qa`)
- [x] Project directory: `C:/Users/Rahul Gejje/usmle-prep`
- [x] `agents.js` — agent definitions
- [x] `task-tracker.js` — task coordination
- [ ] Supabase project created
- [ ] Repo initialized
- [ ] Phase 1 tasks created

---

## 🚀 Next Actions (Phase 1)

1. Create Supabase project
2. Initialize git repo
3. Create Phase 1 tasks in task tracker
4. Assign to agents
5. Begin Database schema design

---

**Lead:** `@usmle-lead` (this agent)
**Communication:** Bot Chat via `message_agent` tool
**Task Tracking:** `task-tracker.js` → `tasks.json`