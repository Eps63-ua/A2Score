import os
import json
from typing import Dict

import torch

from network.model import CTCTrainedCRNN
from experiments.config import EXPERIMENTS
from my_utils.generators import (
    load_data_for_instruments_from_fold_file,
    train_data_generator,
)
from experiments.utils import DATASET_PATH, PARTITIONS_PATH, RESULTS_PATH


def train_model(
    *,
    experiment_id: int,
    encoding: str,
    w2i: Dict[str, int],
    i2w: Dict[int, str],
    device: torch.device,
    epochs: int,
    patience: int,
    batch_size: int,
):
    experiment_dict = EXPERIMENTS[experiment_id]

    audio_root = os.path.join(DATASET_PATH, "audio")
    kern_root = os.path.join(DATASET_PATH, "krn", "tenor")

    experiment_name = experiment_dict["name"]

    experiment_results_path = os.path.join(
        RESULTS_PATH,
        f"experiment_{experiment_id}_{experiment_name}",
    )

    os.makedirs(experiment_results_path, exist_ok=True)

    metadata_path = os.path.join(experiment_results_path, "metadata.json")

    if not os.path.exists(metadata_path):
        metadata = {
            "experiment_id": experiment_id,
            "name": experiment_name,
            "encoding": encoding,
            "train_instruments": experiment_dict["train_instruments"],
            "val_instruments": experiment_dict["val_instruments"],
            "test_instruments": experiment_dict["test_instruments"],
            "train_p": experiment_dict["train_p"],
            "dataset_path": DATASET_PATH,
        }

        with open(metadata_path, "w") as file:
            json.dump(metadata, file, indent=4)

    for fold in sorted(os.listdir(PARTITIONS_PATH)):
        if fold.startswith("."):
            continue

        print(f"Fold: {fold}")

        XTrainFiles, YTrainFiles = load_data_for_instruments_from_fold_file(
            fold_path=os.path.join(PARTITIONS_PATH, fold, "train.txt"),
            audio_root=audio_root,
            kern_root=kern_root,
            instruments=experiment_dict["train_instruments"],
            percentage_size=experiment_dict["train_p"],
        )

        XValFiles, YValFiles = load_data_for_instruments_from_fold_file(
            fold_path=os.path.join(PARTITIONS_PATH, fold, "val.txt"),
            audio_root=audio_root,
            kern_root=kern_root,
            instruments=experiment_dict["val_instruments"],
        )

        XTestFiles, YTestFiles = load_data_for_instruments_from_fold_file(
            fold_path=os.path.join(PARTITIONS_PATH, fold, "test.txt"),
            audio_root=audio_root,
            kern_root=kern_root,
            instruments=experiment_dict["test_instruments"],
        )

        print(f"Train files: {len(XTrainFiles)}")
        print(f"Val files: {len(XValFiles)}")
        print(f"Test files: {len(XTestFiles)}")

        model = CTCTrainedCRNN(
            dictionaries=(w2i, i2w),
            encoding=encoding,
            device=device,
        )

        weights_path = os.path.join(
            experiment_results_path,
            "weights",
            f"model_{encoding}_{fold}_{experiment_name}.pt",
        )

        os.makedirs(os.path.dirname(weights_path), exist_ok=True)

        logs_path = weights_path.replace("weights", "logs").replace(".pt", ".csv")
        os.makedirs(os.path.dirname(logs_path), exist_ok=True)

        model.fit(
            train_data_generator=train_data_generator(
                XFiles=XTrainFiles,
                YFiles=YTrainFiles,
                batch_size=batch_size,
                width_reduction=model.model.encoder.width_reduction,
                w2i=w2i,
                device=device,
                krnParser=model.krnParser,
            ),
            epochs=epochs,
            steps_per_epoch=len(XTrainFiles) // batch_size,
            val_data=(XValFiles, YValFiles),
            patience=patience,
            test_data=(XTestFiles, YTestFiles),
            weights_path=weights_path,
            logs_path=logs_path,
        )