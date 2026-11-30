"""โหลดโมเดลและจัดการ request แยกจาก FastAPI เพื่อให้ทดสอบได้โดยไม่ต้องเปิด server

ใช้ `subword.load()` / `analyze()` ที่มีอยู่แล้ว ไม่คำนวณเมตริกซ้ำ จึงได้ตัวเลขตามนิยามกลางใน STANDARD.md
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:          # ให้ `from subword import ...` ทำงานไม่ว่ารันจากที่ไหน
    sys.path.insert(0, str(ROOT))

from subword import METHODS, load  # noqa: E402

MAX_TEXT_CHARS = 20_000                # กัน request ใหญ่เกินไป (BPE เป็น pure Python ช้าตามความยาวข้อความ)


class UnknownMethod(ValueError):
    """ชื่อวิธีไม่อยู่ใน METHODS (bpe / wordpiece / unigram)"""


class ModelUnavailable(RuntimeError):
    """วิธีนี้มีอยู่ แต่โหลดโมเดลไม่สำเร็จ (ไฟล์หาย / ไม่ได้ติดตั้งไลบรารี)"""


class TokenizerService:
    def __init__(self) -> None:
        self.tokenizers: dict = {}
        self.errors: dict[str, str] = {}

    def load_models(self) -> "TokenizerService":
        """โหลดทุกวิธี ถ้าวิธีไหนโหลดไม่ได้จะเก็บเหตุผลไว้ แล้วโหลดวิธีอื่นต่อ (server ยังเปิดได้)"""
        for key in METHODS:
            try:
                self.tokenizers[key] = load(key)
            except Exception as e:     # FileNotFoundError, ImportError, ไฟล์โมเดลเสีย ฯลฯ
                self.errors[key] = f"{type(e).__name__}: {e}"
                print(f"[warning] {key} not loaded: {self.errors[key]}", file=sys.stderr)
        return self

    def get(self, method: str):
        key = method.strip().lower()
        if key not in METHODS:
            raise UnknownMethod(f"unknown method '{method}', use one of: {', '.join(METHODS)}")
        if key not in self.tokenizers:
            label = METHODS[key]["label"]
            raise ModelUnavailable(f"{label} model is not loaded ({self.errors.get(key, 'unknown reason')})")
        return self.tokenizers[key]

    def analyze(self, method: str, text: str) -> dict:
        return self.get(method).analyze(text)

    def methods(self) -> list[dict]:
        out = []
        for key, spec in METHODS.items():
            tok = self.tokenizers.get(key)
            out.append({
                "key": key,
                "label": spec["label"],
                "available": tok is not None,
                "vocab_size": tok.vocab_size if tok else None,
                "error": self.errors.get(key),
            })
        return out
