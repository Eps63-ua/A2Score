import json
import random
import argparse

import numpy as np
import pandas as pd

import torch
import torch.nn as nn
import torch.optim as optim

from torch.utils.data import DataLoader

from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

import matplotlib.pyplot as plt

from experiments.config import INSTRUMENTS_ALL
from pathlib import Path

from experiments.utils import (
    DATASET_PATH as DATASET_PATH_RAW,
    PARTITIONS_PATH as PARTITIONS_PATH_RAW,
    RESULTS_PATH as RESULTS_PATH_RAW,
)

DATASET_PATH = Path(DATASET_PATH_RAW)
PARTITIONS_PATH = Path(PARTITIONS_PATH_RAW)
RESULTS_PATH = Path(RESULTS_PATH_RAW)

from network.instrument_classifier import InstrumentCNN
from classifier.dataset import load_classifier_split, InstrumentDataset


def parse_arguments():
    parser = argparse.ArgumentParser(description="Instrument classifier training.")

    parser.add_argument(
        "--folds",
        type=str,
        default="all",
        help="Folds a usar. Opciones: all, f1, f2, f3, f4, f5 o lista separada por comas: f1,f2",
    )
    parser.add_argument("--batch_size", type=int, default=64)
    parser.add_argument("--epochs", type=int, default=30)
    parser.add_argument("--patience", type=int, default=4)
    parser.add_argument("--learning_rate", type=float, default=0.001)
    parser.add_argument("--max_width", type=int, default=256)
    parser.add_argument(
        "--show_plots",
        action="store_true",
        help="Muestra gráficas de entrenamiento y matriz de confusión por pantalla.",
    )

    return parser.parse_args()


def parse_folds(folds_arg):
    if folds_arg == "all":
        return ["f1", "f2", "f3", "f4", "f5"]

    return [fold.strip() for fold in folds_arg.split(",") if fold.strip()]


def set_seed(seed=42):
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)


def run_epoch(model, loader, criterion, device, optimizer=None):
    is_train = optimizer is not None

    if is_train:
        model.train()
    else:
        model.eval()

    total_loss = 0.0
    all_preds = []
    all_labels = []

    for data, targets in loader:
        data = data.to(device)
        targets = targets.to(device)

        if is_train:
            optimizer.zero_grad()

        with torch.set_grad_enabled(is_train):
            outputs = model(data)
            loss = criterion(outputs, targets)

            if is_train:
                loss.backward()
                optimizer.step()

        total_loss += loss.item() * data.size(0)

        _, predicted = torch.max(outputs, 1)

        all_preds.extend(predicted.detach().cpu().numpy().tolist())
        all_labels.extend(targets.detach().cpu().numpy().tolist())

    avg_loss = total_loss / len(loader.dataset)
    accuracy = accuracy_score(all_labels, all_preds)

    return avg_loss, accuracy, all_labels, all_preds


def plot_history(history_df, fold):
    plt.figure(figsize=(8, 5))
    plt.plot(history_df["epoch"], history_df["train_loss"], label="Train loss")
    plt.plot(history_df["epoch"], history_df["val_loss"], label="Validation loss")
    plt.xlabel("Epoch")
    plt.ylabel("Loss")
    plt.title(f"Evolución de la pérdida del clasificador - {fold}")
    plt.legend()
    plt.grid(True)
    plt.tight_layout()
    plt.show()

    plt.figure(figsize=(8, 5))
    plt.plot(history_df["epoch"], history_df["train_acc"] * 100, label="Train accuracy")
    plt.plot(history_df["epoch"], history_df["val_acc"] * 100, label="Validation accuracy")
    plt.xlabel("Epoch")
    plt.ylabel("Accuracy (%)")
    plt.title(f"Evolución de la precisión del clasificador - {fold}")
    plt.legend()
    plt.grid(True)
    plt.tight_layout()
    plt.show()


def plot_confusion_matrix(cm, instruments, fold):
    plt.figure(figsize=(8, 6))
    plt.imshow(cm)
    plt.title(f"Matriz de confusión - Clasificador de instrumento - {fold}")
    plt.xlabel("Predicción")
    plt.ylabel("Etiqueta real")
    plt.xticks(range(len(instruments)), instruments, rotation=45)
    plt.yticks(range(len(instruments)), instruments)

    for i in range(len(instruments)):
        for j in range(len(instruments)):
            plt.text(j, i, cm[i, j], ha="center", va="center")

    plt.tight_layout()
    plt.show()


