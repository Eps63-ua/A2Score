from fastapi import FastAPI

from app.api.transcription_routes import router as transcription_router
from app.core.cors import configure_cors


app = FastAPI(
    title="A2Score Backend",
    description="Backend para transcripción automática de música.",
    version="0.1.0",
)

configure_cors(app)

app.include_router(transcription_router)


@app.get("/")
def health_check():
    return {
        "status": "ok",
        "message": "Backend funcionando correctamente."
    }