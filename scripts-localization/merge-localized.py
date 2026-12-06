#!/usr/bin/env python3
"""
Merge per-language localization supplements into src/data/blogs.json.

Each scripts-localization/<lang>.json (authored per language) contains:
  tier1: full unique rewrites  {slug, title, summary, content, categories, tags, localFaqs}
  tier2: localized supplements {slug, title, summary, intro, regionalExample, categories, tags, localFaqs}

For every entry this updates the matching translation record
(lang == <lang> and translatedFrom == slug):
  - title / summary / categories / tags are replaced with the localized versions
  - tier1: content is replaced with the unique rewrite
  - tier2: intro + regionalExample are stored for rendering around the existing body
  - localFaqs are stored (merged into the page FAQ schema/section at render time)
  - uniqueLocalized=True marks the record indexable. Records without this flag
    are rendered noindex,follow and excluded from sitemaps by the generator
    (which respects the robots meta), and dropped from hreflang clusters.

Usage: python3 scripts-localization/merge-localized.py [--dry-run]
"""
import argparse
import collections
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BLOGS = ROOT / "src" / "data" / "blogs.json"
LOC_DIR = ROOT / "scripts-localization"
LANGS = ["hi", "bn", "ta", "te", "mr", "gu", "kn", "ml"]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    posts = json.loads(BLOGS.read_text(encoding="utf-8"))
    index = {}
    for p in posts:
        if p.get("translatedFrom") and p.get("lang"):
            index[(p["lang"], p["translatedFrom"])] = p

    updated = collections.Counter()
    missing = []
    for lang in LANGS:
        f = LOC_DIR / f"{lang}.json"
        if not f.exists():
            print(f"WARN missing {f}")
            continue
        data = json.loads(f.read_text(encoding="utf-8"))
        for tier_name, tier in (("tier1", data.get("tier1", [])), ("tier2", data.get("tier2", []))):
            for item in tier:
                slug = item.get("slug")
                rec = index.get((lang, slug))
                if rec is None:
                    missing.append(f"{lang}/{slug} ({tier_name})")
                    continue
                for field in ("title", "summary", "categories", "tags", "localFaqs"):
                    if field in item and item[field] not in (None, "", []):
                        rec[field] = item[field]
                if tier_name == "tier1":
                    if item.get("content"):
                        rec["content"] = item["content"]
                    rec.pop("intro", None)
                    rec.pop("regionalExample", None)
                else:
                    if item.get("intro"):
                        rec["intro"] = item["intro"]
                    if item.get("regionalExample"):
                        rec["regionalExample"] = item["regionalExample"]
                rec["uniqueLocalized"] = True
                rec["localizedTier"] = 1 if tier_name == "tier1" else 2
                updated[(lang, tier_name)] += 1

    localized = [p for p in posts if p.get("uniqueLocalized")]
    translated = [p for p in posts if p.get("translatedFrom")]
    print(f"updated: {dict(updated)}")
    print(f"uniqueLocalized records: {len(localized)} / {len(translated)} translations")
    print(f"still literal translations (noindex): {len(translated) - len(localized)}")
    if missing:
        print("MISSING records:")
        for m in missing:
            print("  ", m)

    if args.dry_run:
        print("dry-run: blogs.json not written")
        return 1 if missing else 0

    BLOGS.write_text(json.dumps(posts, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {BLOGS}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
