# 👗 Virtual Try-On Demo

![Virtual Try-On Badge](https://img.shields.io/badge/AI-Virtual%20Try--On-blue?style=for-the-badge&logo=python)
![FastAPI Badge](https://img.shields.io/badge/Backend-FastAPI-green?style=for-the-badge&logo=fastapi)
![OOTDiffusion Badge](https://img.shields.io/badge/Model-OOTDiffusion-orange?style=for-the-badge&logo=huggingface)

A state-of-the-art **Virtual Try-On** application that allows users to upload their photos and try on different outfits using AI. Built with **OOTDiffusion** (Out-of-Distribution Diffusion) and powered by a **FastAPI** backend with a modern, interactive frontend.

## ✨ Features

- **AI-Powered Try-On**: Seamlessly map clothing items onto user photos using the OOTDiffusion model.
- **Smart Skin Tone Detection**: Automatically detects user skin tone to refine recommendations.
- **Interactive UI**:
    - **Parallax Effects**: Dynamic mouse-driven background movement.
    - **Drag & Drop**: Easy upload for user and outfit images.
    - **Visual Selectors**: Choose from preset demo images instantly.
- **Live Weather Integration**: Fetches local weather to recommend suitable outfits (Hot/Cold/Mild).
- **Responsive Design**: Optimized for desktop and tablets.

## 🛠️ Tech Stack

- **Backend**: Python, FastAPI, Gradio Client (Hugging Face)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **AI Model**: [OOTDiffusion](https://huggingface.co/levihsu/OOTDiffusion) via Hugging Face Spaces
- **Utilities**: MediaPipe (Face/Pose Detection), OpenWeatherMap API

## 🚀 Installation & Setup

### Prerequisites
- Python 3.10+
- A [Hugging Face Account](https://huggingface.co/) (Access Token)

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/virtual-try-on.git
cd virtual-try-on
```

### 2. Backend Setup
Navigate to the backend folder and install dependencies:

```bash
cd backend
pip install -r requirements.txt
```

### 3. Environment Configuration
Create a `.env` file in the `backend` directory to secure your API keys. You can copy the example:

```bash
cp .env.example .env
```

Open `.env` and add your **Hugging Face Token**:
```env
HF_TOKEN=your_hf_token_here
```
> **Note**: You can generate a token in your [Hugging Face Settings](https://huggingface.co/settings/tokens).

### 4. Run the Server
Start the FastAPI server:
```bash
uvicorn main:app --reload
```
The backend will run at `http://127.0.0.1:8000`.

### 5. Frontend Usage
Simply open `index.html` (or `frontend/index.html` via the backend static mount) in your browser.
Since the backend serves the frontend statically, just visit:
**[http://127.0.0.1:8000](http://127.0.0.1:8000)**

## ⚠️ Privacy & Secrets

This project uses API keys for external services.
- **Backend**: `HF_TOKEN` is loaded securely from the `.env` file.
- **Frontend**: The OpenWeatherMap API key and EmailJS keys are currently client-side. For a production deployment, consider moving these calls to the backend to prevent key exposure.

## 📂 Project Structure

```
├── backend/
│   ├── main.py             # FastAPI Server & AI Logic
│   ├── requirements.txt    # Python Dependencies
│   ├── .env.example        # Environment Variable Template
│   └── generated_data/     #/ Temp storage for generated images
├── frontend/
│   ├── index.html          # Main UI
│   ├── script.js           # Logic (Drag&Drop, API Calls)
│   ├── style.css           # Styling & Animations
│   └── demo_assets/        # Demo images for quick testing
└── README.md               # Documentation
```

## 🤝 Contributing
Contributions are welcome! Please open an issue or submit a pull request for any improvements.

---
*Created for the Minor AIML Project.*
