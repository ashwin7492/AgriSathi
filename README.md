# AgriSathi — Node.js-first SLM Agriculture Assistant

## What is included
- Responsive web page (`public/`)
- Express REST API (`src/`)
- Local model integration through Ollama HTTP API
- Task 1 query extraction to JSON
- Task 2 local document retrieval + grounded answer prompt + abstention
- Knowledge source folder
- Python starter scripts for KCC cleaning and Task 1 evaluation

## Requirements
- Node.js 18+ (uses built-in `fetch`)
- npm
- Ollama installed locally: https://ollama.com/
- Python 3.10+ only for the data cleaning/evaluation scripts

## Setup
```bash
npm install
cp .env.example .env
ollama pull qwen2.5:0.5b
npm run dev
```
Open http://localhost:5000

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.
Keep Ollama running while using the web app.

## API
- `GET /api/health` — API and Ollama status
- `POST /api/understand` — body `{ "question": "..." }`
- `POST /api/answer` — body `{ "question": "...", "language": "Hindi" }`
- `GET /api/sources` — loaded `.txt` source files
- `POST /api/sources/reload` — reload knowledge base after adding files

## Add knowledge
Put verified official agricultural document text in `data/knowledge_base/*.txt`, then call `POST /api/sources/reload`.
Use state agricultural university Package of Practices, ICAR/KVK advisories and government scheme documents. Record source URL, download date and licence/terms in the assignment appendix. The included placeholder file is not an advice source.

## Assignment compliance status
This repository is a functional application scaffold, **not a finished ML research submission**.
Still required:
- Public KCC data acquisition and licence register
- Near-duplicate removal and manual data audit
- 100-item independent test set and contamination check
- Actual LoRA/QLoRA fine-tuning (not performed here)
- 7B–14B open instruct baseline and simple non-model baseline
- Groundedness and abstention labels/results for Task 2
- Per-language measured metrics
- Actual 4-bit quantization, memory and CPU tokens/sec measurements
- Offline/Android deployment verification
- Final report and model card

Never fabricate metrics, training logs, or deployment measurements.

## Safety requirements from the assignment
- Do not invent chemical dose, concentration or pre-harvest interval.
- Do not recommend banned/restricted chemicals; check current CIB list.
- No veterinary, human medical or personal financial advice.
- Every advisory must point to verified human help (nearest KVK/Kisan Call Centre).
- Abstention must be measured and reported prominently.

## Suggested next steps
1. Run the web app and confirm Ollama integration.
2. Obtain the public KCC dataset and official source documents.
3. Build robust multilingual retrieval (current lexical retriever is a baseline only).
4. Fine-tune and evaluate the selected SLM.
5. Replace baseline retrieval with tested multilingual retrieval and add verified help contacts.
