import os
import uuid
import json
from datetime import datetime
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

app = FastAPI(title="Zero Train Robotics API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
CONFIG_DIR = os.path.join(os.path.dirname(__file__), "configs")
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(CONFIG_DIR, exist_ok=True)


@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "Zero Train Robotics API"}


@app.post("/api/upload")
async def upload_floor_plan(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are accepted")

    file_id = str(uuid.uuid4())
    ext = os.path.splitext(file.filename)[1] if file.filename else ".png"
    filename = f"{file_id}{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)

    contents = await file.read()
    with open(filepath, "wb") as f:
        f.write(contents)

    return {
        "id": file_id,
        "filename": filename,
        "original_name": file.filename,
        "size": len(contents),
        "uploaded_at": datetime.utcnow().isoformat(),
    }


@app.post("/api/configs")
async def save_config(config: dict):
    config_id = str(uuid.uuid4())
    config["id"] = config_id
    config["saved_at"] = datetime.utcnow().isoformat()

    filepath = os.path.join(CONFIG_DIR, f"{config_id}.json")
    with open(filepath, "w") as f:
        json.dump(config, f, indent=2)

    return {"id": config_id, "message": "Configuration saved"}


@app.get("/api/configs/{config_id}")
async def get_config(config_id: str):
    filepath = os.path.join(CONFIG_DIR, f"{config_id}.json")
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="Config not found")

    with open(filepath, "r") as f:
        return json.load(f)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
