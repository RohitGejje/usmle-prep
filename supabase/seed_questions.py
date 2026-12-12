#!/usr/bin/env python3
"""Seed initial question bank into Supabase from JSON/CSV/Markdown formats.

Normalizes question formats to Supabase `public.questions` table schema.
Reads Supabase credentials from environment variables set at runtime.
"""

import json
import csv
import sys
import os
import urllib.request


def get_env(var_name, default=None):
    """Read environment variable, falling back to .env.local parsing."""
    val = os.environ.get(var_name)
    if val:
        return val
    # Try parsing .env.local
    env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..",
                            "usmle-prep", ".env.local")
    if os.path.exists(env_path):
        with open(env_path, "r") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    key, v = line.split("=", 1)
                    if key.strip() == var_name:
                        return v.strip().strip('"').strip("'")
    return default


SUPABASE_URL = get_env("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_ANON_KEY = get_env("NEXT_PUBLIC_SUPABASE_ANON_KEY")
SUPABASE_SERVICE_ROLE_KEY = get_env("SUPABASE_SERVICE_ROLE_KEY")


def normalize_difficulty(difficulty):
    """Normalize difficulty to Easy/Medium/Hard."""
    if not difficulty:
        return "Medium"
    d = difficulty.strip().lower()
    mapping = {"easy": "Easy", "medium": "Medium", "hard": "Hard"}
    return mapping.get(d, "Medium")


def normalize_difficulty(difficulty):
    """Normalize difficulty to Easy/Medium/Hard."""
    if not difficulty:
        return "Medium"
    d = difficulty.strip().lower()
    mapping = {"easy": "Easy", "medium": "Medium", "hard": "Hard"}
    return mapping.get(d, "Medium")


def parse_json_question(q, nbme_form=None, source="import"):
    """Parse a question from JSON format.

    Expected keys: id, question_number, form_id, subject, stem, options, correct_answer, explanation, images
    """
    options = q.get("options", [])
    if isinstance(options, dict):
        # Convert {A: "text", B: "text", ...} to [{"letter": "A", "text": "text"}, ...]
        options = [{"letter": k, "text": v} for k, v in options.items()]

    # Ensure 4 options; pad if fewer
    while len(options) < 4:
        options.append({"letter": chr(65 + len(options)), "text": ""})

    correct_answer = q.get("correct_answer", options[0]["text"] if options else "")
    if isinstance(correct_answer, dict):
        correct_answer = correct_answer.get("text", options[0]["text"] if options else "")

    return {
        "stem": q.get("stem", ""),
        "lead_in": q.get("lead_in", ""),
        "options": json.dumps(options[:4]),
        "answer": str(correct_answer) if correct_answer else "",
        "explanation": q.get("explanation", q.get("answer_explanation", "")),
        "system_tag": q.get("system_tag", ""),
        "discipline_tag": q.get("discipline_tag", ""),
        "difficulty": normalize_difficulty(q.get("difficulty")),
        "source": source,
        "nbme_form": nbme_form or "",
    }


def parse_csv_question(row, nbme_form=None, source="import"):
    """Parse a question from CSV row.

    Expected columns (case-insensitive):
    - question / stem / question_text
    - option_a / option_A / A
    - option_b / option_B / B
    - option_c / option_C / C
    - option_d / option_D / D
    - answer / correct_answer / correct
    - explanation / explanation_text
    - system_tag / system
    - discipline_tag / discipline / topic
    - difficulty / difficulty_level / difficulty
    """
    stem = row.get("question") or row.get("stem") or row.get("question_text") or ""
    options = [
        row.get("option_a") or row.get("option_A") or row.get("A") or "",
        row.get("option_b") or row.get("option_B") or row.get("B") or "",
        row.get("option_c") or row.get("option_C") or row.get("C") or "",
        row.get("option_d") or row.get("option_D") or row.get("D") or "",
    ]
    answer = row.get("answer") or row.get("correct_answer") or row.get("correct") or ""
    explanation = row.get("explanation") or row.get("explanation_text") or ""
    system_tag = row.get("system_tag") or row.get("system") or ""
    discipline_tag = row.get("discipline_tag") or row.get("discipline") or row.get("topic") or ""
    difficulty = normalize_difficulty(row.get("difficulty") or row.get("difficulty_level"))

    # Ensure 4 options
    while len(options) < 4:
        options.append("")

    return {
        "stem": stem,
        "lead_in": "",
        "options": json.dumps(options[:4]),
        "answer": str(answer) if answer else "",
        "explanation": explanation,
        "system_tag": system_tag,
        "discipline_tag": discipline_tag,
        "difficulty": difficulty,
        "source": source,
        "nbme_form": nbme_form or "",
    }


def parse_markdown_question(md_text, nbme_form=None, source="import"):
    """Parse a question from Markdown format (ExamBuilder/HealthLLM style).

    Expected format:
    ---
    id: ...
    question_text: ...
    options:
      - A: ...
      - B: ...
      - C: ...
      - D: ...
    correct_answer: B
    explanation: ...
    difficulty: Medium
    system_tag: ...
    discipline_tag: ...
    ---
    """
    # Try to extract YAML front matter
    header_match = re.match(r"^---\n(.*?)\n---", md_text, re.DOTALL)
    if header_match:
        header = header_match.group(1)
        # Parse key-value pairs from header
        kv = {}
        for line in header.strip().split("\n"):
            if ":" in line:
                k, v = line.split(":", 1)
                kv[k.strip()] = v.strip()
        stem = kv.get("question_text", kv.get("question", ""))
        options_raw = kv.get("options", "")
        # Parse options from YAML list or comma-separated
        if options_raw.startswith("-"):
            options = [line.strip().split(": ", 1)[1] if ": " in line else line.strip()
                       for line in options_raw.strip().split("\n") if line.strip()]
        else:
            options = [o.strip() for o in options_raw.split(",") if o.strip()]

        while len(options) < 4:
            options.append("")

        answer = kv.get("correct_answer", "") or ""
        explanation = kv.get("explanation", "")
        system_tag = kv.get("system_tag", "")
        discipline_tag = kv.get("discipline_tag", "")
        difficulty = normalize_difficulty(kv.get("difficulty"))
        stem = stem or ""
    else:
        # No front matter; treat as simple Q&A
        stem = md_text.split("Q:")[1].split("A:")[0].strip() if "Q:" in md_text else md_text
        options = ["", "", "", ""]
        answer = ""
        explanation = ""

    return {
        "stem": stem,
        "lead_in": "",
        "options": json.dumps(options[:4]),
        "answer": str(answer) if answer else "",
        "explanation": explanation,
        "system_tag": system_tag,
        "discipline_tag": discipline_tag,
        "difficulty": difficulty,
        "source": source,
        "nbme_form": nbme_form or "",
    }


def insert_question(question_data, use_service_role=False):
    """Insert a question into Supabase via REST API.

    Uses service_role key for insert (bypasses RLS), or anon key for read-only.
    """
    key = SUPABASE_SERVICE_ROLE_KEY if use_service_role else SUPABASE_ANON_KEY
    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }

    url = f"{SUPABASE_URL}/rest/v1/public/questions"

    # Ensure options is valid JSONB
    options_str = question_data["options"]
    try:
        json.loads(options_str)  # validate
    except json.JSONDecodeError:
        print(f"  WARNING: Invalid options JSON, forcing re-serialize")
        # Try to fix common issues
        options_str = json.dumps(json.loads(options_str))

    payload = {
        "stem": question_data["stem"],
        "lead_in": question_data.get("lead_in", ""),
        "options": options_str,
        "answer": question_data["answer"],
        "explanation": question_data.get("explanation", ""),
        "system_tag": question_data.get("system_tag", ""),
        "discipline_tag": question_data.get("discipline_tag", ""),
        "difficulty": question_data["difficulty"],
        "source": question_data["source"],
        "nbme_form": question_data.get("nbme_form", ""),
    }

    import urllib.request

    req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except Exception as e:
        print(f"  ERROR inserting question: {e}")
        return None


