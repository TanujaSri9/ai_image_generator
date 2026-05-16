import os
import base64
import requests
import time
from fastapi import FastAPI, HTTPException, UploadFile, File, Form, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional
from dotenv import load_dotenv
import json
from io import BytesIO
from PIL import Image

# Load environment variables from .env
load_dotenv()

app = FastAPI(title="AI Content Generator (NVIDIA & Replicate)")

# Global exception handler for 422 errors
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    print(f"❌ VALIDATION ERROR (422): {exc.errors()}")
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors()},
    )

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration from .env
NVIDIA_API_KEY = os.getenv("NVIDIA_API_KEY")
REPLICATE_API_TOKEN = os.getenv("REPLICATE_API_TOKEN")

FLUX_SCHNELL_URL = "https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-schnell"
NVIDIA_EDIT_URL = "https://ai.api.nvidia.com/v1/images/edits"

# Replicate API Endpoints
REPLICATE_MODEL = "wan-video/wan-2.1-1.3b"
REPLICATE_URL = f"https://api.replicate.com/v1/models/{REPLICATE_MODEL}/predictions"

class GenerateRequest(BaseModel):
    prompt: str

@app.post("/generate")
async def generate_image(request: GenerateRequest):
    if not NVIDIA_API_KEY:
        raise HTTPException(status_code=500, detail="NVIDIA_API_KEY not configured.")
    
    headers = {
        "Authorization": f"Bearer {NVIDIA_API_KEY}",
        "Accept": "application/json",
    }
    
    payload = {
        "prompt": request.prompt,
        "width": 1024,
        "height": 1024,
        "seed": 0,
        "steps": 4
    }
    
    try:
        response = requests.post(FLUX_SCHNELL_URL, headers=headers, json=payload)
        response.raise_for_status()
        data = response.json()
        if "artifacts" in data and len(data["artifacts"]) > 0:
            return {"image": data["artifacts"][0].get("base64")}
        return data
    except Exception as e:
        print(f"🔥 IMAGE GEN ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate-video")
async def generate_video(request: GenerateRequest):
    if not REPLICATE_API_TOKEN:
        raise HTTPException(status_code=500, detail="REPLICATE_API_TOKEN missing.")

    print(f"🚀 Initializing Video Production (Wan-2.1): {request.prompt[:50]}...")
    
    headers = {
        "Authorization": f"Token {REPLICATE_API_TOKEN}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "input": {
            "prompt": request.prompt,
            "frame_num": 81,
            "resolution": "480p",
            "aspect_ratio": "16:9",
            "sample_shift": 8,
            "sample_steps": 30,
            "sample_guide_scale": 6
        }
    }
    
    try:
        # 1. Create Prediction
        response = requests.post(REPLICATE_URL, headers=headers, json=payload)
        if response.status_code != 201:
            print(f"❌ Replicate Init Error: {response.text}")
            raise HTTPException(status_code=500, detail=f"Replicate Init Error: {response.text}")
            
        prediction = response.json()
        prediction_id = prediction["id"]
        poll_url = prediction["links"]["get"]
        
        # 2. Poll for Completion (Wan can take ~1 minute)
        print(f"⏳ Syncing with Wan Engines (ID: {prediction_id})...")
        max_waits = 60 # 60 * 2s = 120s max
        for _ in range(max_waits):
            poll_resp = requests.get(poll_url, headers=headers)
            status_data = poll_resp.json()
            status = status_data["status"]
            
            if status == "succeeded":
                video_url = status_data["output"]
                # For some models, output is an array
                if isinstance(video_url, list):
                    video_url = video_url[0]
                
                print(f"✅ Production Finished! Downloading sequence from: {video_url}")
                
                # Download and return as base64 for consistency
                vid_file = requests.get(video_url)
                video_base64 = base64.b64encode(vid_file.content).decode('utf-8')
                return {"video": video_base64}
            
            if status == "failed":
                print(f"❌ Production Failed! {status_data.get('error')}")
                raise HTTPException(status_code=500, detail=f"Replicate Error: {status_data.get('error')}")
                
            time.sleep(2)
            
        raise HTTPException(status_code=504, detail="Replicate Timeout: Scene render took too long.")
        
    except Exception as e:
        print(f"🔥 REPLICATE VIDEO ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/edit")
async def edit_image(
    prompt: str = Form(...),
    image: UploadFile = File(...)
):
    try:
        image_bytes = await image.read()
        img = Image.open(BytesIO(image_bytes))
        img = img.convert("RGB")
        img = img.resize((1024, 1024), Image.Resampling.LANCZOS)
        
        buffered = BytesIO()
        img.save(buffered, format="PNG")
        
        headers = {"Authorization": f"Bearer {NVIDIA_API_KEY}"}
        files = {"image": ("image.png", buffered.getvalue(), "image/png")}
        data = {"prompt": prompt, "response_format": "b64_json"}
        
        response = requests.post(NVIDIA_EDIT_URL, headers=headers, files=files, data=data)
        result_data = response.json()
        if "data" in result_data and len(result_data["data"]) > 0:
            return {"image": result_data["data"][0].get("b64_json")}
        return result_data
    except Exception as e:
        print(f"🔥 EDIT ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
