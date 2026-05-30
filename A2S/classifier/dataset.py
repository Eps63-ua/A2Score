from pathlib import Path

import torch
import torch.nn.functional as F
from torch.utils.data import Dataset

from my_utils.preprocessing import preprocess_audio


def load_classifier_split(fold_path, dataset_path, instruments, label_to_idx):
    """
    Lee un train/val/test.txt del proyecto.

    Cada línea suele tener:
        nombre_audio.wav    nombre_partitura.krn

    Para clasificación lo convertimos en:
        audio/clarinet/nombre_clarinet.wav -> clarinet
        audio/flute/nombre_flute.wav       -> flute
        ...
    """

    X = []
    y = []

    audio_root = Path(dataset_path) / "audio"

    with open(fold_path, "r") as file:
        for line in file:
            line = line.strip()

            if not line:
                continue

            audio_name, _ = line.split("\t")
            base = Path(audio_name).stem

            for instrument in instruments:
                audio_path = audio_root / instrument / f"{base}_{instrument}.wav"

                if not audio_path.exists():
                    raise FileNotFoundError(f"No existe el audio: {audio_path}")

                X.append(str(audio_path))
                y.append(label_to_idx[instrument])

    return X, y


def fix_width(x, max_width):
    """
    Como los audios pueden tener distinta duración,
    recortamos o rellenamos el espectrograma para que todos tengan el mismo ancho.
    """

    width = x.shape[2]

    if width > max_width:
        x = x[:, :, :max_width]

    elif width < max_width:
        pad_width = max_width - width
        x = F.pad(x, (0, pad_width, 0, 0))

    return x


def load_audio_tensor(path):
    """
    Usa el mismo preprocesado base del proyecto A2S.

    Devuelve:
        tensor [1, altura, anchura]
    """

    x = preprocess_audio(
        path=str(path),
        training=False,
        width_reduction=1,
    )

    x = torch.tensor(x, dtype=torch.float32)

    return x


class InstrumentDataset(Dataset):
    def __init__(self, XFiles, yLabels, max_width=256):
        self.XFiles = XFiles
        self.yLabels = yLabels
        self.max_width = max_width

    def __len__(self):
        return len(self.XFiles)

    def __getitem__(self, idx):
        audio_path = self.XFiles[idx]
        label = self.yLabels[idx]

        x = load_audio_tensor(audio_path)
        x = fix_width(x, self.max_width)

        y = torch.tensor(label, dtype=torch.long)

        return x, y
