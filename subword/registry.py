"""Where each final model lives, and one place to load them."""
from __future__ import annotations

from pathlib import Path

from .bpe import BPETokenizer
from .hf import HFTokenizer

ROOT = Path(__file__).resolve().parent.parent
TOK = ROOT / "tokenizers"

METHODS = {
    "bpe":       {"label": "BPE",       "path": TOK / "bpe" / "tokenizer"},
    "wordpiece": {"label": "WordPiece", "path": TOK / "wordpiece" / "wordpiece1_tokenizer.json"},
    "unigram":   {"label": "Unigram",   "path": TOK / "unigram" / "unigram_tokenizer.json"},
}


def load(key: str):
    spec = METHODS[key]
    path = spec["path"]
    if not path.exists():
        raise FileNotFoundError(f"{spec['label']}: model file not found at {path}")
    if key == "bpe":
        return BPETokenizer(path)
    return HFTokenizer(spec["label"], path)


def load_all(skip_missing: bool = True) -> dict:
    """Load every available model. A missing model is skipped (with a warning) unless skip_missing=False."""
    out = {}
    for key in METHODS:
        try:
            out[key] = load(key)
        except (FileNotFoundError, ImportError) as e:
            if not skip_missing:
                raise
            print(f"[warning] {key} skipped: {e}")
    return out
