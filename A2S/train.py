import gc
import os
import random
import argparse

import torch
import numpy as np

from experiments.config import EXPERIMENTS
from experiments.utils import (
    DATASET_PATH,
    check_and_retrieve_vocabulary,
    download_and_extract_dataset,
)
from experiments.types import train_model
from my_utils.encoding_convertions import ENCODING_OPTIONS


random.seed(42)
np.random.seed(42)
torch.manual_seed(42)


def parse_arguments():
    parser = argparse.ArgumentParser(description="Supervised training arguments.")

    parser.add_argument(
        "--experiment_id",
        type=int,
        choices=list(EXPERIMENTS.keys()),
        help="Experiment ID (see experiments/config.py)",
        required=True,
    )

    parser.add_argument(
        "--encoding",
        type=str,
        default="kern",
        choices=ENCODING_OPTIONS,
        help="Encoding type to use",
    )

    parser.add_argument("--batch_size", type=int, default=16, help="Batch size")
    parser.add_argument("--epochs", type=int, default=300, help="Training epochs")

    parser.add_argument(
        "--patience",
        type=int,
        default=20,
        help="Number of epochs with no improvement after which training will be stopped",
    )

    args = parser.parse_args()
    return args


def main():
    gc.collect()
    torch.cuda.empty_cache()

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    args = parse_arguments()

    print("#### ---- SUPERVISED TRAINING EXPERIMENT ---- ####")
    print("Arguments:")

    for k, v in args.__dict__.items():
        print(f"\t{k}: {v}")

    print(f"\tdevice: {device}")

    if not os.path.exists(DATASET_PATH):
        download_and_extract_dataset()

    w2i, i2w = check_and_retrieve_vocabulary(
        encoding=args.encoding
    )

    print("Training from scratch")

    train_model(
        experiment_id=args.experiment_id,
        encoding=args.encoding,
        w2i=w2i,
        i2w=i2w,
        device=device,
        epochs=args.epochs,
        patience=args.patience,
        batch_size=args.batch_size,
    )


if __name__ == "__main__":
    main()