# Adaptive AI Engine

Adaptive AI Engine is a full-stack AI storytelling application that combines a React frontend, a FastAPI backend, a local Ollama text-generation pipeline, and multilingual narration playback. The project is designed as a portfolio-grade implementation of prompt-controlled LLM generation with a polished user interface and production-style separation between UI, orchestration, and AI services.

## Overview

This project demonstrates how to build an AI product around two distinct capabilities:

- controlled text generation through a local large language model
- multilingual narration playback through a backend speech layer

Users can enter a prompt, choose a target story language, adjust generation style through temperature modes, generate story content, and request narration in another supported language.

## Core Capabilities

- Local LLM generation through Ollama
- FastAPI orchestration for text generation, translation-style narration preparation, and speech synthesis
- React and Vite frontend with animated presentation and cinematic reading view
- Prompt-driven language control for story generation
- Multilingual narration pipeline for Hindi, Japanese, Arabic, Spanish, French, and English
- Story-focused UI with ambient playback support

## Tech Stack

### Frontend

- React 19
- Vite
- Tailwind CSS
- Framer Motion
- OGL / animated ribbon background
- Axios

### Backend

- Python 3.12
- FastAPI
- Uvicorn
- Requests
- `edge-tts` for multilingual narration audio

### AI Layer

- Ollama
- `llama3` as the local text-generation model

## Architecture

The application uses a split architecture:

1. The frontend collects prompt input, generation mode, story language, and narration language.
2. The backend constructs a task-specific prompt and forwards it to Ollama.
3. Ollama returns story text in the requested language.
4. If narration language differs from story language, the backend first prepares narration text in the requested speech language.
5. The backend generates narration audio and returns it to the frontend.
6. The frontend plays the resulting audio and renders the story in an immersive reading layout.

## Repository Structure

```text
adaptive_ai_engine/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── routes/
│   │   │   └── generate.py
│   │   └── services/
│   │       ├── edge_tts_service.py
│   │       ├── ollama_service.py
│   │       ├── prompt_builder.py
│   │       └── temperature.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Prerequisites

Before running the project, make sure the following are installed:

- Python 3.12
- Node.js 18 or newer
- npm
- Ollama

## Installation

### 1. Clone the repository

```powershell
git clone https://github.com/your-username/adaptive_ai_engine.git
cd adaptive_ai_engine
```

### 2. Install backend dependencies

```powershell
cd backend
python -m pip install -r requirements.txt
cd ..
```

### 3. Install frontend dependencies

```powershell
cd frontend
npm install
cd ..
```

### 4. Install and prepare the Ollama model

```powershell
ollama pull llama3
```

If Ollama is not already running in the background, start it:

```powershell
ollama serve
```

Ollama should be available at:

```text
http://localhost:11434
```

## Running the Project

### Start the backend

From the `backend` folder:

```powershell
uvicorn app.main:app --reload --port 8001
```

Backend base URL:

```text
http://localhost:8001
```

### Start the frontend

From the `frontend` folder:

```powershell
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Required Commands

### Backend

Install dependencies:

```powershell
python -m pip install -r requirements.txt
```

Run development server:

```powershell
uvicorn app.main:app --reload --port 8001
```

Quick Python validation:

```powershell
python -m compileall app
```

### Frontend

Install dependencies:

```powershell
npm install
```

Run development server:

```powershell
npm run dev
```

Lint the frontend:

```powershell
npm run lint
```

## How the AI Workflow Works

### Story generation

- The frontend sends prompt data to `POST /generate`
- The backend maps generation mode to a temperature value
- The backend builds a task-specific prompt for the requested language
- Ollama generates the final response using `llama3`

### Narration generation

- The frontend sends narration requests to `POST /generate/narrate`
- If necessary, the backend first prepares narration text in the requested narration language
- The speech service generates audio for the selected language
- The frontend plays the audio and optionally overlays ambient background sound

## Supported Narration Languages

The current narration layer is configured for:

- English
- Hindi
- Spanish
- French
- Japanese
- Arabic

## Notes for First Run

- Ollama must be running before the backend can generate story text.
- The first narration request may take slightly longer than later requests depending on network conditions and runtime initialization.
- If a narration request fails, verify that the backend is running and that outbound network access is available for the narration service.

## Troubleshooting

### Backend starts but story generation fails

Check that Ollama is running and that `llama3` is installed:

```powershell
ollama list
```

### Frontend loads but narration does not play

Check that:

- the backend is running on port `8001`
- the frontend is running on port `5173`
- the browser allows audio playback after user interaction

### Reinstall backend dependencies

If you need to refresh the Python environment:

```powershell
cd backend
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

## Why This Project Matters

This project is more than a basic chatbot demo. It showcases:

- prompt engineering
- local-model orchestration
- frontend and backend AI integration
- multilingual narration workflow
- product-oriented UX decisions around AI interaction

It is built to communicate practical AI engineering ability, not only model usage.
