"""FastAPI server สำหรับหน้าเว็บ (subword-lab)

รันจาก root ของรีโป:
    uvicorn server.main:app --reload --port 8000
เอกสาร API อัตโนมัติ: http://localhost:8000/docs
"""
from __future__ import annotations

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .service import MAX_TEXT_CHARS, ModelUnavailable, TokenizerService, UnknownMethod

# origin ของ Vite dev server (เพิ่มได้ด้วย env CORS_ORIGINS คั่นด้วยจุลภาค)
DEFAULT_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173"

service = TokenizerService()


@asynccontextmanager
async def lifespan(_: FastAPI):
    service.load_models()              # โหลดครั้งเดียวตอนเริ่ม ไม่โหลดทุก request
    yield


app = FastAPI(title="Subword Tokenizer API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("CORS_ORIGINS", DEFAULT_ORIGINS).split(",") if o.strip()],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    method: str = Field(description="bpe | wordpiece | unigram", examples=["bpe"])
    text: str = Field(max_length=MAX_TEXT_CHARS)


class AnalyzeResponse(BaseModel):
    """รูปแบบเดียวกับ SubwordTokenizer.analyze() ใน subword/base.py (ดู STANDARD.md)"""
    method: str
    tokens: list[str]
    token_texts: list[str]
    token_ids: list[int]
    offsets: list[list[int]]
    is_unk: list[bool]
    token_count: int
    character_count: int
    word_count: int
    chars_per_token: float
    fertility: float
    unk_count: int
    unk_rate_pct: float
    vocab_size: int
    encode_ms: float
    decoded_text: str


@app.get("/health")
def health():
    methods = service.methods()
    return {
        "status": "ok" if all(m["available"] for m in methods) else "degraded",
        "methods": methods,
    }


@app.get("/methods")
def methods():
    return service.methods()


# ใช้ def (ไม่ใช่ async def) เพราะ encode เป็นงาน CPU: FastAPI จะรันใน threadpool ไม่บล็อก event loop
@app.post("/analyze", response_model=AnalyzeResponse)
def analyze(req: AnalyzeRequest):
    try:
        return service.analyze(req.method, req.text)
    except UnknownMethod as e:
        raise HTTPException(status_code=404, detail=str(e))
    except ModelUnavailable as e:
        raise HTTPException(status_code=503, detail=str(e))
