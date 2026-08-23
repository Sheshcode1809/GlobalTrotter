import os
import sys

# Add Backend folder to system path for Vercel Serverless Function runtime
backend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "Backend"))
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

from app.main import app