def train_and_evaluate_fold(
    *,
    fold,
    instruments,
    label_to_idx,
    idx_to_label,
    batch_size,
    learning_rate,
    epochs,
    patience,
    max_width,
    device,
    classifier_results_dir,
    show_plots,
):
    print("\n" + "=" * 70)
    print(f"ENTRENANDO CLASIFICADOR - FOLD {fold}")
    print("=" * 70)

    train_txt = PARTITIONS_PATH / fold / "train.txt"
    val_txt = PARTITIONS_PATH / fold / "val.txt"
    test_txt = PARTITIONS_PATH / fold / "test.txt"

    assert train_txt.exists(), f"No existe train.txt: {train_txt}"
    assert val_txt.exists(), f"No existe val.txt: {val_txt}"
    assert test_txt.exists(), f"No existe test.txt: {test_txt}"

    X_train, y_train = load_classifier_split(
        train_txt,
        DATASET_PATH,
        instruments,
        label_to_idx,
    )

    X_val, y_val = load_classifier_split(
        val_txt,
        DATASET_PATH,
        instruments,
        label_to_idx,
    )

    X_test, y_test = load_classifier_split(
        test_txt,
        DATASET_PATH,
        instruments,
        label_to_idx,
    )

    print("Número de audios de entrenamiento:", len(X_train))
    print("Número de audios de validación:", len(X_val))
    print("Número de audios de test:", len(X_test))

    if X_train:
        print("Ejemplo:")
        print(X_train[0], "->", idx_to_label[y_train[0]])

    train_dataset = InstrumentDataset(X_train, y_train, max_width=max_width)
    val_dataset = InstrumentDataset(X_val, y_val, max_width=max_width)
    test_dataset = InstrumentDataset(X_test, y_test, max_width=max_width)

    train_loader = DataLoader(
        dataset=train_dataset,
        batch_size=batch_size,
        shuffle=True,
        num_workers=0,
    )

    val_loader = DataLoader(
        dataset=val_dataset,
        batch_size=batch_size,
        shuffle=False,
        num_workers=0,
    )

    test_loader = DataLoader(
        dataset=test_dataset,
        batch_size=batch_size,
        shuffle=False,
        num_workers=0,
    )

    print("Número de batches de entrenamiento:", len(train_loader))
    print("Número de batches de validación:", len(val_loader))
    print("Número de batches de test:", len(test_loader))

    model = InstrumentCNN(num_classes=len(instruments)).to(device)

    total_params = sum(p.numel() for p in model.parameters())
    trainable_params = sum(p.numel() for p in model.parameters() if p.requires_grad)

    print("Parámetros totales:", total_params)
    print("Parámetros entrenables:", trainable_params)

    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=learning_rate)

    best_val_accuracy = 0.0
    best_epoch = 0
    patience_counter = 0

    best_model_path = classifier_results_dir / f"classifier_{fold}.pth"

    history = []

    for epoch in range(1, epochs + 1):
        train_loss, train_acc, _, _ = run_epoch(
            model=model,
            loader=train_loader,
            criterion=criterion,
            device=device,
            optimizer=optimizer,
        )

        val_loss, val_acc, _, _ = run_epoch(
            model=model,
            loader=val_loader,
            criterion=criterion,
            device=device,
            optimizer=None,
        )

        history.append({
            "epoch": epoch,
            "train_loss": train_loss,
            "train_acc": train_acc,
            "val_loss": val_loss,
            "val_acc": val_acc,
        })

        print(
            f"Epoch [{epoch}/{epochs}] - "
            f"Train Loss: {train_loss:.4f} - "
            f"Train Acc: {train_acc * 100:.2f}% - "
            f"Val Loss: {val_loss:.4f} - "
            f"Val Acc: {val_acc * 100:.2f}%"
        )

        if val_acc > best_val_accuracy:
            best_val_accuracy = val_acc
            best_epoch = epoch
            patience_counter = 0
            torch.save(model.state_dict(), best_model_path)
        else:
            patience_counter += 1

        if patience_counter >= patience:
            print("Early stopping")
            break

    history_df = pd.DataFrame(history)

    print(f"Mejor accuracy en validación: {best_val_accuracy * 100:.2f}%")
    print("Mejor epoch:", best_epoch)
    print("Mejor modelo guardado en:", best_model_path)

    if show_plots:
        plot_history(history_df, fold)

    model = InstrumentCNN(num_classes=len(instruments)).to(device)
    model.load_state_dict(torch.load(best_model_path, map_location=device))
    model.eval()

    test_loss, test_acc, y_true, y_pred = run_epoch(
        model=model,
        loader=test_loader,
        criterion=criterion,
        device=device,
        optimizer=None,
    )

    print(f"Test Loss: {test_loss:.4f}")
    print(f"Accuracy final en test: {test_acc * 100:.2f}%")

    report = classification_report(
        y_true,
        y_pred,
        target_names=instruments,
    )

    print(report)

    cm = confusion_matrix(y_true, y_pred)

    if show_plots:
        plot_confusion_matrix(cm, instruments, fold)

    metrics = {
        "fold": fold,
        "best_val_accuracy": float(best_val_accuracy),
        "best_epoch": int(best_epoch),
        "test_loss": float(test_loss),
        "test_accuracy": float(test_acc),
        "total_params": int(total_params),
        "trainable_params": int(trainable_params),
        "model_path": str(best_model_path),
    }

    return metrics