def seed_from_jsonl(filepath, nbme_form=None, source="import"):
    """Seed questions from a JSONL file (one JSON object per line)."""
    count = 0
    errors = 0
    with open(filepath, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                q = json.loads(line)
                qdata = parse_json_question(q, nbme_form=nbme_form, source=source)
                result = insert_question(qdata, use_service_role=True)
                if result:
                    count += 1
                else:
                    errors += 1
            except json.JSONDecodeError as e:
                print(f"  JSON parse error: {e}")
                errors += 1
    print(f"  JSONL: {count} seeded, {errors} errors")


def seed_from_csv(filepath, nbme_form=None, source="import"):
    """Seed questions from a CSV file."""
    count = 0
    errors = 0
    with open(filepath, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            try:
                qdata = parse_csv_question(row, nbme_form=nbme_form, source=source)
                result = insert_question(qdata, use_service_role=True)
                if result:
                    count += 1
                else:
                    errors += 1
            except Exception as e:
                print(f"  CSV row error: {e}")
                errors += 1
    print(f"  CSV: {count} seeded, {errors} errors")


def seed_from_md(filepath, nbme_form=None, source="import"):
    """Seed questions from a Markdown file (one or more questions)."""
    count = 0
    errors = 0

    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    # Split by question delimiter: either double --- headers or blank line between Q&A blocks
    blocks = re.split(r"(?=---\n)", content)

    for block in blocks:
        block = block.strip()
        if not block:
            continue
        try:
            qdata = parse_markdown_question(block, nbme_form=nbme_form, source=source)
            result = insert_question(qdata, use_service_role=True)
            if result:
                count += 1
            else:
                errors += 1
        except Exception as e:
            print(f"  MD block error: {e}")
            errors += 1

    print(f"  MD: {count} seeded, {errors} errors")


def main():
    """CLI entrypoint for seeding questions."""
    if len(sys.argv) < 2:
        print("Usage: python supabase/seed_questions.py <file> [jsonl|csv|md]")
        print("  auto-detects format from file extension or --format flag")
        sys.exit(1)

    filepath = sys.argv[1]
    fmt = sys.argv[2] if len(sys.argv) > 2 else None
    nbme_form = sys.argv[3] if len(sys.argv) > 3 else None
    source = "import"  # default source tag

    # Auto-detect format
    if not fmt:
        ext = os.path.splitext(filepath)[1].lower()
        if ext in (".jsonl", ".json"):
            fmt = "jsonl"
        elif ext == ".csv":
            fmt = "csv"
        elif ext in (".md", ".markdown"):
            fmt = "md"
        else:
            # Try to detect by content
            with open(filepath, "r", encoding="utf-8") as f:
                first_line = f.readline().strip()
            if first_line.startswith("{") and '"questions"' in first_line:
                fmt = "jsonl"
            elif first_line.startswith("id,") or first_line.startswith("question,"):
                fmt = "csv"
            else:
                fmt = "md"

    print(f"Seeding: {filepath} (format={fmt})")

    if fmt == "jsonl":
        seed_from_jsonl(filepath, nbme_form=nbme_form, source=source)
    elif fmt == "csv":
        seed_from_csv(filepath, nbme_form=nbme_form, source=source)
    elif fmt == "md":
        seed_from_md(filepath, nbme_form=nbme_form, source=source)
    else:
        print(f"Unknown format: {fmt}")
        sys.exit(1)


if __name__ == "__main__":
    main()