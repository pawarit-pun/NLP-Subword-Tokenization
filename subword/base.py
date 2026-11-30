"""One interface and one set of measurements for every tokenizer."""
from __future__ import annotations

import time
from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass
class Encoding:
    tokens: list[str]                 # raw token strings as stored in the model's vocab
    ids: list[int]
    offsets: list[tuple[int, int]]    # (start, end) character span of each token in the input text


class SubwordTokenizer(ABC):
    """Every method (BPE / WordPiece / Unigram) implements only encode / decode / vocab_size.
    analyze() and the evaluation metrics are shared, so numbers are comparable by construction."""

    name: str = ""                    # display name, e.g. "WordPiece"
    unk_token: str = "[UNK]"

    @abstractmethod
    def encode(self, text: str) -> Encoding: ...

    @abstractmethod
    def decode(self, ids: list[int]) -> str: ...

    @property
    @abstractmethod
    def vocab_size(self) -> int: ...

    def analyze(self, text: str) -> dict:
        """The single response shape the web UI should consume, identical for all methods."""
        t0 = time.perf_counter()
        enc = self.encode(text)
        seconds = time.perf_counter() - t0

        n_tokens = len(enc.tokens)
        n_chars = len(text)
        n_words = len(text.split())                      # standard word definition: whitespace split
        is_unk = [t == self.unk_token for t in enc.tokens]
        return {
            "method": self.name,
            "tokens": enc.tokens,
            "token_texts": [text[a:b] for a, b in enc.offsets],   # original text under each token
            "token_ids": enc.ids,
            "offsets": [list(o) for o in enc.offsets],
            "is_unk": is_unk,
            "token_count": n_tokens,
            "character_count": n_chars,
            "word_count": n_words,
            "chars_per_token": round(n_chars / n_tokens, 4) if n_tokens else 0,
            "fertility": round(n_tokens / n_words, 4) if n_words else 0,
            "unk_count": sum(is_unk),
            "unk_rate_pct": round(100 * sum(is_unk) / n_tokens, 4) if n_tokens else 0,
            "vocab_size": self.vocab_size,
            "encode_ms": round(seconds * 1000, 3),
            "decoded_text": self.decode(enc.ids),
        }

    def evaluate(self, lines) -> dict:
        """Corpus metrics. Same definitions for every method:
        words = whitespace split per line, chars = len(line), encoded line by line, no special tokens."""
        words = chars = tokens = unk = 0
        n_lines = 0
        seconds = 0.0
        for line in lines:
            line = line.rstrip("\n")
            if not line.strip():
                continue
            t0 = time.perf_counter()
            enc = self.encode(line)
            seconds += time.perf_counter() - t0
            n_lines += 1
            words += len(line.split())
            chars += len(line)
            tokens += len(enc.tokens)
            unk += sum(1 for t in enc.tokens if t == self.unk_token)
        return {
            "method": self.name,
            "vocab_size": self.vocab_size,
            "lines": n_lines,
            "words": words,
            "chars": chars,
            "tokens": tokens,
            "fertility": round(tokens / words, 4) if words else 0,           # tokens per word, lower = better
            "chars_per_token": round(chars / tokens, 4) if tokens else 0,    # higher = better
            "unk": unk,
            "unk_rate_pct": round(100 * unk / tokens, 4) if tokens else 0,
            "encode_seconds": round(seconds, 3),
            "tokens_per_second": round(tokens / seconds) if seconds else 0,
        }
