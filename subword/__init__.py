"""Common standard for the three subword tokenizers (BPE, WordPiece, Unigram).

    from subword import load_all
    tokenizers = load_all()                 # {"bpe": ..., "wordpiece": ..., "unigram": ...}
    result = tokenizers["bpe"].analyze("Hello world")
"""
from .base import Encoding, SubwordTokenizer
from .registry import METHODS, load, load_all

__all__ = ["Encoding", "SubwordTokenizer", "METHODS", "load", "load_all"]
