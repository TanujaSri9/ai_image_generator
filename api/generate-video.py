import os
import json
import time
import base64
import requests
from http.server import BaseHTTPRequestHandler

REPLICATE_API_TOKEN = os.getenv("REPLICATE_API_TOKEN")
REPLICATE_MODEL = "wan-video/wan-2.1-1.3b"
REPLICATE_URL = f"https://api.replicate.com/v1/models/{REPLICATE_MODEL}/predictions"

class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        content_length = int(self.headers.get('Content-Length', 0))
        body = json.loads(self.rfile.read(content_length))
        prompt = body.get("prompt", "")

        if not REPLICATE_API_TOKEN:
            self.send_response(500)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"detail": "REPLICATE_API_TOKEN missing."}).encode())
            return

        headers = {
            "Authorization": f"Token {REPLICATE_API_TOKEN}",
            "Content-Type": "application/json"
        }
        payload = {
            "input": {
                "prompt": prompt,
                "frame_num": 81,
                "resolution": "480p",
                "aspect_ratio": "16:9",
                "sample_shift": 8,
                "sample_steps": 30,
                "sample_guide_scale": 6
            }
        }

        try:
            response = requests.post(REPLICATE_URL, headers=headers, json=payload)
            if response.status_code != 201:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"detail": f"Replicate Init Error: {response.text}"}).encode())
                return

            prediction = response.json()
            poll_url = prediction["links"]["get"]

            max_waits = 60
            for _ in range(max_waits):
                poll_resp = requests.get(poll_url, headers=headers)
                status_data = poll_resp.json()
                status = status_data["status"]

                if status == "succeeded":
                    video_url = status_data["output"]
                    if isinstance(video_url, list):
                        video_url = video_url[0]
                    vid_file = requests.get(video_url)
                    video_base64 = base64.b64encode(vid_file.content).decode('utf-8')

                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.send_header('Access-Control-Allow-Origin', '*')
                    self.end_headers()
                    self.wfile.write(json.dumps({"video": video_base64}).encode())
                    return

                if status == "failed":
                    self.send_response(500)
                    self.send_header('Content-Type', 'application/json')
                    self.end_headers()
                    self.wfile.write(json.dumps({"detail": f"Replicate Error: {status_data.get('error')}"}).encode())
                    return

                time.sleep(2)

            self.send_response(504)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"detail": "Replicate Timeout"}).encode())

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
