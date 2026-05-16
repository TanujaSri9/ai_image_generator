import os
import sys

# Fix Unicode output on Windows
if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

# Add the backend directory to sys.path so we can import main.py
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

if __name__ == "__main__":
    import uvicorn
    # Import the app from backend/main.py
    from main import app
    print(">> Starting AI Content Engine Unified Backend...")
    uvicorn.run(app, host="0.0.0.0", port=8000)
