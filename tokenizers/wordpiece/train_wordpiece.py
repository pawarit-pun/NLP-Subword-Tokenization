"""Train the final WordPiece tokenizer (same settings as WordPiece1_Tokenizer.ipynb, vocab size configurable).

    python3 tokenizers/wordpiece/train_wordpiece.py                       # vocab 32000, limit_alphabet 1000
    python3 tokenizers/wordpiece/train_wordpiece.py --limit-alphabet 0    # 0 = no limit
    python3 tokenizers/wordpiece/train_wordpiece.py --train "/content/drive/MyDrive/NLP-data/train.txt" \
        --out wordpiece1_tokenizer.json

Output: tokenizers/wordpiece/wordpiece1_tokenizer.json (the path subword/registry.py loads)
Needs:  pip install tokenizers
Note:   the train file is only used for training. validation.txt is used for the printed check only.
"""
import argparse
import sys
import time
from pathlib import Path

from tokenizers import Tokenizer, decoders, models, normalizers, pre_tokenizers, trainers

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--train", default=str(ROOT / "data" / "train.txt"))
    ap.add_argument("--validation", default=str(ROOT / "data" / "validation.txt"))
    ap.add_argument("--out", default=str(HERE / "wordpiece1_tokenizer.json"))
    ap.add_argument("--vocab-size", type=int, default=32000)
    ap.add_argument("--min-frequency", type=int, default=2)
    ap.add_argument("--limit-alphabet", type=int, default=1000, help="0 = no limit")
    args = ap.parse_args()

    tok = Tokenizer(models.WordPiece(unk_token="[UNK]"))
    tok.normalizer = normalizers.BertNormalizer(
        clean_text=True, handle_chinese_chars=False, strip_accents=False, lowercase=False
    )
    tok.pre_tokenizer = pre_tokenizers.BertPreTokenizer()

    kwargs = dict(
        vocab_size=args.vocab_size,
        min_frequency=args.min_frequency,
        special_tokens=["[UNK]", "[CLS]", "[SEP]", "[PAD]", "[MASK]"],
        continuing_subword_prefix="##",
    )
    if args.limit_alphabet:
        kwargs["limit_alphabet"] = args.limit_alphabet

    print(f"training: {kwargs}")
    t0 = time.time()
    tok.train(files=[args.train], trainer=trainers.WordPieceTrainer(**kwargs))
    tok.decoder = decoders.WordPiece(prefix="##")
    print(f"trained in {time.time() - t0:.1f}s, vocab = {tok.get_vocab_size():,}")

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    tok.save(str(out))
    print(f"saved -> {out}")

    # quick check with the shared standard (skipped if run outside the repo)
    try:
        sys.path.insert(0, str(ROOT))
        from subword.hf import HFTokenizer
        with open(args.validation, encoding="utf-8") as f:
            r = HFTokenizer("WordPiece", out).evaluate(f)
        print(f"validation: fertility={r['fertility']} chars/token={r['chars_per_token']} "
              f"unk={r['unk']} ({r['unk_rate_pct']}%)")
    except Exception as e:
        print(f"(validation check skipped: {e})")


if __name__ == "__main__":
    main()
