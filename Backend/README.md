# NextInterview AI — Backend

FastAPI REST API powering ultra-fast speech-to-text transcription via **Groq (Whisper)** and context-aware AI interview evaluation, scoring, and coaching via **Google Gemini**.

## Features

- **Fast Speech-to-Text (`/api/transcribe`):** Uses the **Groq API** (`whisper-large-v3` / `whisper-large-v3-turbo`) to transcribe browser-recorded `.webm`, `.ogg`, or `.mp4` audio clips with explicit locale support (`en-US`, `en-GB`).
- **Context-Aware AI Interviewer (`/api/chat`):** Uses **Google Gemini** (`google-genai`) to evaluate candidate responses against the conversation history, role title, experience level (`Beginner`, `Intermediate`, `Advanced`), and job description—returning:
  - Updated candidate score (`0–10`)
  - A polished, professional sample answer (`professional_answer`)
  - The next tailored interview question (`next_question`)
- **CORS Enabled:** Configured to accept requests from the Vite React frontend (`http://localhost:5173`).

## Tech Stack

- **Framework:** FastAPI + Uvicorn
- **Speech Recognition:** Groq API (Whisper)
- **LLM / Interview Engine:** Google Gemini API (`google-genai`)
- **Environment Management:** `python-dotenv`

## Project Structure

```text
Backend/
├── .venv/               # Local Python virtual environment (ignored in Git)
├── .env                 # GEMINI_API_KEY and GROQ_API_KEY
├── main.py              # FastAPI app and routes (/api/transcribe, /api/chat)
└── requirements.txt     # Python dependencies