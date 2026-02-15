# app/postprocess.py
import re
from typing import List

# Keywords that likely indicate a procedural intent
_PROC_KEYWORDS = [
    "how to", "how do", "how does", "how", "install", "setup", "set up", "fix",
    "repair", "replace", "remove", "troubleshoot", "troubleshooting", "start",
    "turn on", "turn off", "reset", "assemble", "uninstall", "clean", "maintain",
    "maintenance", "step", "steps", "configure", "configuration"
]

_SENTENCE_SPLIT_RE = re.compile(r'(?<=[\.\?\!])\s+')

def is_procedural_query(query: str) -> bool:
    if not query:
        return False
    q = query.lower().strip()
    # quick heuristic: startswith how / contains any procedural keyword
    if q.startswith("how") or any(k in q for k in _PROC_KEYWORDS):
        return True
    return False

def split_into_sentences(text: str) -> List[str]:
    if not text:
        return []
    # normalize whitespace
    txt = re.sub(r'\s+', ' ', text).strip()
    # try to preserve existing numbered/bullet lists
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    # if many short lines, treat lines as steps
    if len(lines) >= 3 and all(len(l) < 200 for l in lines):
        return lines
    # otherwise, split into sentences
    parts = _SENTENCE_SPLIT_RE.split(txt)
    parts = [p.strip() for p in parts if p.strip()]
    return parts

def extract_candidate_steps_from_text(text: str, max_steps: int = 8) -> List[str]:
    """
    Heuristic extraction:
    - If the answer contains explicit bullet/numbered lists, extract them.
    - Else split into sentences and return the first N sentences as steps.
    """
    if not text:
        return []

    # 1) look for numbered lists or bullets
    bullets = re.findall(r'(?:^|\n)\s*(?:\d+[\.\)]|[-\*\u2022])\s+(.+)', text)
    if bullets:
        return [b.strip() for b in bullets[:max_steps]]

    # 2) lines that include 'step' or 'then' or 'next' are likely steps
    step_like = [l.strip() for l in text.splitlines() if re.search(r'\b(step|then|next)\b', l, flags=re.I)]
    if len(step_like) >= 2:
        return step_like[:max_steps]

    # 3) fallback to sentence split
    sents = split_into_sentences(text)
    # prefer imperatives: sentences that start with a verb (simple heuristic)
    imperative = []
    for s in sents:
        s_clean = re.sub(r'^[\-\*\u2022\s\d\)\.]+', '', s).strip()
        first_word = s_clean.split()[0].lower() if s_clean.split() else ""
        # common verbs set
        if first_word in {"turn", "press", "open", "close", "remove", "install", "wait", "hold", "release", "connect", "disconnect", "drain", "flush", "plug", "unplug", "check", "ensure", "select", "set", "press", "push"}:
            imperative.append(s_clean)
        if len(imperative) >= max_steps:
            break

    if imperative:
        return imperative[:max_steps]

    # final fallback: first N sentences (but ensure they're not too short)
    filtered = [re.sub(r'^[\-\*\u2022\s\d\)\.]+', '', s).strip() for s in sents if len(s.strip()) > 10]
    return filtered[:max_steps]

def to_numbered_steps(answer_text: str, query: str, max_steps: int = 8) -> str:
    """
    Convert an LLM answer into a numbered step-by-step string if the query appears procedural.
    Otherwise, return the original answer_text.
    """
    if not answer_text:
        return answer_text

    if not is_procedural_query(query):
        # Not a procedural query — return original
        return answer_text

    # Attempt to extract candidate steps
    candidates = extract_candidate_steps_from_text(answer_text, max_steps=max_steps)

    if not candidates:
        # fallback: split into sentences and format short list
        sents = split_into_sentences(answer_text)[:max_steps]
        candidates = [s.strip() for s in sents if s.strip()]

    # If still empty, just return original
    if not candidates:
        return answer_text

    # Build numbered list
    numbered = "\n".join(f"{i+1}. {s}" for i, s in enumerate(candidates))
    return numbered
