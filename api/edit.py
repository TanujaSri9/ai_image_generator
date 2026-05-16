import os
import json
import requests
from io import BytesIO
from PIL import Image
from http.server import BaseHTTPRequestHandler
import cgi

NVIDIA_API_KEY = os.getenv("NVIDIA_API_KEY")
NVIDIA_EDIT_URL = "https://ai.api.nvidia.com/v1/images/edits"

class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            content_type = self.headers.get('Content-Type', '')
            
            if 'multipart/form-data' in content_type:
                form = cgi.FieldStorage(
                    fp=self.rfile,
                    headers=self.headers,
                    environ={
                        'REQUEST_METHOD': 'POST',
                        'CONTENT_TYPE': content_type,
                    }
                )
                prompt = form.getvalue('prompt', '')
                image_item = form['image']
                image_bytes = image_item.file.read()
            else:
                self.send_response(400)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"detail": "Expected multipart/form-data"}).encode())
                return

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
                result = {"image": result_data["data"][0].get("b64_json")}
            else:
                result = result_data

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
