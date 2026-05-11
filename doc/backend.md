# Backend de la aplicación

El backend de la aplicación se ha planteado como una API independiente
desarrollada en Python mediante FastAPI. Su función principal es actuar
como intermediario entre la interfaz de usuario y el modelo de
transcripción automática. De esta forma, la aplicación frontend no
ejecuta directamente el modelo de inteligencia artificial, sino que
envía el audio al backend y recibe como respuesta una representación
simbólica de la partitura en formato `Kern/Humdrum`.

Esta separación permite mantener una arquitectura más limpia y
escalable. El frontend se encarga de la interacción con el usuario, la
visualización de resultados mediante Verovio y la exportación a PDF o
`.krn`; mientras que el backend queda reservado para las tareas de
procesamiento de audio, carga del modelo entrenado e inferencia.

## Planteamiento general

El flujo previsto para el sistema completo es el siguiente:

    Audio del usuario
            |
            v
    Frontend Ionic/React
            |
            | POST /transcribe
            v
    Backend FastAPI
            |
            | Preprocesado + modelo CRNN + decodificación CTC
            v
    Salida Kern/Humdrum
            |
            v
    Frontend
            |
            | Verovio
            v
    Partitura visual + descarga PDF/KRN

En el estado actual del desarrollo, el backend ya recibe archivos de
audio desde el frontend y devuelve una respuesta en formato `Kern`. Sin
embargo, todavía no se ha integrado el modelo real de transcripción. En
su lugar, se ha implementado un transcriptor simulado que devuelve un
`Kern` de prueba. Esta decisión permite validar primero la comunicación
entre frontend y backend antes de introducir la complejidad asociada al
modelo de aprendizaje profundo.

## Justificación de la separación frontend-backend

El modelo de transcripción está desarrollado en Python y utiliza
PyTorch, por lo que no resulta adecuado ejecutarlo directamente dentro
del navegador. Además, la inferencia puede requerir dependencias
específicas, procesamiento de audio y eventualmente recursos
computacionales superiores a los disponibles en el cliente.

Por este motivo, se ha optado por una arquitectura cliente-servidor:

-   El **frontend** permite subir audios, mostrar el resultado,
    renderizar la partitura con Verovio y descargar los archivos
    generados.

-   El **backend** recibe el audio, ejecuta el proceso de transcripción
    y devuelve el resultado simbólico.

-   **Supabase** se utiliza para autenticación y almacenamiento de
    partituras guardadas por el usuario, almacenando únicamente el
    `Kern` y sus metadatos.

Esta estructura facilita que el proyecto pueda evolucionar en el futuro
hacia una aplicación más profesional, permitiendo incorporar control de
usuarios, historial de partituras, límites de uso, modelos por
instrumento o despliegue en servidor.

## Estructura actual del backend

La estructura inicial del backend es la siguiente:

    backend/
    ├── app/
    │   ├── main.py
    │   ├── api/
    │   │   └── transcription_routes.py
    │   ├── core/
    │   │   └── cors.py
    │   └── model/
    │       └── transcriber.py
    ├── tmp/
    │   └── .gitkeep
    └── requirements.txt

Esta estructura se ha diseñado con una separación clara de
responsabilidades.

### `main.py`

El archivo `main.py` es el punto de entrada de la API. En él se crea la
aplicación FastAPI, se configura CORS y se registran las rutas
disponibles.

Actualmente define también una ruta básica de comprobación:

    GET /

Esta ruta permite verificar que el backend se está ejecutando
correctamente.

### `api/transcription_routes.py`

El archivo `transcription_routes.py` contiene la ruta principal del
backend:

    POST /transcribe

Esta ruta recibe un archivo de audio enviado desde el frontend mediante
un formulario `multipart/form-data`. El archivo se guarda temporalmente,
se pasa al transcriptor y finalmente se elimina.

El comportamiento actual de la ruta es:

1.  Recibir el archivo de audio.

2.  Comprobar que el archivo recibido es de tipo audio.

3.  Guardarlo temporalmente en la carpeta `tmp/`.

4.  Llamar al método `predict()` del transcriptor.

5.  Devolver al frontend una respuesta JSON con el `Kern`.

6.  Eliminar el archivo temporal.

La respuesta actual tiene la forma:

    {
      "kern": "...",
      "model": "demo-transcriber"
    }

