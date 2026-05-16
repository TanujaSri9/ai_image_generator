import os
import json
import requests
from http.server import BaseHTTPRequestHandler

NVIDIA_API_KEY = os.getenv("NVIDIA_API_KEY")
FLUX_SCHNELL_URL = "https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-schnell"

class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        content_length = int(self.headers.get('Content-Length', 0))
        body = json.loads(self.rfile.read(content_length))
        prompt = body.get("prompt", "")

        if not NVIDIA_API_KEY:
            self.send_response(500)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"detail": "NVIDIA_API_KEY not configured."}).encode())
            return

        headers = {
            "Authorization": f"Bearer {NVIDIA_API_KEY}",
            "Accept": "application/json",
        }
        payload = {
            "prompt": prompt,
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
                result = {"image": data["artifacts"][0].get("base64")}
            else:
                result = data

            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps(result).encode())
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"detail": str(e)}).encode())

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
