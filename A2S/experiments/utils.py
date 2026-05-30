import os
import json
import requests
import tarfile
from typing import Dict, Tuple

from my_utils.encoding_convertions import krnConverter

PARTITIONS_PATH = os.environ.get("PARTITIONS_PATH", "experiments/partitions")
RESULTS_PATH = os.environ.get("RESULTS_PATH", "experiments/results")
os.makedirs(RESULTS_PATH, exist_ok=True)

############################################### Download dataset:

DATASET_PATH = os.environ.get("DATASET_PATH", "MIDI_scores_dataset")

def download_and_extract_dataset():
    raise FileNotFoundError(
        f"No se ha encontrado el dataset en {DATASET_PATH}. "
        "Sube o descomprime MIDI_scores_dataset antes de entrenar."
    )

############################################### Vocabulary:

VOCAB_PATH = os.path.join(DATASET_PATH, "vocab")
os.makedirs(VOCAB_PATH, exist_ok=True)

#lo cambiamos para tener un vocab comun
def check_and_retrieve_vocabulary(
    encoding: str
) -> Tuple[Dict[str, int], Dict[int, str]]:

    def make_vocabulary(
        encoding: str
    ) -> Tuple[Dict[str, int], Dict[int, str]]:

        krn_parser = krnConverter(encoding=encoding)

        vocab = []
        kern_folder = os.path.join(DATASET_PATH, "krn", "tenor")

        for f in os.listdir(kern_folder):
            if (f.endswith(".krn") or f.endswith(".skm")) and not f.startswith("."):
                file_path = os.path.join(kern_folder, f)
                vocab.extend(krn_parser.convert(src_file=file_path))

        vocab = sorted(set(vocab))

        w2i = {}
        i2w = {}

        for i, w in enumerate(vocab):
            w2i[w] = i + 1
            i2w[i + 1] = w

        w2i["<PAD>"] = 0
        i2w[0] = "<PAD>"

        return w2i, i2w

    os.makedirs(VOCAB_PATH, exist_ok=True)

    w2i_path = os.path.join(VOCAB_PATH, f"w2i_{encoding}.json")

    if os.path.isfile(w2i_path):
        with open(w2i_path, "r") as file:
            w2i = json.load(file)
        i2w = {int(v): k for k, v in w2i.items()}
    else:
        w2i, i2w = make_vocabulary(encoding=encoding)
        with open(w2i_path, "w") as file:
            json.dump(w2i, file)

    return w2i, i2w