# NLP Subword Tokenization

A side-by-side comparison of three subword tokenization algorithms — **Byte-Pair Encoding (BPE)**, **WordPiece**, and **Unigram** — all trained on the same corpus and evaluated with the same metrics.

The project has three parts:

1. **Data pipeline** — cleans the WikiText-103 corpus.
2. **Tokenizers and evaluation** — a shared `subword/` package, the trained models, and `evaluate.py`.
3. **Web demo** — a FastAPI backend (`server/`) and a React playground (`subword-lab/`) for inspecting how each tokenizer splits a sentence.

## Repository layout

```
data/                         cleaned train / validation / test text (generated, git-ignored)
preprocess/preprocess.py      WikiText-103 cleaning script
subword/                      shared interface + the three tokenizer adapters
tokenizers/
  bpe/                        own BPE implementation, vocab.json + merges.txt, BPE.ipynb
  wordpiece/                  wordpiece1_tokenizer.json, train_wordpiece.py, notebooks
  unigram/                    unigram_tokenizer.json, unigram.ipynb, training results
evaluate.py                   evaluate all tokenizers with identical definitions
results/comparison.csv        evaluation output
server/                       FastAPI service exposing analyze() over HTTP
subword-lab/                  React + Vite web playground
STANDARD.md                   the metric definitions shared by every method
```

## Setup

Requires Python 3.10+ (for the backend and evaluation) and, for the web demo, Node.js 20.19+ or 22+.

```bash
pip install -r requirements.txt
```

`requirements.txt` contains `datasets`, `tokenizers`, `fastapi`, and `uvicorn`.

## Data

- **Corpus:** [WikiText-103](https://huggingface.co/datasets/Salesforce/wikitext) (`Salesforce/wikitext`, config `wikitext-103-raw-v1`) — English Wikipedia articles.
- **Split:** the official train / validation / test split. The data is not re-split.

| File | Used for |
|---|---|
| `data/train.txt` | Training all three tokenizers |
| `data/validation.txt` | Trying settings and choosing configurations |
| `data/test.txt` | Final evaluation only — never used for training |

Format: UTF-8, one text per line.

### Generating the data

```bash
python preprocess/preprocess.py
```

The script reads local raw files from `raw/wikitext-103-raw/` if they exist (the original zip contents); otherwise it downloads the dataset with `datasets`.

### What preprocessing does

1. Drops empty lines.
2. Turns WikiText headings (`= = Gameplay = =`) into plain text (`Gameplay`).
3. Applies Unicode NFC normalization.
4. Restores WikiText's special markers: `1 @,@ 000` → `1,000`, `well @-@ known` → `well-known`, `3 @.@ 5` → `3.5`. Dangling markers at line ends are removed, and spaced hyphens (`M ‑ 12`) are joined (`M-12`).
5. Removes the spaces WikiText inserts before punctuation and clitics (`game 's story ,` → `game's story,`).
6. Removes training lines (5+ words) that also appear in validation or test, to prevent data leakage.
7. Runs a quality check. Empty lines, leftover `@x@` markers, leftover headings, and spaced hyphens must all be zero; the script prints `CHECK PASSED` when they are.

Deliberately **not** done: lowercasing, removing punctuation, removing numbers, or removing stopwords. The tokenizers are expected to learn from these.

## Tokenizers

All three tokenizers implement the same small interface (`encode`, `decode`, `vocab_size`) defined in `subword/base.py`. Everything else — `analyze()` and `evaluate()` — is shared code, so the numbers are comparable by construction.

| Method | Implementation | Model file |
|---|---|---|
| BPE | Own pure-Python implementation (`subword/bpe.py`) | `tokenizers/bpe/tokenizer/` (`vocab.json`, `merges.txt`) |
| WordPiece | Hugging Face `tokenizers` via `subword/hf.py` | `tokenizers/wordpiece/wordpiece1_tokenizer.json` |
| Unigram | Hugging Face `tokenizers` via `subword/hf.py` | `tokenizers/unigram/unigram_tokenizer.json` |

The final WordPiece model can be retrained with:

```bash
python3 tokenizers/wordpiece/train_wordpiece.py
```

Defaults: vocabulary size 32,000, minimum frequency 2, alphabet limit 1,000. Use `--vocab-size`, `--limit-alphabet`, and `--min-frequency` to change them.

The BPE model has a vocabulary of 32,000 tokens and 31,587 merges, trained on 8.58M word occurrences (159K word types) from a 100K-line sample. Training details are in `tokenizers/bpe/tokenizer/train_info.json`.

## Evaluation

Metric definitions are in [`STANDARD.md`](STANDARD.md). In short:

| Metric | Definition | Direction |
|---|---|---|
| `words` | whitespace-split words per line | — |
| `tokens` | tokens produced per line, without special tokens | — |
| `fertility` | tokens / words | lower is better |
| `chars_per_token` | characters / tokens | higher is better |
| `unk_rate_pct` | `[UNK]` tokens / tokens × 100 | lower is better |

Run the demo on a few sample sentences:

```bash
python evaluate.py --demo
```

Evaluate on the test set (appends rows to `results/comparison.csv`):

```bash
python evaluate.py --data data/test.txt --split test
```

### Results (test split, 2,891 lines, 203,343 words)

| Method | Vocab | Tokens | Fertility ↓ | Chars/token ↑ | UNK % |
|---|---:|---:|---:|---:|---:|
| BPE | 32,000 | 268,148 | 1.3187 | 4.5854 | 0.0369 |
| WordPiece | 32,000 | 265,478 | **1.3056** | **4.6315** | 0.0090 |
| Unigram | 32,000 | 287,759 | 1.4151 | 4.2729 | **0.0000** |

WordPiece produces the fewest tokens and the best compression on this test set. Unigram is the only method with zero unknown tokens, at the cost of more tokens per word. BPE falls in between on compression and has the highest unknown-token rate of the three.

## Web demo

The playground sends text to the API and shows the tokens, token IDs, character offsets, and metrics for each method.

**1. Start the backend** from the repository root:

```bash
uvicorn server.main:app --reload --port 8000
```

API docs are served at http://localhost:8000/docs.

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Service status (`ok` or `degraded`) and which models loaded |
| GET | `/methods` | Available methods, vocabulary sizes, and load errors |
| POST | `/analyze` | Body `{"method": "bpe" \| "wordpiece" \| "unigram", "text": "..."}`; returns the output of `analyze()` |

Texts are limited to 20,000 characters. An unknown method returns 404; a method whose model failed to load returns 503 while the other methods keep working.

Optional environment variable: `CORS_ORIGINS` (comma-separated; default `http://localhost:5173,http://127.0.0.1:5173`).

**2. Start the frontend** in a second terminal:

```bash
cd subword-lab
npm install
echo "VITE_API_URL=http://localhost:8000" > .env
npm run dev        # http://localhost:5173
```

Vite reads `.env` only at startup, so restart `npm run dev` after changing it. Without `VITE_API_URL`, the frontend falls back to a mock tokenizer for UI development only — its output is not produced by the real models.

See [`server/README.md`](server/README.md) and [`subword-lab/README.md`](subword-lab/README.md) for more detail.

## Notes

- `data/` and `raw/` are git-ignored. Regenerate `data/` with `preprocess/preprocess.py`.
- `subword-lab/node_modules/` is git-ignored; run `npm install` after cloning.
- Model paths are defined in `subword/registry.py`.
