## 1. Objetivo de la aplicación

La aplicación se plantea como una herramienta de explotación del sistema de transcripción automática de música desarrollado en el TFG. Su objetivo es permitir que un usuario pueda subir una grabación de audio, procesarla mediante un modelo de inteligencia artificial y obtener como resultado una partitura digital.

El flujo principal previsto es:

```text
Audio → modelo de IA → salida simbólica en Kern/Humdrum → renderizado visual → exportación del resultado
```

La aplicación se está desarrollando con una orientación web/móvil, para facilitar el acceso desde distintos dispositivos.

---

## 2. Elección tecnológica inicial

Se decidió utilizar Ionic React con TypeScript.

La elección se justificó porque Ionic permite desarrollar una aplicación con tecnologías web, pero con una estructura preparada para su posterior empaquetado como aplicación móvil mediante Capacitor. Esto encaja bien con el objetivo del TFG, ya que se busca una herramienta accesible tanto desde navegador como desde dispositivos móviles.

La estructura tecnológica inicial es:

```text
Ionic React   → estructura de aplicación y componentes adaptados a móvil/web
React         → lógica de interfaz y gestión de estados
TypeScript    → tipado del código
CSS           → diseño visual personalizado
Verovio       → renderizado de partituras desde Kern/Humdrum a SVG
```

---

## 3. Creación del proyecto

El proyecto se creó mediante Ionic:

```bash
ionic start tfg-transcriptor blank --type=react
```

Se eligió la plantilla `blank` para partir de una base limpia y construir la interfaz de forma progresiva.

---

## 4. Diseño inicial de la interfaz

A partir de un diseño generado previamente en Figma, se creó una interfaz en tonos lilas con estructura tipo dashboard.

La pantalla principal se organizó en dos zonas:

```text
Panel izquierdo  → subida de audio
Panel derecho    → resultado de la transcripción
```

También se añadió una barra superior con el nombre de la aplicación y una navegación visual:

```text
Principal | Mis Partituras | Perfil
```

En móvil, la navegación se plantea como una barra inferior.

---

## 5. Selección y previsualización de audio

Se implementó la funcionalidad de selección de archivos de audio.

El usuario puede hacer clic sobre un recuadro de subida, seleccionar un archivo y visualizar información básica:

- nombre del archivo;
- tamaño;
- duración;
- reproductor de audio.

Para ello se utilizó un `input type="file"` oculto, activado mediante un botón visual personalizado. Una vez seleccionado el archivo, se crea una URL temporal con:

```ts
URL.createObjectURL(file)
```

Esta URL se utiliza para reproducir el audio dentro de la aplicación mediante un elemento `<audio>`.

Cuando el audio carga sus metadatos, se obtiene la duración y se muestra en formato `minutos:segundos`.

---

## 6. Organización del código en componentes

Para evitar que `Home.tsx` creciera demasiado, se separó la interfaz en componentes.

La estructura actual es:

```text
src/
 ├─ pages/
 │   └─ Home.tsx
 ├─ components/
 │   ├─ AudioUploader.tsx
 │   └─ ScorePreview.tsx
 └─ services/
     ├─ verovioService.ts
     └─ downloadService.ts
```

### `Home.tsx`

Es la pantalla principal. Mantiene el estado global de la vista:

- audio seleccionado;
- URL temporal del audio;
- duración;
- estado de generación;
- Kern generado;
- SVG generado;
- pestaña activa del resultado.

### `AudioUploader.tsx`

Componente encargado de mostrar la zona de subida de audio, la información del archivo seleccionado, el reproductor y el botón para generar la partitura.

### `ScorePreview.tsx`

Componente encargado de mostrar el resultado de la transcripción, organizado en pestañas para alternar entre vista visual y vista Kern.

---

## 7. Simulación de generación de partitura

Antes de conectar el modelo real de inteligencia artificial, se implementó una simulación temporal.

Cuando el usuario pulsa el botón “Generar partitura”, la aplicación utiliza una cadena Kern de prueba. Esto permite validar la parte final del flujo sin depender todavía del backend ni del modelo.

El objetivo de esta fase es comprobar:

```text
Kern → renderizado visual → visualización en la interfaz → exportación
```

---

## 8. Integración de Verovio

Se añadió Verovio para convertir la salida Kern/Humdrum en una partitura visual en formato SVG.

La función principal se encapsuló en el servicio:

```ts
renderKernToSvg(kernData)
```

Este servicio:

1. espera a que Verovio esté cargado;
2. crea una instancia del toolkit de Verovio;
3. configura la entrada como Humdrum;
4. carga el contenido Kern;
5. genera un SVG de la primera página;
6. devuelve el SVG listo para mostrar en la interfaz.

