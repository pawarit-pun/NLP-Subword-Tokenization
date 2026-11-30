"""BPE tokenizer (own implementation from BPE.ipynb), loaded from vocab.json + merges.txt."""
from __future__ import annotations

import json
import re
from pathlib import Path

from .base import Encoding, SubwordTokenizer

END = "</w>"
UNK = "[UNK]"
PRETOKENIZE = re.compile(r"\w+|[^\w\s]")


class BPETokenizer(SubwordTokenizer):
    name = "BPE"
    unk_token = UNK

    def __init__(self, folder):
        folder = Path(folder)
        with open(folder / "vocab.json", encoding="utf-8") as f:
            self.vocab = json.load(f)
        with open(folder / "merges.txt", encoding="utf-8") as f:
            merges = [tuple(line.rstrip("\n").split(" ")) for line in f if line.strip()]
        self.ranks = {m: r for r, m in enumerate(merges)}
        self.id_to_token = {i: t for t, i in self.vocab.items()}
        self._cache: dict[str, list[str]] = {}

    @property
    def vocab_size(self) -> int:
        return len(self.vocab)

    def _encode_word(self, word: str) -> list[str]:
        if word in self._cache:
            return self._cache[word]
        symbols = list(word) + [END]
        while len(symbols) > 1:
            best_rank, best_i = min(
                (self.ranks.get((a, b), float("inf")), i)
                for i, (a, b) in enumerate(zip(symbols, symbols[1:]))
            )
            if best_rank == float("inf"):
                break
            symbols[best_i:best_i + 2] = [symbols[best_i] + symbols[best_i + 1]]
        self._cache[word] = symbols
        return symbols

    def encode(self, text: str) -> Encoding:
        tokens, offsets = [], []
        for m in PRETOKENIZE.finditer(text):
            pos = m.start()
            for sym in self._encode_word(m.group()):
                n = len(sym.replace(END, ""))                 # </w> is a marker, not a character
                tokens.append(sym if sym in self.vocab else UNK)
                offsets.append((pos, pos + n))
                pos += n
        return Encoding(tokens, [self.vocab[t] for t in tokens], offsets)

    def decode(self, ids: list[int]) -> str:
        return "".join(self.id_to_token[i] for i in ids).replace(END, " ").strip()
