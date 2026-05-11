from pathlib import Path


class Transcriber:
    def __init__(self):
        """
        En esta primera fase no cargamos todavía ningún modelo real.

        Más adelante, aquí se cargará:
        - arquitectura CRNN
        - pesos .pth
        - diccionarios
        - configuración del modelo
        """
        self.model_name = "demo-transcriber"

    def predict(self, audio_path: Path) -> str:
        """
        Recibe la ruta de un audio y devuelve una partitura en formato Kern.

        Por ahora devuelve un Kern fijo para comprobar que:
        frontend -> backend -> frontend funciona correctamente.
        """

        return """!!!COM:
!!!OTL: Transcripción de prueba
!!!OMD: [quarter] = 90
**kern
*clefG2
*k[]
*C:
*M4/4
*MM90
=1
4c
4d
4e
4f
=2
4g
4a
4b
4cc
=3
2cc
2r
==
*-
"""