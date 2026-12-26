<div align="center">

<img src="./client/public/logo.png" alt="Kivvi logo" width="120" />

# Kivvi — AI Creative Studio

### Biến câu chữ thành tác phẩm nghệ thuật AI.

Ứng dụng tạo ảnh AI full-stack: **React + Vite** ở frontend, **Express + Prisma + PostgreSQL** ở backend, và **ComfyUI (Stable Diffusion / FLUX)** chạy trên **Google Colab** qua tunnel ngrok. Studio có trợ lý chat **Kivvi**, thư viện ảnh, lịch sử tạo ảnh và lịch sử chat.

</div>

---

## Mục lục

- [Tổng quan](#tổng-quan)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Tính năng](#tính-năng)
- [Kiến trúc](#kiến-trúc)
- [Công nghệ](#công-nghệ)
- [Yêu cầu](#yêu-cầu)
- [Cài đặt và chạy](#cài-đặt-và-chạy)
- [Biến môi trường](#biến-môi-trường)
- [Docker](#docker)
- [Thiết lập AI trên Google Colab](#thiết-lập-ai-trên-google-colab)
- [Cơ sở dữ liệu](#cơ-sở-dữ-liệu)
- [Model và Theme](#model-và-theme)
- [API Reference](#api-reference)
- [Kiểm thử](#kiểm-thử)
- [Bảo mật](#bảo-mật)
- [Xử lý sự cố](#xử-lý-sự-cố)

---

## Tổng quan

Kivvi gồm ba phần:

| Lớp | Trách nhiệm | Thư mục |
| --- | --- | --- |
| **Client (React + Vite)** | Landing page, đăng nhập, studio tạo ảnh, chat, gallery, history | `client/` |
| **Backend (Express)** | Auth, validate, nghiệp vụ, điều phối ComfyUI, PostgreSQL, proxy ảnh | `server/` |
| **AI Inference (Colab)** | Script cài ComfyUI, workflow JSON, manifest model, tunnel ngrok | `infrastructure/ai-infusion/` |

Quy trình tạo ảnh: `PENDING → QUEUED → PROCESSING → COMPLETED` (hoặc `FAILED` / `CANCELLED`). Client theo dõi tiến độ qua SSE, có polling dự phòng. Ảnh hoàn tất được lưu vào `server/storage/` và trả về qua proxy của backend.

---

## Cấu trúc thư mục

```
ai-images-generator/
├── client/                       # React + Vite
│   ├── public/                   # Ảnh, video, logo dùng cho landing
│   └── src/
│       ├── pages/                # Landing, Login, Register, Generator, Gallery, History
│       ├── components/
│       │   ├── landing/          # Header, Hero, ScrollVideoHero, Archive, Dimensions, Models, Footer
│       │   ├── studio/           # StudioLayout (chat + prompt + presets + flows + settings)
│       │   └── ui/               # Modal, UserAvatar, GoogleSignInButton, arc-gallery, halo-reel, reveal
│       ├── contexts/             # AuthContext
│       ├── stores/               # Zustand: ChatStore, GenerationStore, ModelStore, ThemeStore
│       ├── services/             # Axios instance + interceptor refresh + SSE streamGeneration
│       └── lib/                  # Tiện ích (utils, google)
├── server/                       # Express + Prisma
│   ├── prisma/                   # schema.prisma, seed.js, database.utils.js
│   ├── src/
│   │   ├── config/               # env, jwt, cors, ai, llm, app
│   │   ├── controllers/          # auth, user, model, theme, generation, gallery, history, chat, preset
│   │   ├── services/             # auth, user, model, theme, generation, comfyui, image, storage, chat, chatHistory, history, preset
│   │   ├── routes/               # Route cho từng nhóm API
│   │   ├── middlewares/          # authenticate, error, not-found, rate-limit, validate, async-handler
│   │   ├── validator/            # auth, user, generation, common
│   │   └── errors/               # AppError và các lỗi con
│   └── test.service/             # Test service bằng Vitest
├── infrastructure/ai-infusion/
│   ├── colab/                    # setup.py, start_comfyui.py
│   ├── workflows/                # flux_dev.json, sd15.json, sdxl.json
│   └── model-manifest.json       # Ánh xạ model → checkpoint, workflow, theme
├── docker-compose.yml
├── pnpm-workspace.yaml
└── package.json
```

---

## Tính năng

### Landing page (`/`)
- **AtelHeader**: thanh điều hướng dính theo scroll, menu mobile, chuyển section mượt.
- **SectionRail**: rail cố định bên trái để nhảy nhanh giữa các section.
- **KivviHero**: hero với ảnh thẻ xoay, hiệu ứng đom đóm, gợi ý ý tưởng.
- **ScrollVideoHero**: 3 chương video cuộn trang (`/videos/banner1.mp4`, `banner2.mp4`, `banner3.mp4`).
- **AtelArchive**: vòng xoay tác phẩm (`HaloReel`) với ảnh `wall2`–`wall6`.
- **AtelDimensions**: khu vực giới thiệu phong cách kèm prompt mẫu.
- **AtelModels**: giới thiệu 5 model kèm ảnh `model1`–`model5`.
- **AtelFooter**: chân trang.
- Scroll-snap từng section, thanh tiến độ scroll, tôn trọng `prefers-reduced-motion`.

### Xác thực
- Đăng ký / đăng nhập bằng email + mật khẩu. Trang đăng nhập đi **2 bước**: nhập email, sau đó nhập mật khẩu.
- **Google Sign-In** (Google Identity Services) — bật khi có `GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID`.
- JWT **access token** lưu ở `localStorage`, **refresh token** lưu trong cookie `httpOnly`.
- Axios interceptor tự động gọi `/auth/refresh` khi gặp 401 rồi thử lại request.
- `/auth/me` kiểm tra phiên khi tải app; `App.jsx` chuyển hướng người dùng đã đăng nhập sang `/studio` và chặn route riêng tư khi chưa đăng nhập.

### Studio (`/studio`)
- **Chat với Kivvi**: nhập yêu cầu bằng ngôn ngữ tự nhiên; trợ lý trả lời và tạo prompt ảnh khi cần. Hội thoại được lưu trong DB, hiển thị ở sidebar, mở lại được.
- **Tạo ảnh từ prompt**: prompt, negative prompt, chọn model, tỉ lệ khung hình, số lượng ảnh (tối đa 4), seed.
- **Ảnh tham chiếu (Image-to-Image)**: tải ảnh lên để làm ảnh gốc, có thanh điều chỉnh `denoise`.
- **Prompt Presets**: lưu, áp dụng, xóa bộ prompt + cấu hình của người dùng.
- **Flows**: các mẫu luồng — Prompt → Image, Image → Image, Batch Generate (dùng được); Style Mixer (sắp ra mắt).
- **Theo dõi tiến độ**: stream SSE `/generation/:id/events`, hiển thị trạng thái, vị trí hàng đợi, seed; polling dự phòng; hỗ trợ hủy (cancel).
- **Settings**: bật/tắt `autoEnhance`, `emailNotifications`, `saveToGallery`; xem hồ sơ, đăng xuất.
- **Account menu**: quản lý tài khoản, điều khoản, đăng xuất.
- Chat có fallback định tuyến theo từ khóa ở client khi backend chưa cấu hình model.

### Gallery (`/gallery`)
- Lưới ảnh đã lưu, phân trang 20 ảnh/trang.
- Tải ảnh xuống (`?download=1`), xóa ảnh, tạo lại (regenerate) từ ảnh đã có, phóng to xem.

### History (`/history`)
- Tab **Chats**: danh sách hội thoại, mở lại, xóa, tạo chat mới.
- Tab **Generations**: lịch sử tạo ảnh, lọc theo trạng thái, phân trang, regenerate, xóa.

### Backend
- Xác thực JWT, refresh token có hash và thu hồi.
- Validate đầu vào, helmet, CORS, rate limit, chống injection, log bằng Pino.
- Proxy ảnh công khai `/api/v1/generation/image/:imageId` (dùng UUID thay cho auth vì thẻ `<img>` không gửi được header).
- Hỗ trợ upscale, hủy job, xóa generation.
- Lưu ảnh vào đĩa (`IMAGE_STORAGE_PATH`), phục vụ lại qua backend.

---

## Kiến trúc

```
┌────────────────────┐        HTTPS / JSON + SSE        ┌────────────────────┐
│   React + Vite     │  ───────────────────────────▶    │  Express Backend   │
│   Kivvi Studio     │  ◀───────────────────────────    │  /api/v1/*         │
└────────────────────┘                                  └─────────┬──────────┘
                                                                  │
                                     ┌────────────────────────────┼───────────────────────────┐
                                     │                            │                           │
                              ┌──────▼──────┐            ┌────────▼────────┐       ┌─────────▼────────┐
                              │ PostgreSQL  │            │   ComfyUI API   │       │  Gemini Chat     │
                              │  (Prisma)   │            │  (Colab + GPU)  │       │ (OpenAI-compat)  │
                              └─────────────┘            └─────────────────┘       └──────────────────┘
```

---

## Công nghệ

**Frontend**
`React 18` · `Vite 5` · `React Router 6` · `Axios` · `Tailwind CSS 3` · `Zustand` · `Framer Motion` · `React Hook Form` · `Zod` · `Lucide React`

**Backend**
`Node.js` · `Express 4` · `Prisma 5` · `PostgreSQL 15` · `jsonwebtoken` · `bcryptjs` · `Helmet` · `express-rate-limit` · `Pino` · `Zod` · `google-auth-library`

**AI & hạ tầng**
`Google Colab` · `ComfyUI` · `PyTorch` · `Safetensors` · `ngrok` · `Docker` + `Docker Compose` · `Vitest`

---

## Yêu cầu

| Thành phần | Phiên bản |
| --- | --- |
| Node.js | 20 trở lên |
| pnpm | 8 trở lên (workspace dùng pnpm) |
| PostgreSQL | 15 trở lên (hoặc dùng Docker) |
| Docker + Compose | Tùy chọn |
| Tài khoản Google Colab | Có GPU để chạy AI |
| Google OAuth Client ID | Tùy chọn, cho Google Sign-In |
| Gemini API key | Tùy chọn, cho trợ lý chat |

---

## Cài đặt và chạy

### 1. Clone repo

```bash
git clone https://github.com/PhuocTho169/ai-images-generator.git
cd ai-images-generator
```

### 2. Cài dependencies

```bash
pnpm install
```

### 3. Cấu hình backend

```bash
cp server/.env.example server/.env
# Sửa server/.env: DATABASE_URL, JWT secrets, COMFYUI_BASE_URL, (tùy chọn) GOOGLE_CLIENT_ID, GEMINI_API_KEY
```

> File `server/.env.example` có dòng `[TEMPLATE]` ở đầu. Có thể xóa dòng này khi tạo `server/.env`.

### 4. Tạo database và seed dữ liệu

```bash
cd server
pnpm prisma migrate dev --name init
pnpm prisma db seed
```

Seed tạo **6 model** và **5 theme** từ `server/prisma/seed.js`.

### 5. Chạy backend

```bash
cd server
pnpm dev          # → http://localhost:5000
```

### 6. Chạy frontend

```bash
cd client
pnpm dev          # → http://localhost:5173
```

Vite proxy `/api` sang `http://localhost:5000` (đổi bằng `VITE_API_PROXY_TARGET`). Dev server cho phép host `*.ngrok-free.dev` và `*.ngrok-free.app`.

---

## Biến môi trường

### `server/.env`

```env
NODE_ENV=development
PORT=5000

DATABASE_URL=postgresql://postgres:password@localhost:5432/ai_images_generator?schema=public

JWT_ACCESS_SECRET=replace_with_secure_random_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=replace_with_secure_random_secret
JWT_REFRESH_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173

# Google OAuth (tùy chọn)
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

# ComfyUI on Colab — chỉ dán URL tunnel
COMFYUI_BASE_URL=https://your-ngrok-url.ngrok-free.app
COMFYUI_API_TIMEOUT=120000
IMAGE_STORAGE_PATH=./storage/images

# Trợ lý chat Kivvi (tùy chọn). Để trống → dùng fallback theo từ khóa.
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
LLM_API_TIMEOUT=45000
```

### `client/.env` (tùy chọn)

```env
VITE_API_URL=/api/v1
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
VITE_API_PROXY_TARGET=http://localhost:5000
```

---

## Docker

```bash
docker-compose up -d      # chạy PostgreSQL + backend + frontend
docker-compose logs -f    # xem log
docker-compose down       # dừng
```

| Service | Cổng |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| PostgreSQL | `localhost:5435` (map từ 5432 trong container) |

Backend đọc `server/.env`; `DATABASE_URL` và một số biến được `docker-compose.yml` ghi đè cho môi trường container. `COMFYUI_BASE_URL` cần trỏ tới tunnel Colab đang chạy.

---

## Thiết lập AI trên Google Colab

1. Mở Google Colab với GPU runtime.
2. Tải các file trong `infrastructure/ai-infusion/colab/` lên Colab.
3. Chạy `setup.py` để kiểm tra GPU, cài dependencies, tải/cài ComfyUI và mở tunnel ngrok (hàm `start_ngrok` nằm trong `setup.py` và `start_comfyui.py`).
4. Hoặc chạy riêng `start_comfyui.py` để bật ComfyUI (cổng 8123) kèm tunnel.
5. Copy URL tunnel vào `COMFYUI_BASE_URL` trong `server/.env` rồi khởi động lại backend.

Workflow ComfyUI nằm trong `infrastructure/ai-infusion/workflows/`:
- `flux_dev.json` cho FLUX.1 Dev
- `sd15.json` cho các checkpoint SD 1.5
- `sdxl.json` cho SDXL

---

## Cơ sở dữ liệu

PostgreSQL + Prisma. Các model trong `server/prisma/schema.prisma`:

| Model | Mô tả |
| --- | --- |
| **User** | Tài khoản: username, email, googleId (tùy chọn), passwordHash, avatar, settings (JSON) |
| **RefreshToken** | Token làm mới đã hash, hết hạn, thu hồi (mỗi user một bản ghi) |
| **AiModel** | Checkpoint: name, slug, architecture (FLUX/SD15/SDXL), modelType, checkpointFilename, previewImage, isActive |
| **Theme** | Phong cách: name, slug, description, previewImage, defaultModelId |
| **Generation** | Một job tạo ảnh: prompt, negativePrompt, width, height, steps, cfgScale, seed, numberOfImages, taskType (TEXT2IMAGE/IMAGE2IMAGE/UPSCALE), denoise, sourceImageId, status, errorMessage, comfyPromptId |
| **GeneratedImage** | Ảnh đầu ra: generationId, userId, imageUrl, thumbnailUrl, filename, storageKey, width, height, inGallery |
| **PromptPreset** | Bộ prompt + thiết lập đã lưu của người dùng |
| **ChatConversation** | Hội thoại chat: title, updatedAt |
| **ChatMessage** | Một lượt chat: role (user/assistant), content, images (JSON), generationId |

Enum trạng thái: `PENDING · QUEUED · PROCESSING · COMPLETED · FAILED · CANCELLED`.

Quan hệ: User có nhiều RefreshToken, Generation, GeneratedImage, ChatConversation, PromptPreset; Theme có defaultModel; Generation thuộc User, AiModel, Theme (tùy chọn); GeneratedImage thuộc Generation; ChatMessage thuộc ChatConversation.

---

## Model và Theme

Model trong `server/prisma/seed.js` và `infrastructure/ai-infusion/model-manifest.json`:

| Model | Architecture | Checkpoint | Theme hỗ trợ |
| --- | --- | --- | --- |
| FLUX.1 Dev FP8 | FLUX | `flux1-dev-fp8.safetensors` | cinematic, digital-art, fantasy |
| DreamShaper 8 | SD 1.5 | `dreamshaper_8.safetensors` | anime, cinematic, realistic, fantasy, digital-art |
| Counterfeit v2.5 | SD 1.5 | `counterfeit-v2.5.safetensors` | anime, digital-art |
| Realistic Vision v5 | SD 1.5 | `realistic-vision-v5.safetensors` | realistic, everyday-life |
| EpicRealism Natural | SD 1.5 | `epicrealism_naturalSinRC1VAE.safetensors` | fantasy, digital-art |
| A-Zovya RPG v4 | SD 1.5 | `a-zovya-rpg-v4-vae.safetensors` | fantasy |

Text encoder/vae: `clip_1.safetensors`, `t5xxl_fp8_e4m3fn.safetensors`, `ae.safetensors`.

Theme (5): **Anime**, **Cinematic**, **Realistic**, **Fantasy**, **Digital Art**. Mỗi theme có ảnh preview và model mặc định.

> Lưu ý: danh sách model giới thiệu trên landing (`AtelModels.jsx`) hiển thị 5 model (không có A-Zovya RPG v4).

---

## API Reference

Base URL: `/api/v1`. Tất cả API (trừ ảnh công khai, health, đăng ký/đăng nhập) yêu cầu header `Authorization: Bearer <accessToken>`.

**Thành công**
```json
{ "success": true, "message": "...", "data": { } }
```

**Lỗi**
```json
{ "success": false, "message": "...", "error": { "code": "AI_SERVICE_UNAVAILABLE" } }
```

### Auth
| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `POST` | `/auth/register` | Đăng ký |
| `POST` | `/auth/login` | Đăng nhập |
| `POST` | `/auth/google` | Đăng nhập bằng Google credential |
| `POST` | `/auth/refresh` | Làm mới access token (dùng cookie refresh) |
| `POST` | `/auth/logout` | Đăng xuất |
| `GET` | `/auth/me` | Người dùng hiện tại |

### User
| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `GET` | `/user/me` | Hồ sơ |
| `PATCH` | `/user/me` | Cập nhật hồ sơ / avatar |
| `PATCH` | `/user/me/settings` | Cập nhật tùy chọn (`autoEnhance`, `emailNotifications`, `saveToGallery`) |
| `PATCH` | `/user/me/password` | Đổi mật khẩu |

### Model / Theme / Preset
| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `GET` | `/model` | Danh sách model |
| `GET` | `/model/:modelId` | Model theo ID |
| `GET` | `/model/slug/:slug` | Model theo slug |
| `PATCH` | `/model/:modelId/status` | Bật/tắt model |
| `GET` | `/theme` | Danh sách theme |
| `GET` | `/theme/:themeId` | Theme theo ID |
| `GET` | `/presets` | Danh sách prompt preset của người dùng |
| `POST` | `/presets` | Tạo preset |
| `PATCH` | `/presets/:presetId` | Sửa preset |
| `DELETE` | `/presets/:presetId` | Xóa preset |

### Generation
| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `POST` | `/generation` | Tạo job (hỗ trợ `initImage` để image-to-image) |
| `POST` | `/generation/upscale` | Tạo job upscale |
| `GET` | `/generation` | Danh sách generation của người dùng |
| `GET` | `/generation/:generationId/status` | Trạng thái job (client poll) |
| `GET` | `/generation/:generationId/events` | Stream SSE tiến độ |
| `POST` | `/generation/:generationId/cancel` | Hủy job |
| `DELETE` | `/generation/:generationId` | Xóa generation |
| `GET` | `/generation/image/:imageId` | Proxy ảnh công khai (`?download=1` để tải về) |

### Gallery / History
| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `GET` | `/gallery` | Ảnh trong gallery (`page`, `limit`) |
| `GET` | `/gallery/:generationId` | Ảnh của một generation |
| `DELETE` | `/gallery/:imageId` | Xóa ảnh |
| `GET` | `/history` | Lịch sử generation (lọc `status`) |
| `GET` | `/history/:generationId` | Chi tiết generation |
| `POST` | `/history/:generationId/regenerate` | Tạo lại với thiết lập điều chỉnh |

### Chat
| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `POST` | `/chat` | Gửi tin nhắn tới Kivvi; trả về `reply`, `imagePrompt`, `conversationId` |
| `GET` | `/chat/conversations` | Danh sách hội thoại |
| `GET` | `/chat/conversations/:id` | Chi tiết hội thoại + tin nhắn |
| `DELETE` | `/chat/conversations/:id` | Xóa hội thoại |
| `POST` | `/chat/conversations/:id/messages` | Thêm tin nhắn (lưu ảnh kết quả) |

### Health
| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `GET` | `/health` | Kiểm tra server (không nằm dưới `/api/v1`) |

### Trợ lý Kivvi
- Gọi model Gemini qua endpoint tương thích OpenAI; cấu hình bằng `GEMINI_API_KEY`, `GEMINI_MODEL`, `LLM_API_TIMEOUT` (xem `server/src/config/llm.config.js`).
- Khi người dùng muốn tạo ảnh, model trả lời ngắn rồi thêm dòng `IMAGE_PROMPT: <prompt tiếng Anh>`; backend tách dòng này thành `imagePrompt` để gọi `/generation`.
- Khi không có `GEMINI_API_KEY`, backend trả `configured: false`; frontend dùng fallback theo từ khóa.

---

## Kiểm thử

Backend đã cấu hình Vitest (`server/vitest.config.mts`). Hiện có một bộ test service:

```bash
cd server
npx vitest run
```

File test: `server/test.service/auth.service.test.mts` (mock Prisma, kiểm tra `auth.service`).

---

## Bảo mật

- Không commit file `.env`. `.gitignore` đã chặn `.env`, `.env.*` (vẫn cho phép `.env.example`).
- Dùng secret ngẫu nhiên mạnh cho JWT.
- Refresh token lưu trong cookie `httpOnly`; mật khẩu hash bằng bcrypt.
- Backend dùng Helmet, rate limit, CORS theo `CLIENT_URL` / `cors.config.js`, giới hạn body 25MB cho ảnh base64.
- **Quan trọng:** nếu secret từng bị đẩy lên GitHub, hãy đổi ngay các khóa đó (JWT secrets, Gemini API key, Google client secret nếu có, mật khẩu DB) vì chúng còn nằm trong lịch sử git.

---

## Xử lý sự cố

| Vấn đề | Cách xử lý |
| --- | --- |
| ComfyUI không kết nối được | Kiểm tra notebook Colab còn chạy, tunnel còn sống, `COMFYUI_BASE_URL` đúng |
| Tạo ảnh quá lâu / timeout | Tăng `COMFYUI_API_TIMEOUT`, giảm kích thước ảnh hoặc giải phóng VRAM |
| Lỗi đăng nhập | Kiểm tra JWT secret, cookie trong trình duyệt, xóa cache |
| Không kết nối database | Kiểm tra PostgreSQL, `DATABASE_URL`, đã chạy migrate |
| Tunnel hết hạn | Chạy lại script tunnel trong Colab, cập nhật `COMFYUI_BASE_URL` |
| Chat không trả lời | Đặt `GEMINI_API_KEY`; nếu trống sẽ dùng fallback từ khóa |
| Google Sign-In không hiện | Kiểm tra `GOOGLE_CLIENT_ID` và `VITE_GOOGLE_CLIENT_ID` |

Mã lỗi: `BAD_REQUEST` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `CONFLICT` (409), `VALIDATION_ERROR` (422), `DATABASE_ERROR` (500), `AI_SERVICE_UNAVAILABLE` (503).

---

<div align="center">
Làm bằng ❤️ và rất nhiều phút GPU.
</div>