def main():
    args = parse_arguments()
    set_seed(42)

    folds = parse_folds(args.folds)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    classifier_results_dir = RESULTS_PATH / "classifier"
    classifier_results_dir.mkdir(parents=True, exist_ok=True)

    instruments = INSTRUMENTS_ALL

    label_to_idx = {instrument: idx for idx, instrument in enumerate(instruments)}
    idx_to_label = {idx: instrument for instrument, idx in label_to_idx.items()}

    print("Dispositivo:", device)
    print("DATASET_PATH:", DATASET_PATH)
    print("PARTITIONS_PATH:", PARTITIONS_PATH)
    print("RESULTS_PATH:", RESULTS_PATH)
    print("CLASSIFIER_RESULTS_DIR:", classifier_results_dir)
    print("Instrumentos:", instruments)
    print("Label to idx:", label_to_idx)

    labels_path = classifier_results_dir / "labels.json"

    with open(labels_path, "w") as file:
        json.dump(
            {
                "label_to_idx": label_to_idx,
                "idx_to_label": {str(k): v for k, v in idx_to_label.items()},
                "instruments": instruments,
                "max_width": args.max_width,
                "model": "InstrumentCNN_very_compact",
            },
            file,
            indent=4,
        )

    print("Labels guardadas en:", labels_path)

    all_metrics = []

    for fold in folds:
        metrics = train_and_evaluate_fold(
            fold=fold,
            instruments=instruments,
            label_to_idx=label_to_idx,
            idx_to_label=idx_to_label,
            batch_size=args.batch_size,
            learning_rate=args.learning_rate,
            epochs=args.epochs,
            patience=args.patience,
            max_width=args.max_width,
            device=device,
            classifier_results_dir=classifier_results_dir,
            show_plots=args.show_plots,
        )

        all_metrics.append(metrics)

    summary_df = pd.DataFrame(all_metrics)

    summary_csv_path = classifier_results_dir / "classifier_summary_all_folds.csv"
    summary_json_path = classifier_results_dir / "classifier_summary_all_folds.json"

    summary_df.to_csv(summary_csv_path, index=False)

    summary = {
        "folds": all_metrics,
        "mean_test_accuracy": float(summary_df["test_accuracy"].mean()),
        "std_test_accuracy": float(summary_df["test_accuracy"].std()),
        "mean_test_loss": float(summary_df["test_loss"].mean()),
        "std_test_loss": float(summary_df["test_loss"].std()),
        "mean_best_val_accuracy": float(summary_df["best_val_accuracy"].mean()),
        "std_best_val_accuracy": float(summary_df["best_val_accuracy"].std()),
        "batch_size": args.batch_size,
        "learning_rate": args.learning_rate,
        "num_epochs": args.epochs,
        "patience": args.patience,
        "max_width": args.max_width,
        "instruments": instruments,
        "model": "InstrumentCNN_very_compact",
    }

    with open(summary_json_path, "w") as file:
        json.dump(summary, file, indent=4)

    print("\n" + "=" * 70)
    print("RESUMEN FINAL CLASIFICADOR - TODOS LOS FOLDS")
    print("=" * 70)
    print(summary_df)
    print()
    print(f"Accuracy media test: {summary['mean_test_accuracy'] * 100:.2f}%")
    print(f"Desviación típica test: {summary['std_test_accuracy'] * 100:.2f}%")
    print("Resumen CSV:", summary_csv_path)
    print("Resumen JSON:", summary_json_path)


if __name__ == "__main__":
    main()
