from app.model.model_loader import load_transcription_model


"""
Convierte la salida del modelo en un texto Humdrum/Kern mínimamente válido.
El modelo suele devolver tokens Kern sin cabecera **kern ni cierre *-.
"""
def ensure_valid_humdrum(kern_body: str) -> str:
    lines = []

    for line in kern_body.splitlines():
        clean = line.strip()
        if clean:
            lines.append(clean)

    if not lines:
        return "**kern\n*-\n"

    if lines[0] != "**kern":
        lines.insert(0, "**kern")

    if lines[-1] != "*-":
        lines.append("*-")

    return "\n".join(lines) + "\n"


class Transcriber:
    def __init__(self):
        self.model, self.device = load_transcription_model()
        self.model_name = "general_final_app"

    def predict(self, audio_path: str) -> str:
        kern_body = self.model.predict_kern(audio_path)
        return ensure_valid_humdrum(kern_body)