### `core/cors.py`

El archivo `cors.py` contiene la configuración de CORS. Esta
configuración es necesaria porque durante el desarrollo el frontend y el
backend se ejecutan en puertos distintos:

    Frontend: http://localhost:8100
    Backend:  http://localhost:8000

Sin esta configuración, el navegador bloquearía las peticiones
realizadas desde la aplicación Ionic hacia la API FastAPI.

Actualmente se permiten los siguientes orígenes:

    http://localhost:8100
    http://127.0.0.1:8100

### `model/transcriber.py`

El archivo `transcriber.py` contiene la clase `Transcriber`. En el
estado actual, esta clase todavía no carga el modelo real de
inteligencia artificial, sino que devuelve un `Kern` fijo de prueba.

La clase se ha planteado con una interfaz similar a la que se utilizará
en la versión final:

    predict(audio_path) -> kern

Esta decisión permite que, más adelante, la integración del modelo real
pueda realizarse sustituyendo la lógica interna de `predict()` sin
modificar el contrato entre el backend y el frontend.

## Estado actual de la integración

En este momento ya se ha comprobado correctamente el flujo de
comunicación entre frontend y backend:

    Frontend
        |
        | envía audio
        v
    Backend
        |
        | devuelve Kern
        v
    Frontend
        |
        | renderiza con Verovio
        v
    Partitura visible

El frontend ya no depende de un `Kern` hardcodeado dentro de `Home.tsx`,
sino que llama a un servicio específico:

    transcriptionService.ts

Este servicio envía el audio al endpoint `/transcribe` y devuelve el
`Kern` recibido desde el backend.

## Servicio de comunicación en el frontend

En el frontend se ha creado el servicio `transcriptionService.ts`,
encargado de encapsular la comunicación con el backend. Este servicio
recibe un archivo de audio, crea un objeto `FormData`, envía la petición
al backend y devuelve la cadena `Kern` recibida.

La lógica conceptual es la siguiente:

    audioFile
        |
        v
    FormData
        |
        v
    POST http://localhost:8000/transcribe
        |
        v
    { kern: "..." }

Esta separación evita que la página principal tenga que conocer los
detalles de la petición HTTP. De esta forma, si en el futuro cambia la
URL del backend o se añaden cabeceras de autenticación, bastará con
modificar este servicio.

## Puesta en marcha del backend

Para ejecutar el backend en local, primero es necesario situarse en la
carpeta `backend`:

    cd backend

A continuación, se crea un entorno virtual de Python:

    python3 -m venv .venv

El entorno virtual se activa con:

    source .venv/bin/activate

Una vez activado, se instalan las dependencias:

    pip install -r requirements.txt

El archivo `requirements.txt` contiene actualmente las dependencias
mínimas necesarias para ejecutar la API:

    fastapi
    uvicorn[standard]
    python-multipart

Finalmente, el backend se ejecuta con:

    uvicorn app.main:app --reload

Si todo funciona correctamente, la API queda disponible en:

    http://localhost:8000

FastAPI proporciona además una documentación automática de la API en:

    http://localhost:8000/docs

Desde esta página se puede probar manualmente el endpoint
`POST /transcribe` subiendo un archivo de audio.

## Puesta en marcha del sistema completo

Para ejecutar el sistema completo en desarrollo se utilizan dos
terminales.

### Terminal 1: backend

    cd backend
    source .venv/bin/activate
    uvicorn app.main:app --reload

### Terminal 2: frontend

    cd frontend
    ionic serve

Con ambos servicios activos, el flujo de prueba es:

1.  Abrir la aplicación en `http://localhost:8100`.

2.  Subir un archivo de audio.

3.  Pulsar el botón de generación de partitura.

4.  El frontend envía el audio al backend.

5.  El backend devuelve un `Kern` de prueba.

6.  El frontend renderiza el `Kern` mediante Verovio.

7.  La partitura se muestra en la interfaz.

8.  El usuario puede descargar el resultado en PDF o en `.krn`.

## Motivo de usar un backend simulado inicialmente

Aunque el objetivo final es utilizar un modelo entrenado real, se ha
decidido comenzar con un backend simulado para validar primero la
arquitectura. Esta decisión evita mezclar varios problemas al mismo
tiempo.

En concreto, permite comprobar de forma independiente:

