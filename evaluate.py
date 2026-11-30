"""Evaluate all tokenizers with identical definitions.

    python evaluate.py --data data/test.txt --split test
    python evaluate.py --demo
Writes results/comparison.csv (appends one row per method per run's split)."""
import argparse
import csv
import sys
from pathlib import Path

from subword import load_all

SAMPLES = [
    "Tokenization isn't magic: unbelievably rare words get split into subwords.",
    "The cat sat on the mat.",
    "Ayola performed Shakespearean plays in Cádiz in 2026.",
]


def demo(tokenizers):
    for text in SAMPLES:
        print(f"\n{text}")
        for key, tok in tokenizers.items():
            r = tok.analyze(text)
            print(f"  {r['method']:<9} tokens={r['token_count']:>2} fertility={r['fertility']:<6} "
                  f"chars/token={r['chars_per_token']:<6} unk={r['unk_count']} | {r['tokens']}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", help="text file, one line per text")
    ap.add_argument("--split", default="test", help="label written to the CSV")
    ap.add_argument("--out", default="results/comparison.csv")
    ap.add_argument("--max-lines", type=int)
    ap.add_argument("--demo", action="store_true")
    args = ap.parse_args()

    tokenizers = load_all()
    if not tokenizers:
        sys.exit("no tokenizer could be loaded")
    if args.demo or not args.data:
        demo(tokenizers)
        if not args.data:
            return

    with open(args.data, encoding="utf-8") as f:
        lines = [l for l, _ in zip(f, range(args.max_lines or 10**12))]

    rows = []
    for tok in tokenizers.values():
        r = tok.evaluate(lines)
        rows.append({"split": args.split, **r})
    cols = list(rows[0])
    print("\n" + " | ".join(cols))
    for r in rows:
        print(" | ".join(str(r[c]) for c in cols))

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    new = not out.exists()
    with open(out, "a", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        if new:
            w.writeheader()
        w.writerows(rows)
    print(f"\nsaved -> {out}")


if __name__ == "__main__":
    main()