Esta separación evita que `Home.tsx` tenga que conocer los detalles internos del renderizado musical.

---

## 9. Fondo blanco del SVG

Se detectó que el SVG generado por Verovio podía tener fondo transparente. Esto no era deseable porque, al descargar el archivo, podía visualizarse con fondo transparente en otros programas o navegadores.

Para solucionarlo se añadió un postprocesado dentro del servicio de Verovio, insertando un rectángulo blanco al inicio del SVG:

```html
<rect x="0" y="0" width="100%" height="100%" fill="white"></rect>
```

Esto garantiza que el fondo blanco no dependa únicamente del CSS de la aplicación, sino que forme parte del propio archivo SVG exportado.

---

## 10. Vista del resultado con pestañas

Inicialmente se mostraban simultáneamente la partitura visual y el texto Kern. Posteriormente se decidió mejorar la interfaz organizando el resultado en dos pestañas:

```text
Visual | Kern
```

La pestaña `Visual` muestra la partitura SVG generada mediante Verovio.  
La pestaña `Kern` muestra la salida textual en formato Kern/Humdrum.

Esta decisión mejora la claridad de la interfaz, especialmente en móvil, ya que evita ocupar demasiado espacio vertical mostrando dos representaciones del mismo resultado al mismo tiempo.

---

## 11. Descarga de resultados

Se creó un servicio de descarga:

```ts
downloadTextFile(content, filename, mimeType)
```

Este servicio permite descargar contenido generado en memoria como archivo.

Actualmente se contempla la descarga de:

- `.krn` para la salida simbólica;
- `.svg` para la partitura visual.

El componente `ScorePreview` utiliza un único botón de descarga con icono de flecha. La acción del botón depende de la pestaña activa:

```text
Si la pestaña activa es Visual → descarga SVG
Si la pestaña activa es Kern   → descarga KRN
```

La lógica de decisión se mantiene en `Home.tsx`, mientras que `ScorePreview` solo muestra el botón y avisa cuando el usuario lo pulsa.

---

## 12. Gestión de estados en React

La pantalla principal utiliza estados de React mediante `useState`.

Los estados principales son:

```ts
audioFile        → archivo de audio seleccionado
audioUrl         → URL temporal para reproducir el audio
audioDuration    → duración del audio
isGenerating     → indica si se está generando la partitura
generatedScore   → salida Kern generada
scoreSvg         → partitura SVG generada
activeResultTab  → pestaña activa del resultado
```

La idea principal es que en React no se modifica manualmente la interfaz. En su lugar, se actualiza el estado, y React vuelve a renderizar la pantalla en función de ese estado.

---

## 13. Decisiones de diseño tomadas

### No implementar usuarios por ahora

Se decidió no implementar usuarios en esta fase, ya que implicaría añadir registro, login, gestión de sesiones, seguridad y almacenamiento remoto. Esto desviaría el desarrollo del objetivo principal del TFG, que es la transcripción automática de audio a partitura.

Se plantea como posible mejora futura.

### Mantener “Mis Partituras” como historial local

En lugar de usuarios, se propone implementar primero una vista de “Mis Partituras” basada en almacenamiento local. Esto permitirá guardar resultados en el propio dispositivo/navegador sin necesidad de autenticación.

### Separar visualización simbólica y visual

Se decidió separar la vista Kern y la vista de partitura mediante pestañas. Esta decisión mejora la usabilidad y mantiene la interfaz más limpia.

### Encapsular Verovio en un servicio

La conversión Kern → SVG se encapsuló en un servicio específico para mantener el código organizado y separar la lógica musical de la interfaz.

---

## 14. Próximos pasos previstos

Los siguientes pasos planteados son:

1. añadir exportación a PDF;
2. crear la vista “Mis Partituras”;
3. guardar resultados en historial local;
4. añadir selector de instrumento de entrada;
5. estudiar la transposición entre instrumentos;
6. preparar el servicio de transcripción para sustituir la simulación por una llamada real al backend;
7. conectar la aplicación con el modelo de IA.

---

## 15. Consideraciones sobre instrumento y transposición

El modelo de IA podrá recibir audios de diferentes instrumentos. El resultado esperado no debe entenderse siempre como una partitura en Do real, sino como la partitura que corresponde al instrumento de entrada.

Por ejemplo, si el usuario introduce un audio de clarinete en Sib, el resultado natural debería ser la partitura que leería un clarinetista, no una partitura en Do que represente el sonido real escuchado.

