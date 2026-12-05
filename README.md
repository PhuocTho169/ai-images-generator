<div align="center">

<img src="./client/public/logo.png" alt="Kivvi logo" width="120" />

# Kivvi — AI Creative Studio

### Turn words into stunning AI artwork.

A full-stack AI image generator powered by **Stable Diffusion** and **FLUX** running on **Google Colab**, with a cinematic React studio, a Kivvi chat assistant, gallery, and generation history.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black&style=for-the-badge)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white&style=for-the-badge)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white&style=for-the-badge)](https://tailwindcss.com)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=nodedotjs&logoColor=white&style=for-the-badge)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white&style=for-the-badge)](https://expressjs.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql&logoColor=white&style=for-the-badge)](https://www.postgresql.org)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma&logoColor=white&style=for-the-badge)](https://www.prisma.io)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white&style=for-the-badge)](https://www.docker.com)

</div>

---

<div align="center">
  <img src="./client/public/banner1.png" alt="Kivvi showcase" width="100%" />
</div>

## 📖 Table of Contents

- [✨ Overview](#-overview)
- [🚀 Features](#-features)
- [🏗️ Architecture](#️-architecture)
- [🧰 Tech Stack](#-tech-stack)
- [📋 Prerequisites](#-prerequisites)
- [⚙️ Installation](#️-installation)
- [🔐 Configuration](#-configuration)
- [🐳 Docker Deployment](#-docker-deployment)
- [☁️ Google Colab AI Setup](#️-google-colab-ai-setup)
- [🗄️ Database](#️-database)
- [🎨 AI Models](#-ai-models)
- [🖼️ Themes](#️-themes)
- [🤖 Kivvi Chat Assistant](#-kivvi-chat-assistant)
- [📡 API Reference](#-api-reference)
- [🎯 Usage](#-usage)
- [📸 Gallery](#-gallery)
- [🛠️ Troubleshooting](#️-troubleshooting)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

## ✨ Overview

**Kivvi** is a complete AI image generation platform with a polished, editorial-style interface. Users describe what they want in natural language, pick a model and style, and receive high-quality generated images — all backed by GPU inference running for free on Google Colab.

The system is split into three clear layers:

| Layer | Responsibility |
| --- | --- |
| 🖥️ **Client (React)** | Landing page, authentication, generation studio, chat assistant, gallery, history, profile |
| ⚙️ **Backend (Node.js / Express)** | Auth, validation, business logic, ComfyUI orchestration, PostgreSQL, image proxy |
| 🎨 **AI Inference (Google Colab)** | ComfyUI workflows, model loading, GPU-accelerated generation, tunnel exposure |

## 🚀 Features

- 🔐 **Authentication** — Email/password with JWT access + refresh tokens, plus **Google Sign-In**
- 🎨 **AI Generation Studio** — Prompt, negative prompt, resolution, model selection, live status polling
- 🧠 **Kivvi Chat Assistant** — Conversational assistant that can turn a sentence into an image prompt
- 🖼️ **Multiple Models** — FLUX.1 Dev and a curated set of Stable Diffusion 1.5 checkpoints
- 🌌 **5 Artistic Themes** — Anime, Cinematic, Realistic, Fantasy, Digital Art
- 📚 **Gallery & History** — Browse, filter, download, delete, and regenerate previous work
- 👤 **Profile Management** — Update account details and change password
- 🔒 **Secure by Default** — Helmet, rate limiting, Joi/Zod validation, bcrypt, httpOnly refresh cookies
- 🐳 **Docker Ready** — One-command stack with PostgreSQL, backend, and frontend
- ☁️ **Free GPU Inference** — Google Colab + ComfyUI + ngrok/cloudflared tunnel

## 🏗️ Architecture

```
┌────────────────────┐        HTTPS / JSON        ┌────────────────────┐
│   React + Vite     │  ───────────────────────▶  │  Express Backend   │
│   (Kivvi Studio)   │  ◀───────────────────────  │  /api/v1/*         │
└────────────────────┘                            └─────────┬──────────┘
                                                            │
                                       ┌────────────────────┼────────────────────┐
                                       │                    │                    │
                                 ┌─────▼─────┐      ┌───────▼───────┐   ┌────────▼────────┐
                                 │ PostgreSQL│      │  ComfyUI API  │   │  Gemini Chat    │
                                 │  (Prisma) │      │ (Colab + GPU) │   │  (OpenAI-compat)│
                                 └───────────┘      └───────────────┘   └─────────────────┘
```

**Generation flow:** `PENDING → QUEUED → PROCESSING → COMPLETED` (or `FAILED` / `CANCELLED`). The client polls the status endpoint, and finished images are served through the backend image proxy.

## 🧰 Tech Stack

**Frontend**
`React 18` · `Vite` · `React Router` · `Axios` · `Tailwind CSS` · `Zustand` · `Framer Motion` · `React Hook Form` · `Zod` · `Lucide` icons

**Backend**
`Node.js` · `Express` · `Prisma ORM` · `PostgreSQL` · `JWT` · `bcrypt` · `Helmet` · `express-rate-limit` · `Pino` · `Zod`

**AI & Infrastructure**
`Google Colab` · `ComfyUI` · `PyTorch` · `Safetensors` · `ngrok` / `cloudflared` · `Docker` + `Docker Compose`

## 📋 Prerequisites

| Requirement | Version |
| --- | --- |
| 🟢 Node.js | v20 or higher |
| 📦 pnpm | v8 or higher |
| 🐘 PostgreSQL | v15 or higher (or Docker) |
| 🐳 Docker + Compose | Optional, recommended |
| ☁️ Google Colab account | For AI inference |
| 🔑 Google OAuth Client ID | For Google Sign-In (optional) |
| 🧠 Gemini API key | For the chat assistant (optional) |

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/PhuocTho169/ai-images-generator.git
cd ai-images-generator
```

### 2. Install dependencies (pnpm workspace)

```bash
pnpm install
```

### 3. Configure the server

```bash
cd server
cp .env.example .env
# Edit .env with your database, JWT secrets, Colab tunnel URL, and API keys
```

### 4. Set up the database

```bash
# Create tables
pnpm prisma migrate dev --name init

# Seed 6 AI models and 5 themes
pnpm prisma db seed
```

### 5. Start the backend

```bash
pnpm dev
# → http://localhost:5000
```

### 6. Start the frontend

```bash
cd ../client
cp .env.example .env   # if present
pnpm dev
# → http://localhost:5173
```

> 💡 The Vite dev server proxies `/api` to the backend, so the frontend works on both `localhost` and tunnel domains.

## 🔐 Configuration

### Server — `server/.env`

```env
# Application
NODE_ENV=development
PORT=5000

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/ai_images_generator?schema=public

# JWT Authentication
JWT_ACCESS_SECRET=replace_with_secure_random_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=replace_with_secure_random_secret
JWT_REFRESH_EXPIRES_IN=7d

# Application URLs
CLIENT_URL=http://localhost:5173

# Google Sign-In (optional)
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

# AI Infrastructure — paste only the ComfyUI tunnel URL
COMFYUI_BASE_URL=https://your-tunnel-url.ngrok-free.app
COMFYUI_API_TIMEOUT=120000
IMAGE_STORAGE_PATH=./storage/images

# Kivvi chat assistant (optional — falls back to keyword routing when empty)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
LLM_API_TIMEOUT=45000
```

### Client — `client/.env`

```env
VITE_API_URL=/api/v1
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

> ⚠️ **Never commit `.env` files or secrets.** Use strong random values for JWT secrets.

## 🐳 Docker Deployment

The easiest way to run the entire stack:

```bash
# Start PostgreSQL + backend + frontend
docker-compose up -d

# Follow logs
docker-compose logs -f

# Stop everything
docker-compose down
```

| Service | URL / Port |
| --- | --- |
| 🖥️ Frontend | http://localhost:5173 |
| ⚙️ Backend | http://localhost:5000 |
| 🐘 PostgreSQL | localhost:5435 (mapped from 5432) |

> The backend reads all app settings from `server/.env`. `COMFYUI_BASE_URL` must point to your running Colab tunnel.

## ☁️ Google Colab AI Setup

1. Open [Google Colab](https://colab.research.google.com/) and create a new notebook with a **GPU runtime**.
2. Upload the scripts from `infrastructure/ai-infusion/colab/`.
3. Run the complete setup (GPU check → dependencies → ComfyUI → tunnel):

```python
%run infrastructure/ai-infusion/colab/setup.py
```

4. Or run the pieces individually:

| Script | Purpose |
| --- | --- |
| `setup.py` | Full setup: GPU check, dependencies, ComfyUI, tunnel |
| `start_comfyui.py` | Start the ComfyUI server |
| `start_ngrok.py` | Open a public HTTPS tunnel |

5. Copy the public tunnel URL into `COMFYUI_BASE_URL` in `server/.env`, then restart the backend.

## 🗄️ Database

PostgreSQL with Prisma ORM. Core entities:

| Model | Description |
| --- | --- |
| **User** | Account with unique username/email, optional Google ID, hashed password |
| **RefreshToken** | Hashed refresh token with expiry and revocation |
| **AiModel** | Checkpoint metadata (name, slug, architecture, filename, preview) |
| **Theme** | Artistic style with preview image and default model |
| **Generation** | A generation job: prompt, settings, status, timestamps |
| **GeneratedImage** | Output image belonging to a generation and optionally a user's gallery |

**Status enum:** `PENDING` · `QUEUED` · `PROCESSING` · `COMPLETED` · `FAILED` · `CANCELLED`

**Relationships:** a User has many refresh tokens and generations; a Theme has a default model; a Generation belongs to a User, a Model, and optionally a Theme; a GeneratedImage belongs to a Generation.

## 🎨 AI Models

| Model | Architecture | Size | Best For |
| --- | --- | --- | --- |
| **FLUX.1 Dev FP8** | FLUX | ~11.1 GB | Cinematic, digital art, fantasy |
| **DreamShaper 8** | SD 1.5 | ~2.0 GB | Versatile photo & art |
| **Counterfeit v2.5** | SD 1.5 | ~7.2 GB | Anime & illustration |
| **Realistic Vision v5** | SD 1.5 | ~4.0 GB | Photorealism |
| **EpicRealism Natural** | SD 1.5 | ~2.0 GB | Natural, organic styles |
| **A-Zovya RPG v4** | SD 1.5 | ~5.3 GB | RPG & fantasy art |

Text encoders: `clip_1.safetensors`, `t5xxl_fp8_e4m3fn.safetensors` · VAE: `ae.safetensors`

Model-to-workflow mappings live in `infrastructure/ai-infusion/model-manifest.json` and are seeded into the database.

## 🖼️ Themes

| Theme | Description | Suggested Models |
| --- | --- | --- |
| 🌸 **Anime** | Japanese anime and manga illustrations | Counterfeit v2.5, DreamShaper 8 |
| 🎬 **Cinematic** | Dramatic lighting and movie stills | FLUX.1 Dev, DreamShaper 8 |
| 📷 **Realistic** | Lifelike daily-life photography | Realistic Vision v5, EpicRealism, FLUX.1 Dev |
| 🐉 **Fantasy** | Magical worlds and creatures | A-Zovya RPG, DreamShaper 8 |
| 🎨 **Digital Art** | Concept art and stylized characters | DreamShaper 8, FLUX.1 Dev |

Each theme carries a preview image, a default model, and suggested positive/negative prompt modifiers. The studio auto-selects a compatible model but lets the user override it.

## 🤖 Kivvi Chat Assistant

Kivvi is the studio's built-in assistant, backed by **Gemini** through an OpenAI-compatible endpoint:

- 💬 Answers normal conversation, ideas, and troubleshooting in the user's language
- 🖌️ When the user wants a picture, it emits a rich English image prompt that is forwarded to ComfyUI
- 🔁 Falls back to built-in keyword routing when `GEMINI_API_KEY` is empty, so the app works without a key

## 📡 API Reference

Base URL: `/api/v1` · All responses follow a consistent envelope.

**Success**
```json
{ "success": true, "message": "Generation created successfully", "data": { "id": "...", "status": "QUEUED" } }
```

**Error**
```json
{ "success": false, "message": "AI inference service is unavailable", "error": { "code": "AI_SERVICE_UNAVAILABLE" } }
```

### 🔐 Auth
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/auth/login` | Log in |
| `POST` | `/auth/google` | Sign in with Google |
| `POST` | `/auth/refresh` | Refresh the access token |
| `POST` | `/auth/logout` | Log out |
| `GET` | `/auth/me` | Get the current user |

### 👤 User
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/user/me` | Get profile |
| `PATCH` | `/user/me` | Update profile |
| `PATCH` | `/user/me/password` | Change password |

### 🎨 Models & Themes
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/model` | List all models |
| `GET` | `/model/:modelId` | Get model by ID |
| `GET` | `/model/slug/:slug` | Get model by slug |
| `PATCH` | `/model/:modelId/status` | Toggle model active status |
| `GET` | `/theme` | List all themes |
| `GET` | `/theme/:themeId` | Get theme by ID |

### ✨ Generation
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/generation` | Create a generation job |
| `GET` | `/generation` | List the user's generations |
| `GET` | `/generation/:generationId/status` | Poll generation status |
| `POST` | `/generation/:generationId/cancel` | Cancel a generation |
| `GET` | `/generation/image/:imageId` | Public image proxy |

### 🖼️ Gallery & History
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/gallery` | List gallery images |
| `GET` | `/gallery/:generationId` | Images for a generation |
| `DELETE` | `/gallery/:imageId` | Delete an image |
| `GET` | `/history` | List generation history |
| `GET` | `/history/:generationId` | Get generation detail |
| `POST` | `/history/:generationId/regenerate` | Regenerate with tweaks |

### 🤖 Chat
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/chat` | Send a message to the Kivvi assistant |

### ❤️ Health
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Server health check |

## 🎯 Usage

### 1. Sign up / Sign in
1. Open the landing page at `/`
2. Click **Enter the Studio**
3. Sign in with email + password (two-step flow) or with **Google**

### 2. Generate images
1. **Describe** what you want in the prompt box (or ask Kivvi)
2. **Choose a model** from the loaded list
3. **Set resolution** (e.g. 1024 × 1024) and optionally a negative prompt
4. **Generate** — the job moves through `QUEUED → PROCESSING → COMPLETED`
5. **Preview**, **download**, or **save** results to your gallery

### 3. Browse & revisit
- **Gallery** — grid of your saved images with filters and pagination
- **History** — every generation with its prompt, model, theme, and status
- **Regenerate** — rerun a past generation with adjusted settings

## 📸 Gallery

<div align="center">
  <img src="./client/public/banner2.png" alt="Kivvi artwork" width="49%" />
  <img src="./client/public/banner3.png" alt="Kivvi artwork" width="49%" />
  <br />
  <img src="./client/public/wall2.png" alt="Kivvi artwork" width="32%" />
  <img src="./client/public/wall4.png" alt="Kivvi artwork" width="32%" />
  <img src="./client/public/wall5.png" alt="Kivvi artwork" width="32%" />
</div>

## 🛠️ Troubleshooting

| Problem | Fix |
| --- | --- |
| 🔌 **ComfyUI unavailable** | Ensure the Colab notebook is running and the tunnel is active; verify `COMFYUI_BASE_URL` |
| ⏱️ **Generation timeout** | Increase `COMFYUI_API_TIMEOUT`, free GPU memory, or try a smaller resolution |
| 🔑 **Authentication errors** | Check JWT secrets, enable cookies, and clear the browser cache |
| 🐘 **Database connection** | Confirm PostgreSQL is running and `DATABASE_URL` is correct; run migrations |
| 🌐 **Tunnel expired** | Restart the tunnel script in Colab and update `COMFYUI_BASE_URL` |
| 🤖 **Chat not responding** | Set `GEMINI_API_KEY`; otherwise the built-in keyword fallback is used |

### Error codes

| Code | HTTP | Meaning |
| --- | --- | --- |
| `BAD_REQUEST` | 400 | Invalid request data |
| `UNAUTHORIZED` | 401 | Missing or invalid authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Duplicate resource or constraint violation |
| `VALIDATION_ERROR` | 422 | Validation failed |
| `DATABASE_ERROR` | 500 | Database operation failed |
| `AI_SERVICE_UNAVAILABLE` | 503 | ComfyUI or tunnel unavailable |

## 🤝 Contributing

1. Fork the repository
2. Create a branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m "Add some amazing feature"`
4. Push: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

Licensed under the **MIT License** — see the `LICENSE` file for details.

---

<div align="center">

Made with ❤️ and a lot of GPU minutes.

⭐ **Star this repo if you like it!**

</div>
