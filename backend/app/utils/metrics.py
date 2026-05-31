from typing import List, Dict

import torch


def ctc_greedy_decoder(
    y_pred: torch.Tensor, i2w: Dict[int, str], blank_index: int
) -> List[str]:
    # y_pred = [seq_len, num_classes]
    # Best path
    y_pred_decoded = torch.argmax(y_pred, dim=1)

    # Merge repeated elements
    y_pred_decoded = torch.unique_consecutive(y_pred_decoded, dim=0).tolist()

    # Convert to string (remove CTC-blank token)
    y_pred_decoded = [i2w[i] for i in y_pred_decoded if i != blank_index]

    return y_pred_decoded


def compute_metrics(*args, **kwargs):
    """
    En el backend de inferencia no se calculan métricas.
    Esta función solo existe para mantener compatible el import de model.py.

    Durante los experimentos, compute_metrics calculaba SER y MV2H comparando
    la predicción con el Kern real. En la aplicación no existe Kern real:
    solo se predice y se devuelve el Kern generado.
    """
    raise NotImplementedError(
        "compute_metrics no está disponible en el backend de inferencia."
    )