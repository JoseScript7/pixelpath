FROM python:3.10-slim

WORKDIR /app

# Install system deps for OpenCV
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1-mesa-glx libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Pass API keys as env vars at runtime
# docker run -e HF_TOKEN=... -e FAL_KEY=... -p 8000:8000 pixelpath-backend

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
