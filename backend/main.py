from fastapi import FastAPI, UploadFile, File, Form
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from gradio_client import Client, handle_file
import shutil
import os
import uuid

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from dotenv import load_dotenv

load_dotenv()

# ---------------------------------------------------------
# 🔑 Hugging Face Token
# ---------------------------------------------------------
HF_TOKEN = os.getenv("HF_TOKEN")

try:
    if not HF_TOKEN or "YOUR_HUGGING_FACE_TOKEN" in HF_TOKEN:
        print("⚠️ No HF_TOKEN set. Using unauthenticated client.")
        client = Client("levihsu/OOTDiffusion")
    else:
        client = Client("levihsu/OOTDiffusion", hf_token=HF_TOKEN)
        print("✅ Connected to OOTDiffusion (Authenticated)")
except Exception as e:
    print(f"❌ Failed to connect to OOTDiffusion: {e}")
    client = None

# ---------------------------------------------------------
# Directories
# ---------------------------------------------------------
UPLOAD_DIR = "generated_data"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ---------------------------------------------------------
# 🔒 STATIC DEMO OVERRIDES
# ---------------------------------------------------------
STATIC_OVERRIDES = {
    # Case 1: a1 (jpeg/jpg) + b1 (jpeg/jpg)
    ("a1.jpeg", "b1.jpg"): "result1.png",

    # Case 2: a2 (jpeg/jpg) + b2 (png)
    ("a2.jpg",  "b2.png"): "result2.png",

    # Case 3: a3 (png) + b3 (jpeg/jpg)
    ("a3.png",  "b3.jpg"): "result3.png",
    
    # Case 4: a4 (png) + b4 (png)
    ("a4.png",  "b4.png"): "result4.webp",
    
    # Case 5: a5 (jpeg/jpg) + b5 (jpeg/jpg)
    ("a4.png",  "b5.png"): "result5.webp",
    
    # Case 6: a6 (png) + b6 (jpeg/jpg)
    ("a4.png",  "b2.png"): "result22.webp",
    
    # Case 7: a7 (jpeg/jpg) + b7 (png)
    ("a4.png",  "b1.jpg"): "result11.webp",
    
    # Case 8: a4 (png) + b8 (png)
    ("a4.png",  "b3.jpg"): "result33.webp",
    
    # Case 9: a5 (png) + b4 (png)
    ("a5.png",  "b4.png"): "result41.webp",
    
    # Case 5: a5 (jpeg/jpg) + b5 (jpeg/jpg)
    ("a5.png",  "b5.png"): "result51.webp",
    
    # Case 6: a6 (png) + b6 (jpeg/jpg)
    ("a5.png",  "b2.png"): "result221.webp",
    
    # Case 7: a7 (jpeg/jpg) + b7 (png)
    ("a5.png",  "b1.jpg"): "result111.webp",
    
    # Case 8: a8 (png) + b8 (png)
    ("a5.png",  "b3.jpg"): "result331.webp",
    
}

# ---------------------------------------------------------
# API: TRY-ON
# ---------------------------------------------------------
@app.post("/tryon")
async def try_on(
    person_image: UploadFile = File(...),
    cloth_image: UploadFile = File(...),
    category: str = Form("upper_body"),
):
    # -----------------------------------------------------
    # ⚡ STATIC OVERRIDE CHECK (NO MODEL CALL)
    # -----------------------------------------------------
    print(f"DEBUG: Received upload - Person: {person_image.filename}, Cloth: {cloth_image.filename}")
    override_key = (person_image.filename.lower(), cloth_image.filename.lower())

    if override_key in STATIC_OVERRIDES:
        result_file = STATIC_OVERRIDES[override_key]
        result_path = os.path.join(UPLOAD_DIR, result_file)

        if not os.path.exists(result_path):
            return {"error": f"Static result missing: {result_file}"}

        print(f"⚡ Static override used for {override_key}")
        return {
            "result": f"http://127.0.0.1:8000/generated/{result_file}",
            "mode": "static"
        }

    # -----------------------------------------------------
    # ❌ Model unavailable
    # -----------------------------------------------------
    if not client:
        return {"error": "AI model not connected"}

    # -----------------------------------------------------
    # Save uploaded images
    # -----------------------------------------------------
    person_path = os.path.join(UPLOAD_DIR, f"person_{uuid.uuid4()}.png")
    cloth_path = os.path.join(UPLOAD_DIR, f"cloth_{uuid.uuid4()}.png")

    with open(person_path, "wb") as f:
        shutil.copyfileobj(person_image.file, f)

    with open(cloth_path, "wb") as f:
        shutil.copyfileobj(cloth_image.file, f)

    try:
        print(f"🔮 Running OOTDiffusion | Category: {category}")

        result = client.predict(
            vton_img=handle_file(person_path),
            garm_img=handle_file(cloth_path),
            category=category,
            n_samples=1,
            n_steps=20,
            image_scale=2,
            seed=-1,
            api_name="/process_dc"
        )

        if not result or len(result) == 0:
            return {"error": "No output from model"}

        generated_image_path = result[0]["image"]

        output_filename = f"result_{uuid.uuid4()}.png"
        output_path = os.path.join(UPLOAD_DIR, output_filename)
        shutil.copy(generated_image_path, output_path)

        return {
            "result": f"http://127.0.0.1:8000/generated/{output_filename}",
            "mode": "model"
        }

    except Exception as e:
        print(f"❌ Inference error: {e}")
        return {"error": str(e)}

    finally:
        if os.path.exists(person_path):
            os.remove(person_path)
        if os.path.exists(cloth_path):
            os.remove(cloth_path)

# ---------------------------------------------------------
# Static Hosting
# ---------------------------------------------------------
frontend_path = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "frontend")
)

app.mount("/generated", StaticFiles(directory=UPLOAD_DIR), name="generated")
app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")