La transposición solo será necesaria en casos donde el usuario quiera adaptar la partitura resultante a otro instrumento distinto del original, por ejemplo:

```text
Audio de clarinete en Sib → partitura para flauta en Do
```

Esta funcionalidad es interesante, pero puede ser compleja si se implementa desde cero. Por ello, se plantea inicialmente como una funcionalidad posterior, intentando apoyarse en herramientas existentes o en un módulo específico, en lugar de mezclar esta lógica con la interfaz principal.

---

## 16. Estado actual del desarrollo

Actualmente la aplicación permite:

- seleccionar un archivo de audio;
- mostrar información del audio;
- reproducir el audio;
- generar una partitura simulada en Kern;
- renderizar el Kern como SVG mediante Verovio;
- alternar entre vista visual y vista Kern;
- descargar el resultado como `.krn` o `.svg`;
- mantener una estructura de código separada en componentes y servicios.

La IA real todavía no está conectada. La aplicación está preparada para sustituir el Kern simulado por la salida real del modelo cuando se implemente el backend.
---

## 17. Exportación de partitura a PDF y gestión del título de la obra

Después de implementar la visualización de la partitura en formato SVG mediante Verovio, se añadió la posibilidad de exportar el resultado como archivo PDF. Esta funcionalidad se considera más útil para el usuario final que la descarga directa en SVG, ya que el PDF es un formato habitual para imprimir, compartir o consultar partituras.

La exportación a PDF se implementó en un servicio independiente llamado `pdfService.ts`, manteniendo separada la lógica de exportación de la interfaz principal. Este servicio recibe el SVG generado por Verovio, lo interpreta como un elemento SVG del navegador y lo inserta dentro de un documento PDF en formato A4.

Para ello se utilizaron las librerías `jsPDF` y `svg2pdf.js`. La primera permite crear documentos PDF desde JavaScript, mientras que la segunda permite insertar contenido SVG dentro del documento PDF. La función principal implementada es:

```ts
downloadSvgAsPdf(svgContent, filename, options)
```

Durante esta fase se detectó que el fondo blanco añadido previamente al SVG podía generar un pequeño rectángulo visible en la esquina superior izquierda del PDF. Para solucionarlo, antes de convertir el SVG a PDF se elimina el rectángulo de fondo insertado en el SVG y se genera el fondo blanco directamente desde el propio documento PDF. De esta forma se evita que el elemento auxiliar del SVG afecte a la conversión.

Además, se añadió un campo para introducir el nombre de la obra. Este nombre se utiliza en tres lugares:

- en la interfaz, dentro del panel de resultado;
- como título centrado en la parte superior del PDF;
- como nombre del archivo descargado.

Si el usuario no introduce ningún nombre, la aplicación utiliza automáticamente el nombre del archivo de audio sin extensión. De esta forma, el sistema mantiene un comportamiento coherente incluso cuando no se especifica un título manualmente.

También se modificó la posición de la partitura dentro del PDF. En lugar de centrarla verticalmente en toda la página, la partitura se coloca justo debajo del título, manteniéndose centrada horizontalmente. Esto se ajusta mejor a la disposición habitual de una partitura, donde el título aparece centrado en la parte superior y el contenido musical comienza debajo.

Con este cambio, el botón único de descarga del panel de resultado funciona de la siguiente manera:

```text
Vista Visual → descarga PDF
Vista Kern   → descarga KRN
```

Esta decisión simplifica la interfaz y prioriza los formatos más útiles para el usuario: el PDF para consultar o imprimir la partitura y el Kern para conservar la representación simbólica generada.

---

## 18. Decisión temporal sobre navegación secundaria

Aunque inicialmente se contempló una sección de “Mis Partituras” y otra de “Perfil”, se decidió no implementarlas todavía.

La sección “Mis Partituras” se mantiene como una posible mejora posterior para guardar resultados en un historial local o remoto, pero no se considera prioritaria en esta fase. El objetivo actual es consolidar el flujo principal de la aplicación:

```text
subir audio → generar transcripción → visualizar partitura → descargar resultado
```

La sección “Perfil” también se descarta temporalmente, ya que implicaría implementar usuarios, autenticación, sesiones y almacenamiento asociado a una cuenta. Esta funcionalidad no aporta directamente al objetivo principal del TFG en esta etapa, por lo que se deja como posible trabajo futuro.

Por este motivo, se plantea ocultar los botones de “Mis Partituras” y “Perfil” en la navegación, manteniendo únicamente la pantalla principal. Esta decisión permite que la interfaz sea más sencilla y evita mostrar opciones que todavía no tienen funcionalidad real.