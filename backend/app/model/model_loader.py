import json
from pathlib import Path

import torch

from app.network.model import CTCTrainedCRNN


BASE_DIR = Path(__file__).resolve().parents[1]
ASSETS_DIR = BASE_DIR.parent / "assets"

WEIGHTS_PATH = ASSETS_DIR / "weights" / "model_kern_f1_general_final_app.pt"
W2I_PATH = ASSETS_DIR / "dictionaries" / "w2i.json"
I2W_PATH = ASSETS_DIR / "dictionaries" / "i2w.json"


def load_dictionaries():
    if not W2I_PATH.exists():
        raise FileNotFoundError(f"No se encuentra w2i.json en: {W2I_PATH}")

    if not I2W_PATH.exists():
        raise FileNotFoundError(f"No se encuentra i2w.json en: {I2W_PATH}")

    with open(W2I_PATH, "r", encoding="utf-8") as f:
        w2i = json.load(f)

    with open(I2W_PATH, "r", encoding="utf-8") as f:
        i2w_raw = json.load(f)

    # JSON guarda claves como string; el modelo espera int -> token
    i2w = {int(k): v for k, v in i2w_raw.items()}

    return w2i, i2w


def load_transcription_model():
    if not WEIGHTS_PATH.exists():
        raise FileNotFoundError(f"No se encuentran los pesos del modelo en: {WEIGHTS_PATH}")

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    w2i, i2w = load_dictionaries()

    model = CTCTrainedCRNN(
        dictionaries=(w2i, i2w),
        encoding="kern",
        device=device,
    )

    model.load(str(WEIGHTS_PATH))
    model.model.eval()

    return model, device