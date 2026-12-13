"""
Dataset discovery & metadata audit script for UPI Scam Shield (Phase 3).
Queries Hugging Face Hub API and datasets-server without downloading full datasets.
"""
import json
import urllib.request
from pathlib import Path

CANDIDATES = [
    "karanverma19/Indian_Multilingual_Scam_Message_Dataset",
    "CloveAI/india-spam-sms",
    "harshlimkar/Indian_Cyber_Scam_PhoneCall_Hinglish_Dataset",
    "sidzzz07/scamshield-dataset",
    "CloveAI/india-scam-spam-dataset",
    "bolewara/hinglish-scam-text-dataset",
]


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "UPI-Scam-Shield-Audit/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def audit_repo(repo: str) -> dict:
    result: dict = {"repo": repo, "accessible": False}
    try:
        meta = fetch_json(f"https://huggingface.co/api/datasets/{repo}")
        card = meta.get("cardData") or {}
        result["accessible"] = True
        result["license"] = card.get("license") or "unspecified"
        result["tags"] = meta.get("tags") or []
        result["files"] = [
            {"name": s.get("rfilename"), "size": s.get("size")}
            for s in (meta.get("siblings") or [])
        ]
    except Exception as exc:
        result["error"] = str(exc)
        return result

    try:
        info = fetch_json(f"https://datasets-server.huggingface.co/info?dataset={repo}")
        ds_info = info.get("dataset_info") or {}
        configs = {}
        for cfg, details in ds_info.items():
            configs[cfg] = {
                "features": list((details.get("features") or {}).keys()),
                "splits": {
                    k: v.get("num_examples")
                    for k, v in (details.get("splits") or {}).items()
                },
                "download_size": details.get("download_size"),
                "dataset_size": details.get("dataset_size"),
            }
        result["configs"] = configs
    except Exception as exc:
        result["info_error"] = str(exc)

    try:
        rows = fetch_json(
            f"https://datasets-server.huggingface.co/rows?dataset={repo}&config=default&split=train&offset=0&length=5"
        )
        result["sample_rows"] = [r.get("row", {}) for r in rows.get("rows", [])]
    except Exception as exc:
        result["rows_error"] = str(exc)

    return result


def main() -> None:
    report = [audit_repo(repo) for repo in CANDIDATES]
    out_path = Path(__file__).resolve().parent.parent / "reports" / "hf_discovery_snapshot.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    for item in report:
        print(f"REPO: {item['repo']} | accessible={item['accessible']} | license={item.get('license')}")
        if not item["accessible"]:
            print(f"  error: {item.get('error')}")
        else:
            for cfg, cdata in (item.get("configs") or {}).items():
                print(f"  config={cfg} splits={cdata['splits']} features={cdata['features']}")
            for idx, r in enumerate(item.get("sample_rows", [])[:2]):
                preview = {k: (str(v)[:80] + "..." if len(str(v)) > 80 else v) for k, v in r.items()}
                print(f"  sample[{idx}]: {preview}")


if __name__ == "__main__":
    main()
