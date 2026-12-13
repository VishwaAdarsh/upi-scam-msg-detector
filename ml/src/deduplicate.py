"""
Exact and near-duplicate detection for UPI Scam Shield dataset engineering.
Uses an inverted-token index to scale near-duplicate detection to 20k+ rows.
Assigns group IDs for future leak-free group-based train/val/test splitting.
"""
import hashlib
import re
from collections import defaultdict
from typing import Any


def _normalize_for_hash(text: str) -> str:
    lowered = text.lower().strip()
    return re.sub(r"\s+", " ", lowered)


def _token_set(text: str) -> set[str]:
    return set(re.findall(r"[\w\u0900-\u097F]+", text.lower()))


def jaccard_similarity(a: set[str], b: set[str]) -> float:
    if not a or not b:
        return 0.0
    return len(a & b) / len(a | b)


def deduplicate_records(
    records: list[dict[str, Any]], near_threshold: float = 0.85
) -> tuple[list[dict[str, Any]], dict[str, int]]:
    """
    Removes exact duplicates and flags near-duplicate groups.
    Returns (deduped_records, stats).
    """
    seen_hashes: dict[str, str] = {}
    unique_records: list[dict[str, Any]] = []
    exact_dups = 0

    for rec in records:
        norm = _normalize_for_hash(rec["message"])
        digest = hashlib.sha256(norm.encode("utf-8")).hexdigest()[:16]
        if digest in seen_hashes:
            exact_dups += 1
            continue
        seen_hashes[digest] = rec["message_id"]
        rec["split_group_id"] = digest
        unique_records.append(rec)

    # Inverted index on non-trivial tokens (skip ultra-common tokens > 300 docs)
    token_cache = [_token_set(r["message"]) for r in unique_records]
    postings: dict[str, list[int]] = defaultdict(list)
    for idx, tset in enumerate(token_cache):
        if len(tset) < 4:
            continue
        for tok in tset:
            if len(tok) >= 3:
                postings[tok].append(idx)

    near_dup_pairs = 0
    for i, tset_i in enumerate(token_cache):
        if len(tset_i) < 4:
            continue
        candidates: set[int] = set()
        for tok in tset_i:
            plist = postings.get(tok)
            if not plist or len(plist) > 300:
                continue
            for j in plist:
                if j > i:
                    candidates.add(j)

        for j in candidates:
            tset_j = token_cache[j]
            ratio = min(len(tset_i), len(tset_j)) / max(len(tset_i), len(tset_j))
            if ratio < near_threshold:
                continue
            if jaccard_similarity(tset_i, tset_j) >= near_threshold:
                unique_records[j]["split_group_id"] = unique_records[i]["split_group_id"]
                unique_records[j]["near_duplicate_of"] = unique_records[i]["message_id"]
                near_dup_pairs += 1

    stats = {
        "input_count": len(records),
        "exact_duplicates_removed": exact_dups,
        "unique_count": len(unique_records),
        "near_duplicate_links": near_dup_pairs,
    }
    return unique_records, stats
