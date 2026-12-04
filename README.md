# AI Images Generator

A complete AI Images Generator web application that allows users to generate AI images from text prompts using pretrained Stable Diffusion and FLUX models hosted on Google Colab.

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Architecture](#project-architecture)
4. [Folder Structure](#folder-structure)
5. [Prerequisites](#prerequisites)
6. [Installation](#installation)
   - [Clone the Repository](#clone-the-repository)
   - [Backend Setup](#backend-setup)
   - [Frontend Setup](#frontend-setup)
   - [Docker Setup](#docker-setup)
   - [Google Colab Setup](#google-colab-setup)
7. [Configuration](#configuration)
8. [Database](#database)
9. [AI Models](#ai-models)
10. [Themes](#themes)
11. [API Documentation](#api-documentation)
12. [Usage](#usage)
13. [Troubleshooting](#troubleshooting)

## Project Overview

The AI Images Generator is a full-stack web application that enables users to create stunning AI-generated images using advanced diffusion models (Stable Diffusion and FLUX) through a modern web interface. The system architecture follows a three-layer design:

- **Client (React)**: User interface for landing page, authentication, generation studio, gallery, and profile management
- **Backend (Node.js/Express)**: API gateway handling authentication, business logic, ComfyUI communication, and database operations
- **AI Inference (Google Colab)**: GPU-accelerated AI model execution using ComfyUI and Ngrok tunnels

**Key Features:**
- User authentication (Sign In/Sign Up)
- AI image generation with multiple models and themes
- Protected generation studio with theme and model selection
- Image gallery and generation history
- Docker deployment support
- Google Colab integration for GPU inference
- Ngrok tunneling for public API access

## Technology Stack

### Frontend
- **React** (JSX, function components + hooks)
- **Vite** for development server and building
- **React Router DOM** for routing
- **Axios** for API communication
- **Tailwind CSS** for styling (custom "Narravo Atelier" brand palette)
- **Zustand** for lightweight client state
- **Framer Motion** for animations (available, used sparingly)

### Backend
- **Node.js** with **Express.js**
- **TypeScript** for type safety
- **PostgreSQL** database
- **Prisma ORM** for database access
- **Joi** for request validation
- **JWT Authentication** with refresh tokens
- **bcrypt** for password hashing
- **Winston** for structured logging
- **Helmet** for security headers

### AI Infrastructure
- **Google Colab** for GPU computation
- **Python** with PyTorch
- **ComfyUI** for workflow management
- **Ngrok** for HTTPS tunneling
- **Safetensors** for model files

### Infrastructure
- **Docker** and **Docker Compose**
- **Environment Variables** (.env files)

## Project Architecture

The application follows a clean three-layer architecture with strict separation of concerns:

### Layer 1: Client (React)
- Landing Page rendering
- Authentication interfaces (Login/Register)
- AI Generator Studio
- Prompt input and configuration
- Model and theme selection
- Generation progress tracking
- Generated image preview
- Image gallery
- Generation history
- User profile

### Layer 2: Backend (Node.js/Express)
- Authentication and authorization
- User management
- Request validation (Joi)
- Business logic (services)
- Model configuration management
- AI generation job management
- ComfyUI API communication
- PostgreSQL database operations
- Error handling and logging

### Layer 3: AI Inference (Google Colab)
- ComfyUI workflow execution
- Model loading and configuration
- Text encoder and VAE management
- GPU-accelerated image generation
- Ngrok HTTPS tunnel exposure

## Folder Structure

```
ai-images-generator/
├── client/                    # React frontend
│   ├── index.html             # Vite entry (loads brand fonts: Space Grotesk, Material Symbols)
│   ├── tailwind.config.cjs    # Tailwind config — Narravo Atelier brand palette
│   ├── src/
│   │   ├── index.css          # Design tokens + shared component classes
│   │   ├── App.jsx            # Authenticated app shell (fixed header, footer, outlet)
│   │   ├── main.jsx           # Entry point
│   │   ├── routes.jsx         # Router definitions (createBrowserRouter)
│   │   ├── pages/             # Page components
│   │   │   ├── LandingPage.jsx    # Narravo Atelier marketing landing
│   │   │   ├── LoginPage.jsx      # Two-step login (email → password)
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── GeneratorPage.jsx  # Studio: themes, models, settings, preview
│   │   │   ├── GalleryPage.jsx    # Private image archive
│   │   │   ├── HistoryPage.jsx    # Generation process log
│   │   │   └── ProfilePage.jsx    # Account, security, settings
│   │   ├── components/
│   │   │   └── landing/       # Narravo section components (header, hero,
│   │   │                      #   archive, dimensions, models, process,
│   │   │                      #   studio, CTAs, footer)
│   │   ├── contexts/          # AuthContext (JWT session)
│   │   ├── services/          # Axios API client
│   │   ├── stores/            # Zustand stores
│   │   ├── constants/         # Static constants
│   │   ├── hooks/             # Custom React hooks
│   │   ├── types/             # Shared types/constants
│   │   └── utils/             # Utility functions
│   ├── .env.example           # Client environment variables
│   ├── Dockerfile             # Frontend Docker file
│   └── package.json           # Client dependencies
│
├── server/                   # Node.js backend
│   ├── prisma/               # Prisma ORM
│   │   ├── schema.prisma     # Database schema
│   │   ├── migrations/       # Database migrations
│   │   └── seed.ts           # Seed data
│   ├── src/
│   │   ├── config/           # Configuration files
│   │   │   ├── env.config.ts
│   │   │   ├── cors.config.ts
│   │   │   ├── jwt.config.ts
│   │   │   ├── ai.config.ts
│   │   │   └── app.config.ts
│   │   ├── controllers/      # HTTP controllers
│   │   │   ├── auth.controller.ts
│   │   │   ├── user.controller.ts
│   │   │   ├── model.controller.ts
│   │   │   ├── generation.controller.ts
│   │   │   ├── gallery.controller.ts
│   │   │   └── history.controller.ts
│   │   ├── services/         # Business logic services
│   │   │   ├── auth.service.ts
│   │   │   ├── user.service.ts
│   │   │   ├── model.service.ts
│   │   │   ├── generation.service.ts
│   │   │   ├── comfyui.service.ts
│   │   │   ├── image.service.ts
│   │   │   ├── gallery.service.ts
│   │   │   └── history.service.ts
│   │   ├── middlewares/      # Express middlewares
│   │   │   ├── auth.middleware.ts
│   │   │   ├── error.middleware.ts
│   │   │   ├── validate.middleware.ts
│   │   │   ├── rate-limit.middleware.ts
│   │   │   ├── async-handler.middleware.ts
│   │   │   └── not-found.middleware.ts
│   │   ├── validator/        # Joi validation schemas
│   │   │   ├── auth.validator.ts
│   │   │   ├── user.validator.ts
│   │   │   ├── generation.validator.ts
│   │   │   └── common.validator.ts
│   │   ├── errors/           # Custom error classes
│   │   │   ├── AppError.ts
│   │   │   ├── BadRequestError.ts
│   │   │   ├── UnauthorizedError.ts
│   │   │   ├── ForbiddenError.ts
│   │   │   ├── NotFoundError.ts
│   │   │   ├── ConflictError.ts
│   │   │   ├── ValidationError.ts
│   │   │   ├── DatabaseError.ts
│   │   │   └── AIServiceError.ts
│   │   ├── database/         # Database utilities
│   │   │   ├── prisma.ts
│   │   │   └── database.utils.ts
│   │   ├── utils/            # Helper utilities
│   │   ├── types/            # Type definitions
│   │   ├── app.ts            # Express app setup
│   │   └── server.ts         # Server entry point
│   ├── .env.example          # Server environment variables
│   ├── Dockerfile            # Backend Docker file
│   └── package.json          # Server dependencies
│
├── infrastructure/           # Docker and deployment configs
│
├── ai-infusion/            # Google Colab AI inference
│   ├── colab/                # Colab setup scripts
│   │   ├── setup.py
│   │   ├── start_comfyui.py
│   │   ├── start_ngrok.py
│   │   └── README.md
│   └── workflows/            # ComfyUI workflow JSON files
│       ├── flux_dev.json
│       ├── sd15.json
│       └── sdxl.json
│   └── model-manifest.json   # Model configuration manifest
│
├── .gitignore              # Git ignore file
├── pnpm-workspace.yaml     # pnpm workspace configuration
├── package.json            # Root package.json
└── README.md               # Project documentation

```
#### Client Design System — "Narravo Atelier"

The client uses a single light "editorial gallery" theme. Design tokens live in
`client/tailwind.config.cjs` (colors) and `client/src/index.css` (CSS variables
and shared component classes).

**Brand palette (Tailwind color keys):**

| Token        | Hex       | Usage                              |
|--------------|-----------|------------------------------------|
| `blue`       | `#5267F5` | Primary accent (DEFAULT) + `deep` |
| `purple`     | `#8055E8` | Secondary accent (DEFAULT) + `deep` |
| `charcoal`   | `#171827` | Headings / primary text           |
| `muted`      | `#686B80` | Body text                         |
| `subtle`     | `#999BAA` | Captions / tertiary text          |
| `border`     | `#E8E8F0` | Hairline borders                  |
| `lavender`   | `#F1EDFF` | Tinted backgrounds / badges       |
| `light-blue` | `#E8EDFF` | Tinted backgrounds                |
| `surface`    | `#F7F8FC` | Alternate section background      |

**Font:** Space Grotesk (Google Fonts, loaded in `client/index.html`).
Icons: Google Material Symbols Outlined (also loaded in `index.html`).

**Shared component classes (index.css `@layer components`):**

- `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ghost` — buttons (rounded-sm, uppercased letterspaced labels)
- `.panel` — white card with hairline border + soft shadow
- `.field-label`, `.field-input` — form fields
- `.badge`, `.eyebrow`, `.section-title` — typographic accents
- `.nav-link` — uppercase letterspaced navigation links

All pages auth (Login, Register, Studio, Gallery, History, Profile) and the
authenticated shell (`App.jsx`) reuse these classes so the whole app matches
the landing page.

## Prerequisites

Before running the application, ensure you have the following installed:

- **Node.js** v20 or higher
- **pnpm** v8 or higher (package manager)
- **PostgreSQL** v15 or higher (or Docker)
- **Google Colab** account (for AI inference)
- **Git** for version control

### Python Dependencies (for Colab)
- Python 3.10+
- PyTorch with CUDA support
- Transformers
- Diffusers
- NumPy
- Pillow

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/ai-images-generator.git
cd ai-images-generator
```

### 2. Backend Setup

```bash
# Install root dependencies
pnpm install

# Install server dependencies
cd server
pnpm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
pnpm prisma migrate dev --name init

# Start the server
pnpm dev
```

### 3. Frontend Setup

```bash
# Install client dependencies (already in workspace)
cd ../client
pnpm install

# Start the development server
pnpm dev
```

The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:5000`.

### 4. Docker Setup

```bash
# Start all services with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### 5. Google Colab Setup

1. Open Google Colab and create a new notebook
2. Upload the Colab setup scripts from `infrastructure/ai-infusion/colab/`
3. Run the setup script:
   ```python
   %run infrastructure/ai-infusion/colab/setup.py
   ```
4. Or use the individual scripts:
   - `setup.py` - Complete setup (GPU check, dependencies, ComfyUI, Ngrok)
   - `start_comfyui.py` - Start ComfyUI server
   - `start_ngrok.py` - Start Ngrok tunnel

5. After setup, note the Ngrok URL and update the `COMFYUI_BASE_URL` in your server `.env` file

## Configuration

### Environment Variables

Create `.env` files in both the server and client directories.

#### Server (.env)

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

# AI Infrastructure
COMFYUI_BASE_URL=https://your-ngrok-url.ngrok-free.app
COMFYUI_API_TIMEOUT=120000
IMAGE_STORAGE_PATH=./storage/images

# Ngrok (configured on Colab, not exposed to Node.js)
NGROK_AUTHTOKEN=your_ngrok_auth_token
```

#### Client (.env.example)

```env
VITE_API_URL=http://localhost:5000/api/v1
```

### Configuration Files

The server has separate configuration modules:

- **env.config.ts** - Validates and exports all environment variables
- **cors.config.ts** - CORS configuration
- **jwt.config.ts** - JWT token generation and verification
- **ai.config.ts** - AI inference configuration
- **app.config.ts** - Application settings

## Database

The application uses PostgreSQL with Prisma ORM. The schema includes the following entities:

### User
- id (UUID, primary key)
- username (String, unique)
- email (String, unique)
- passwordHash (String, hashed with bcrypt)
- avatar (String, default avatar URL)
- createdAt/updatedAt timestamps

### RefreshToken
- id (UUID, primary key)
- userId (UUID, foreign key to User)
- tokenHash (String, hashed refresh token)
- expiresAt (DateTime)
- revokedAt (DateTime, optional)
- createdAt timestamp

### AIModel
- id (UUID, primary key)
- name (String)
- slug (String, unique)
- description (String)
- architecture ("FLUX", "SD15", "SDXL")
- modelType ("checkpoint", "loras")
- checkpointFilename (String)
- previewImage (String, optional)
- isActive (Boolean)
- createdAt/updatedAt timestamps

### Theme
- id (UUID, primary key)
- name (String)
- slug (String, unique)
- description (String)
- previewImage (String)
- defaultModelId (UUID, foreign key to AIModel)
- isActive (Boolean)
- createdAt/updatedAt timestamps

### Generation
- id (UUID, primary key)
- userId (UUID, foreign key to User)
- modelId (UUID, foreign key to AIModel)
- themeId (UUID, foreign key to Theme, optional)
- prompt (String)
- negativePrompt (String, optional)
- width (Int)
- height (Int)
- steps (Int)
- cfgScale (Float)
- seed (String, optional)
- status (GenerationStatus enum)
- errorMessage (String, optional)
- comfyPromptId (String, optional)
- createdAt/completedAt timestamps

### GeneratedImage
- id (UUID, primary key)
- generationId (UUID, foreign key to Generation)
- imageUrl (String, URL to stored image)
- thumbnailUrl (String, optional)
- filename (String)
- width (Int)
- height (Int)
- createdAt timestamp

### GenerationStatus Enum
- PENDING
- QUEUED
- PROCESSING
- COMPLETED
- FAILED
- CANCELLED

### Relationships
- User has many RefreshTokens, Generations, and GeneratedImages
- AIModel has many Generations
- Theme has many Generations and one default AIModel
- Generation belongs to User, Model, and optionally Theme
- GeneratedImage belongs to Generation

### Indexes and Constraints
- Unique constraints on User.email and User.username
- Foreign key relationships with cascading rules
- Indexes on Generation.status, Generation.userId, and GeneratedImage.generationId

## AI Models

The application supports the following pretrained models:

### Checkpoint Models
1. **flux1-dev-fp8** - FLUX.1 Dev FP8 (11.08 GB) - Architecture: FLUX
2. **dreamshaper_8** - DreamShaper 8 (1.99 GB) - Architecture: SD15
3. **counterfeit-v2.5** - Counterfeit v2.5 (7.17 GB) - Architecture: SD15
4. **epicrealism_naturalSinRC1VAE** - EpicRealism Natural (1.99 GB) - Architecture: SD15
5. **a-zovya-rpg-v4-vae** - A-Zovya RPG v4 (5.28 GB) - Architecture: SD15
6. **realistic-vision-v5** - Realistic Vision v5 (3.97 GB) - Architecture: SD15

### Text Encoders
- clip_1.safetensors - CLIP text encoder
- t5xxl_fp8_e4m3fn.safetensors - T5XXL FP8 text encoder

### VAE
- ae.safetensors - VAE model

### Model Manifest

The model-manifest.json maps model IDs to checkpoint filenames and compatible workflows:

```json
{
  "models": [
    {
      "id": "flux1-dev-fp8",
      "name": "FLUX.1 Dev FP8",
      "architecture": "FLUX",
      "checkpoint": "flux1-dev-fp8.safetensors",
      "workflow": "flux_dev.json",
      "text_encoders": ["clip_1.safetensors", "t5xxl_fp8_e4m3fn.safetensors"],
      "vae": "ae.safetensors",
      "supported_themes": ["cinematic", "digital-art", "fantasy"]
    }
    // ... other models
  ]
}
```

## Themes

The application supports the following artistic themes:

### 8.1 Anime
- **Description**: Japanese anime-inspired artwork, manga illustrations
- **Suggested Models**: Counterfeit v2.5, other anime models
- **Supported Architectures**: SD15

### 8.2 Cinematic
- **Description**: Cinematic compositions, dramatic lighting, professional movie stills
- **Suggested Models**: FLUX.1 Dev FP8, DreamShaper 8
- **Supported Architectures**: FLUX, SD15

### 8.3 Realistic / Everyday Life
- **Description**: Realistic daily-life photography, natural human expressions
- **Suggested Models**: Realistic Vision v5, EpicRealism Natural Sin RC1, FLUX.1 Dev FP8
- **Supported Architectures**: SD15, FLUX

### 8.4 Fantasy
- **Description**: Fantasy environments, magical creatures, medieval worlds
- **Suggested Models**: A-Zovya RPG, DreamShaper 8
- **Supported Architectures**: SD15

### 8.5 Digital Art
- **Description**: Concept art, digital illustrations, stylized characters
- **Suggested Models**: DreamShaper 8, FLUX.1 Dev FP8
- **Supported Architectures**: SD15, FLUX

Each theme includes:
- Theme ID and name
- Description
- Preview image
- Default model
- Suggested positive prompt modifiers
- Suggested negative prompt modifiers
- Supported model architectures

Theme selection automatically suggests an appropriate model, but users can manually change the model.

## API Documentation

The application provides a RESTful API at `/api/v1/`. All responses follow a consistent JSON structure:

### Success Response
```json
{
  "success": true,
  "message": "Generation created successfully",
  "data": {
    "id": "...",
    "status": "QUEUED"
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "AI inference service is unavailable",
  "error": {
    "code": "AI_SERVICE_UNAVAILABLE"
  }
}
```

### Authentication Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/auth/register` | POST | Register new user |
| `/api/v1/auth/login` | POST | Login user |
| `/api/v1/auth/refresh` | POST | Refresh access token |
| `/api/v1/auth/logout` | POST | Logout user |
| `/api/v1/auth/me` | GET | Get current user |

### Model Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/model` | GET | Get all models |
| `/api/v1/model/:id` | GET | Get model by ID |
| `/api/v1/model/slug/:slug` | GET | Get model by slug |

### Theme Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/themes` | GET | Get all themes |
| `/api/v1/themes/:id` | GET | Get theme by ID |

### Generation Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/generation` | POST | Create generation job |
| `/api/v1/generation` | GET | Get user's generations |
| `/api/v1/generation/:id/status` | GET | Get generation status |
| `/api/v1/generation/:id/cancel` | POST | Cancel generation |

### Gallery Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/gallery` | GET | Get user's gallery images |
| `/api/v1/gallery/:id` | GET | Get generation images |
| `/api/v1/gallery/:imageId` | DELETE | Delete image |

### History Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/history` | GET | Get generation history |
| `/api/v1/history/:id` | GET | Get generation detail |
| `/api/v1/history/:id/regenerate` | POST | Regenerate from previous |

### AI Service Endpoint

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/ai/status` | GET | Check AI service status |

## Usage

### 1. User Registration & Login

1. Navigate to the landing page at `/` (Narravo Atelier homepage)
2. Click "ENTER THE STUDIO" to navigate to login/register
3. Login is two-step: enter your email (step 1), continue, then enter your password (step 2)
4. After authentication, you'll be redirected to the AI Generator Studio

### 2. Generating AI Images

1. **Select a Theme**: Choose from Anime, Cinematic, Realistic, Fantasy, or Digital Art
2. **Pick a Model**: Select from available AI models (FLUX, DreamShaper, etc.)
3. **Enter a Prompt**: Describe what you want to create
4. **Configure Settings**:
   - Adjust image width and height
   - Set number of steps (1-150)
   - Set CFG scale (0.1-30)
   - Optional: Set a specific seed
   - Choose number of images (1-4)
5. **Generate**: Click the Generate button
6. **Wait for Processing**: The generation will progress through PENDING → QUEUED → PROCESSING → COMPLETED
7. **View Result**: Once completed, view the generated image(s)
8. **Save to Gallery**: Optionally save the image to your gallery
9. **Download**: Download the generated image

### 3. Browsing Gallery

1. Navigate to the Gallery page
2. View your generated images in a grid layout
3. Filter by model or theme
4. Use pagination to browse through images
5. Download or delete images as needed

### 4. Viewing History

1. Navigate to the History page
2. View all your generation records
3. Filter by status (Completed, Failed, etc.)
4. Regenerate previous generations with modified settings
5. View details including prompt, model, theme, and creation date

## Troubleshooting

### Common Issues

1. **ComfyUI Unavailable**
   - Ensure Colab notebook is running
   - Check Ngrok tunnel is active
   - Verify COMFYUI_BASE_URL in .env

2. **Generation Timeout**
   - Increase COMFYUI_API_TIMEOUT in .env
   - Check GPU memory availability in Colab
   - Try a simpler model or smaller dimensions

3. **Authentication Errors**
   - Ensure cookies are enabled in browser
   - Verify JWT secrets match between .env files
   - Clear browser cache if session expires

4. **Database Connection Issues**
   - Verify PostgreSQL is running
   - Check DATABASE_URL format
   - Ensure Prisma migrations have been run

5. **Ngrok Tunnel Expired**
   - Restart the Ngrok script in Colab
   - Update COMFYUI_BASE_URL in server .env
   - Ensure NGROK_AUTH_TOKEN is set in Colab environment

### Error Codes

The application uses the following error codes:

- `BAD_REQUEST` (400) - Invalid request data
- `UNAUTHORIZED` (401) - Missing or invalid authentication
- `FORBIDDEN` (403) - Insufficient permissions
- `NOT_FOUND` (404) - Resource not found
- `CONFLICT` (409) - Duplicate resource or constraint violation
- `VALIDATION_ERROR` (422) - Joi validation failure
- `DATABASE_ERROR` (500) - Database operation failure
- `AI_SERVICE_UNAVAILABLE` (503) - ComfyUI or Ngrok unavailable

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Contact

For support, questions, or feedback, please open an issue in the GitHub repository or contact the development team.