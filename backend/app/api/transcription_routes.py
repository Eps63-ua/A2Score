from pathlib import Path
from uuid import uuid4
import shutil

from fastapi import APIRouter, File, UploadFile, HTTPException

from app.model.transcriber import Transcriber


router = APIRouter()

transcriber = Transcriber()


@router.post("/transcribe")
async def transcribe_audio(audio: UploadFile = File(...)):
    """
    Recibe un archivo de audio desde el frontend,
    lo guarda temporalmente y devuelve una transcripción Kern.
    """

    if not audio.content_type or not audio.content_type.startswith("audio/"):
        raise HTTPException(
            status_code=400,
            detail="El archivo recibido no es un audio válido."
        )

    tmp_dir = Path("tmp")
    tmp_dir.mkdir(exist_ok=True)

    file_extension = Path(audio.filename or "audio").suffix
    temp_filename = f"{uuid4()}{file_extension}"
    audio_path = tmp_dir / temp_filename

    try:
        with audio_path.open("wb") as buffer:
            shutil.copyfileobj(audio.file, buffer)

        kern = transcriber.predict(audio_path)

        return {
            "kern": kern,
            "model": transcriber.model_name,
        }

    except Exception as error:
        print("Error durante la transcripción:", error)

        raise HTTPException(
            status_code=500,
            detail="No se ha podido transcribir el audio."
        )

    finally:
        if audio_path.exists():
            audio_path.unlink()