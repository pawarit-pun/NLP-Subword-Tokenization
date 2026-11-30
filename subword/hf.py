"""WordPiece and Unigram: both are Hugging Face `tokenizers` JSON files, so one adapter serves both."""
from __future__ import annotations

import json
from pathlib import Path

from .base import Encoding, SubwordTokenizer


def _read_unk(path: Path) -> str:
    model = json.loads(path.read_text(encoding="utf-8"))["model"]
    if model.get("unk_token"):                    # WordPiece
        return model["unk_token"]
    if model.get("unk_id") is not None:           # Unigram
        return model["vocab"][model["unk_id"]][0]
    return "[UNK]"


class HFTokenizer(SubwordTokenizer):
    def __init__(self, name: str, path):
        from tokenizers import Tokenizer          # imported here so BPE works without the library
        path = Path(path)
        self.name = name
        self._tok = Tokenizer.from_file(str(path))
        self.unk_token = _read_unk(path)

    @property
    def vocab_size(self) -> int:
        return self._tok.get_vocab_size()

    def encode(self, text: str) -> Encoding:
        e = self._tok.encode(text, add_special_tokens=False)
        return Encoding(list(e.tokens), list(e.ids), [tuple(o) for o in e.offsets])

    def decode(self, ids: list[int]) -> str:
        return self._tok.decode(ids)
