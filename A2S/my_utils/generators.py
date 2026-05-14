from pathlib import Path
from typing import List, Dict, Tuple, Generator

import torch
from sklearn.utils import shuffle

from my_utils.encoding_convertions import krnConverter
from my_utils.preprocessing import preprocess_audio, preprocess_label, ctc_preprocess


def load_data_for_instruments_from_fold_file(
    fold_path: str,
    audio_root: str,
    kern_root: str,
    instruments: List[str],
    percentage_size: float = 1.0,
) -> Tuple[List[str], List[str]]:
    """
    Lee un train/val/test.txt y construye las rutas reales de audio y kern.

    La particion sigue teniendo nombres base:
        Ex300.wav    Ex300.krn

    Y segun los instrumentos del experimento se convierte en:
        audio/clarinet/Ex300_clarinet.wav -> kern/Ex300.krn
        audio/flute/Ex300_flute.wav       -> kern/Ex300.krn

    Si instruments tiene un solo instrumento, entrenamos un modelo individual.
    Si instruments tiene varios instrumentos, entrenamos un modelo conjunto.
    """

    XFiles = []
    YFiles = []

    with open(fold_path, "r") as file:
        for line in file:
            line = line.strip()

            if not line or line.startswith("."):
                continue

            x, y = line.split("\t")

            base = Path(x).stem
            kern_name = Path(y).name

            for instrument in instruments:
                audio_name = f"{base}_{instrument}.wav"

                audio_path = Path(audio_root) / instrument / audio_name
                kern_path = Path(kern_root) / kern_name

                XFiles.append(str(audio_path))
                YFiles.append(str(kern_path))

    if percentage_size < 1.0 and percentage_size is not None:
        XFiles, YFiles = shuffle(XFiles, YFiles, random_state=42)
        n = int(len(XFiles) * percentage_size)
        XFiles = XFiles[:n]
        YFiles = YFiles[:n]

    return XFiles, YFiles


def train_data_generator(
    *,
    XFiles: List[str],
    YFiles: List[str],
    batch_size: int,
    width_reduction: int,
    w2i: Dict[str, int],
    device: torch.device,
    krnParser: krnConverter,
) -> Generator[
    Tuple[torch.Tensor, torch.Tensor, torch.Tensor, torch.Tensor], None, None
]:
    """
    Genera los batches de entrenamiento.

    Aqui ya no se decide que instrumento usar.
    Eso ya viene decidido desde config.py y types.py.
    Esta funcion solo coge las rutas ya creadas, preprocesa audio/kern
    y devuelve tensores para el modelo.
    """

    index = 0

    while True:
        xf = XFiles[index: index + batch_size]
        yf = YFiles[index: index + batch_size]

        x, xl = map(
            list,
            zip(
                *[
                    preprocess_audio(
                        f,
                        training=True,
                        width_reduction=width_reduction,
                    )
                    for f in xf
                ]
            ),
        )

        y, yl = map(
            list,
            zip(
                *[
                    preprocess_label(
                        f,
                        training=True,
                        w2i=w2i,
                        krnParser=krnParser,
                    )
                    for f in yf
                ]
            ),
        )

        x, xl, y, yl = ctc_preprocess(
            x,
            xl,
            y,
            yl,
            pad_index=w2i["<PAD>"],
        )

        yield x.to(device), xl.to(device), y.to(device), yl.to(device)

        index = (index + batch_size) % len(XFiles)

        if index == 0:
            XFiles, YFiles = shuffle(XFiles, YFiles, random_state=42)