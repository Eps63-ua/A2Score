from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, UploadFile, File, HTTPException

from app.model.transcriber import Transcriber


router = APIRouter()

TMP_DIR = Path("tmp")
TMP_DIR.mkdir(exist_ok=True)

transcriber = Transcriber()


@router.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("audio/"):
        raise HTTPException(
            status_code=400,
            detail="El archivo recibido no es un audio válido.",
        )

    suffix = Path(file.filename).suffix if file.filename else ".wav"
    tmp_path = TMP_DIR / f"{uuid4()}{suffix}"

    try:
        content = await file.read()

        with open(tmp_path, "wb") as f:
            f.write(content)

        kern = transcriber.predict(str(tmp_path))

        return {
            "kern": kern,
            "model": transcriber.model_name,
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Error durante la transcripción: {str(exc)}",
        )

    finally:
        if tmp_path.exists():
            tmp_path.unlink()