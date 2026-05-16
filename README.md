# VisionCraft AI - Image Generator & Editor (FLUX Powered)

VisionCraft AI is a premium, modern web-based tool that leverages NVIDIA's FLUX.1 models for high-quality image generation and AI-powered editing.

## 🚀 Features

- **Text-to-Image Generation**: Create stunning visuals from text prompts using `FLUX.1-dev`.
- **Image Editing via Text**: Modify existing images with natural language instructions using `FLUX.1-Kontext-dev`.
- **Premium UI**: Modern "Duolingo-inspired" flow with smooth animations and intuitive steps.
- **Prompt Enhancement**: Built-in style shortcuts (Cinematic, Anime, Realistic, etc.).
- **History System**: Automatically saves your creations for quick access and re-editing.
- **Fast Performance**: GPU-accelerated inference via NVIDIA API.

## 🛠 Tech Stack

- **Frontend**: React (Vite) + Framer Motion (Animations) + Lucide (Icons) + Vanilla CSS.
- **Backend**: FastAPI (Python) + NVIDIA AI Foundation APIs.

## ⚙️ Setup Instructions

### 1. Backend Configuration
1. Navigate to the `backend/` directory.
2. Open the `.env` file and replace `YOUR_NVIDIA_API_KEY_HERE` with your actual NVIDIA API Key.
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the backend:
   ```bash
   python main.py
   ```
   (Running on `http://localhost:8000`)

### 2. Frontend Configuration
1. Navigate to the `frontend/` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend:
   ```bash
   npm run dev
   ```
   (Running on `http://localhost:5173`)

## 🎨 User Flow
1. **Choose Mode**: Select between "Generate Image" or "Edit Image".
2. **Input**: Enter your prompt or upload an image and specify changes.
3. **Magic**: NVIDIA FLUX AI processes your request.
4. **Result**: Preview, download, or start a new creation.

Enjoy creating with VisionCraft AI!