-   que el frontend puede enviar archivos al backend;

-   que FastAPI recibe correctamente archivos de audio;

-   que la respuesta JSON llega correctamente al frontend;

-   que el frontend puede renderizar el `Kern` recibido;

-   que el flujo de descarga sigue funcionando.

Una vez comprobado este flujo, la integración del modelo real se limita
principalmente a sustituir la lógica interna del transcriptor.

## Integración futura del modelo real

El modelo entrenado se almacenará como un archivo de pesos, por ejemplo:

    crnn_transcriptor_final.pth

Este archivo no será utilizado directamente por el frontend. El modelo
se cargará en el backend, reconstruyendo previamente la arquitectura
correspondiente.

En una versión posterior, el backend se ampliará con una estructura
similar a la siguiente:

    backend/
    ├── app/
    │   ├── network/
    │   │   └── modules.py
    │   ├── utils/
    │   │   ├── preprocessing.py
    │   │   ├── decoding.py
    │   │   └── encoding_conversions.py
    │   └── model/
    │       ├── model_loader.py
    │       ├── inference.py
    │       └── transcriber.py
    ├── assets/
    │   ├── weights/
    │   │   └── crnn_transcriptor_final.pth
    │   └── dictionaries/
    │       ├── w2i.json
    │       └── i2w.json

La inferencia real seguirá el siguiente proceso:

1.  Cargar la arquitectura CRNN.

2.  Cargar los pesos entrenados desde el archivo `.pth`.

3.  Cargar los diccionarios de codificación y decodificación.

4.  Preprocesar el audio recibido.

5.  Ejecutar el modelo en modo evaluación.

6.  Decodificar la salida mediante CTC.

7.  Convertir la predicción a `Kern/Humdrum`.

8.  Devolver el `Kern` al frontend.

El objetivo es que el frontend no tenga que conocer los detalles
internos del modelo. Para la aplicación cliente, la API seguirá
comportándose igual:

    audio -> /transcribe -> kern

## Relación con Supabase

Supabase se utilizará para la parte de usuarios y almacenamiento de
partituras guardadas. En esta fase se ha decidido almacenar únicamente
el `Kern` y los metadatos asociados, evitando guardar el audio original,
el SVG o el PDF.

Esta decisión se justifica porque el `Kern` actúa como fuente simbólica
principal. A partir de él se pueden regenerar posteriormente tanto la
vista visual como el PDF:

    Kern -> Verovio -> SVG -> PDF

Por tanto, Supabase se encargará de:

-   gestionar usuarios mediante Supabase Auth;

-   almacenar partituras guardadas en la tabla `scores`;

-   aplicar políticas de seguridad para que cada usuario solo acceda a
    sus propias partituras.

El backend de FastAPI, por ahora, no gestiona usuarios directamente. En
una fase posterior se podrá añadir verificación de tokens JWT de
Supabase si se necesitan límites de uso, planes de pago o control
avanzado de acceso.

## Consideraciones para una evolución profesional

La arquitectura planteada permite una evolución progresiva hacia una
aplicación profesional. Algunas mejoras previstas son:

-   integración del modelo CRNN entrenado;

-   soporte para distintos modelos por instrumento;

-   control de versiones del modelo utilizado en cada transcripción;

-   autenticación y almacenamiento persistente de partituras;

-   historial de transcripciones por usuario;

-   límites de uso por cuenta;

-   despliegue del backend en un servidor externo;

-   incorporación de procesamiento asíncrono para audios largos;

-   monitorización de errores e inferencias;

-   posible almacenamiento opcional de audios originales en Supabase
    Storage.

La separación entre frontend, backend y base de datos permite que estas
mejoras se incorporen sin rediseñar por completo el sistema.

## Estado actual

Actualmente el backend permite:

-   arrancar una API FastAPI en local;

-   aceptar archivos de audio mediante `POST /transcribe`;

-   validar que el archivo recibido es de tipo audio;

-   guardar temporalmente el archivo recibido;

-   devolver un `Kern` de prueba;

-   eliminar el archivo temporal tras la petición;

-   permitir llamadas desde el frontend mediante CORS;

-   integrarse correctamente con la aplicación Ionic/React.

Por tanto, se considera completada la primera fase de integración
backend-frontend. El siguiente paso será sustituir el transcriptor
simulado por el modelo real entrenado.
