# Bitácora de desarrollo de la aplicación

## Objetivo de la aplicación

La aplicación se plantea como una herramienta de explotación del sistema
de transcripción automática de música desarrollado en el TFG. Su
objetivo es permitir que un usuario pueda subir una grabación de audio,
procesarla mediante un modelo de inteligencia artificial y obtener como
resultado una partitura digital.

El flujo principal previsto es el siguiente:

    Audio -> modelo de IA -> salida simbólica en Kern/Humdrum
    -> renderizado visual -> exportación del resultado

La aplicación se está desarrollando con una orientación web y móvil, con
el objetivo de facilitar el acceso desde distintos dispositivos. Aunque
en esta fase todavía no se encuentra conectada al modelo real de
inteligencia artificial, la interfaz ya está preparada para sustituir la
transcripción simulada por una llamada real al backend cuando este se
encuentre disponible.

## Elección tecnológica inicial

Se decidió utilizar Ionic React con TypeScript. La elección se justificó
porque Ionic permite desarrollar una aplicación con tecnologías web,
pero con una estructura preparada para su posterior empaquetado como
aplicación móvil mediante Capacitor. Esto encaja bien con el objetivo
del TFG, ya que se busca una herramienta accesible tanto desde navegador
como desde dispositivos móviles.

La estructura tecnológica inicial es la siguiente:

    Ionic React -> estructura de aplicación y componentes adaptados a móvil/web
    React -> lógica de interfaz y gestión de estados
    TypeScript -> tipado del código
    CSS -> diseño visual personalizado
    Verovio -> renderizado de partituras desde Kern/Humdrum a SVG
    Supabase -> autenticación y almacenamiento de partituras

## Creación del proyecto

El proyecto se creó mediante Ionic con el siguiente comando:

    ionic start tfg-transcriptor blank --type=react

Se eligió la plantilla `blank` para partir de una base limpia y
construir la interfaz de forma progresiva. Esto permitió desarrollar
únicamente los elementos necesarios para el flujo de la aplicación,
evitando depender de una estructura inicial demasiado cargada.

## Diseño inicial de la interfaz

A partir de un diseño generado previamente en Figma, se creó una
interfaz en tonos lilas con estructura tipo *dashboard*. La pantalla
principal se organizó en dos zonas principales:

    Panel izquierdo -> subida de audio
    Panel derecho -> resultado de la transcripción

También se añadió una barra superior con el nombre de la aplicación y
una navegación visual. En la versión de escritorio, esta navegación
aparece en la parte superior de la pantalla. En la versión móvil, se
plantea como una barra inferior, siguiendo un comportamiento más
habitual en aplicaciones móviles.

Actualmente la navegación principal contempla las siguientes secciones:

    Principal | Mis Partituras | Perfil

## Selección y previsualización de audio

Se implementó la funcionalidad de selección de archivos de audio. El
usuario puede hacer clic sobre un recuadro de subida, seleccionar un
archivo y visualizar información básica sobre él:

-   nombre del archivo;

-   tamaño;

-   duración;

-   reproductor de audio.

Para ello se utilizó un `input type="file"` oculto, activado mediante un
botón visual personalizado. Una vez seleccionado el archivo, se crea una
URL temporal con:

    URL.createObjectURL(file)

Esta URL se utiliza para reproducir el audio dentro de la aplicación
mediante un elemento `audio`. Cuando el audio carga sus metadatos, se
obtiene la duración y se muestra en formato de minutos y segundos.

## Organización del código en componentes

Para evitar que `Home.tsx` creciera demasiado, se separó la interfaz en
componentes y servicios. De esta forma, cada parte de la aplicación
queda asociada a una responsabilidad concreta.

La estructura actual del código es la siguiente:

    src/
    ├─ components/
    │ ├─ layout/
    │ │ └─ AppNavigation.tsx
    │ ├─ score/
    │ │ └─ ScorePreview.tsx
    │ └─ upload/
    │ └─ AudioUploader.tsx
    ├─ config/
    │ └─ app.ts
    ├─ context/
    │ └─ AuthContext.tsx
    ├─ data/
    │ └─ sampleKern.ts
    ├─ pages/
    │ ├─ Home.tsx
    │ ├─ Login.tsx
    │ ├─ Register.tsx
    │ ├─ MyScores.tsx
    │ ├─ ScoreDetail.tsx
    │ └─ Profile.tsx
    ├─ routes/
    │ └─ ProtectedRoute.tsx
    ├─ services/
    │ ├─ authService.ts
    │ ├─ downloadService.ts
    │ ├─ pdfService.ts
    │ ├─ scoresService.ts
    │ ├─ supabaseClient.ts
    │ └─ verovioService.ts
    ├─ styles/
    │ ├─ Auth.css
    │ ├─ Home.css
    │ ├─ MyScores.css
    │ ├─ navigation.css
    │ ├─ Profile.css
    │ └─ ScorePreview.css
    └─ types/
    └─ score.ts

### `Home.tsx`

Es la pantalla principal de la aplicación. Mantiene el estado global de
la vista y coordina el flujo principal de trabajo:

-   audio seleccionado;

-   URL temporal del audio;

-   duración;

-   estado de generación;

-   título de la obra;

-   Kern generado;

-   SVG generado;

-   pestaña activa del resultado;

-   guardado de la partitura.

### `AudioUploader.tsx`

Es el componente encargado de mostrar la zona de subida de audio, la
información del archivo seleccionado, el reproductor y el botón para
generar la partitura.

### `ScorePreview.tsx`

Es el componente encargado de mostrar el resultado de la transcripción,
organizado en pestañas para alternar entre vista visual y vista Kern.
También incluye las acciones asociadas al resultado, como la descarga y
el guardado de la partitura.

### `AppNavigation.tsx`

Es el componente que centraliza la navegación de la aplicación. Muestra
el nombre de la aplicación y los accesos a las principales secciones.
Además, adapta la navegación a escritorio y móvil, utilizando una barra
superior en pantallas amplias y una barra inferior en dispositivos
pequeños.

## Simulación de generación de partitura

Antes de conectar el modelo real de inteligencia artificial, se
implementó una simulación temporal. Cuando el usuario pulsa el botón
*Generar partitura*, la aplicación utiliza una cadena Kern de prueba.
Esto permite validar la parte final del flujo sin depender todavía del
backend ni del modelo.

El objetivo de esta fase es comprobar el siguiente proceso:

    Kern -> renderizado visual -> visualización en la interfaz -> exportación

Esta decisión ha permitido avanzar en la aplicación aunque el modelo de
transcripción todavía no esté integrado.

## Integración de Verovio

Se añadió Verovio para convertir la salida Kern/Humdrum en una partitura
visual en formato SVG. La función principal se encapsuló en el servicio:

    renderKernToSvg(kernData)

Este servicio realiza las siguientes tareas:

1.  espera a que Verovio esté cargado;

2.  crea una instancia del toolkit de Verovio;

3.  configura la entrada como Humdrum;

4.  carga el contenido Kern;

5.  genera un SVG de la primera página;

6.  devuelve el SVG listo para mostrar en la interfaz.

Esta separación evita que `Home.tsx` tenga que conocer los detalles
internos del renderizado musical. De esta forma, la lógica musical queda
encapsulada en un servicio independiente y la interfaz solo se encarga
de mostrar el resultado.

## Fondo blanco del SVG

Se detectó que el SVG generado por Verovio podía tener fondo
transparente. Esto no era deseable porque, al descargar el archivo,
podía visualizarse con fondo transparente en otros programas o
navegadores.

Para solucionarlo se añadió un postprocesado dentro del servicio de
Verovio, insertando un rectángulo blanco al inicio del SVG:

    <rect x="0" y="0" width="100%" height="100%" fill="white"></rect>

Esto garantiza que el fondo blanco no dependa únicamente del CSS de la
aplicación, sino que forme parte del propio archivo SVG exportado.

## Vista del resultado con pestañas

Inicialmente se mostraban simultáneamente la partitura visual y el texto
Kern. Posteriormente se decidió mejorar la interfaz organizando el
resultado en dos pestañas:

    Visual | Kern

La pestaña *Visual* muestra la partitura SVG generada mediante Verovio.
La pestaña *Kern* muestra la salida textual en formato Kern/Humdrum.

Esta decisión mejora la claridad de la interfaz, especialmente en móvil,
ya que evita ocupar demasiado espacio vertical mostrando dos
representaciones del mismo resultado al mismo tiempo.

## Descarga de resultados

Se creó un servicio de descarga:

    downloadTextFile(content, filename, mimeType)

Este servicio permite descargar contenido generado en memoria como
archivo. Inicialmente se contempló la descarga de la salida simbólica en
formato `.krn` y de la partitura visual en formato `.svg`.

Posteriormente, tras añadir la exportación a PDF, se decidió que el
botón principal de descarga funcionara de la siguiente manera:

    Vista Visual -> descarga PDF
    Vista Kern -> descarga KRN

Con esta decisión se priorizan los formatos más útiles para el usuario
final: el PDF para consultar, imprimir o compartir la partitura, y el
Kern para conservar la representación simbólica generada por el sistema.

## Exportación de partitura a PDF

Después de implementar la visualización de la partitura en formato SVG
mediante Verovio, se añadió la posibilidad de exportar el resultado como
archivo PDF. Esta funcionalidad se considera más útil para el usuario
final que la descarga directa en SVG, ya que el PDF es un formato
habitual para imprimir, compartir o consultar partituras.

La exportación a PDF se implementó en un servicio independiente llamado
`pdfService.ts`, manteniendo separada la lógica de exportación de la
interfaz principal. Este servicio recibe el SVG generado por Verovio, lo
interpreta como un elemento SVG del navegador y lo inserta dentro de un
documento PDF en formato A4.

Para ello se utilizaron las librerías `jsPDF` y `svg2pdf.js`. La función
principal implementada es:

    downloadSvgAsPdf(svgContent, filename, options)

Durante esta fase se detectó que el fondo blanco añadido previamente al
SVG podía generar un pequeño rectángulo visible en la esquina superior
izquierda del PDF. Para solucionarlo, antes de convertir el SVG a PDF se
elimina el rectángulo de fondo insertado en el SVG y se genera el fondo
blanco directamente desde el propio documento PDF. De esta forma se
evita que el elemento auxiliar del SVG afecte a la conversión.

Además, se añadió un campo para introducir el nombre de la obra. Este
nombre se utiliza en tres lugares:

-   en la interfaz, dentro del panel de resultado;

-   como título centrado en la parte superior del PDF;

-   como nombre del archivo descargado.

Si el usuario no introduce ningún nombre, la aplicación utiliza
automáticamente el nombre del archivo de audio sin extensión. De esta
forma, el sistema mantiene un comportamiento coherente incluso cuando no
se especifica un título manualmente.

También se modificó la posición de la partitura dentro del PDF. En lugar
de centrarla verticalmente en toda la página, la partitura se coloca
justo debajo del título, manteniéndose centrada horizontalmente. Esto se
ajusta mejor a la disposición habitual de una partitura, donde el título
aparece centrado en la parte superior y el contenido musical comienza
debajo.

## Gestión de estados en React

La pantalla principal utiliza estados de React mediante `useState`. Los
estados principales son:

    audioFile -> archivo de audio seleccionado
    audioUrl -> URL temporal para reproducir el audio
    audioDuration -> duración del audio
    isGenerating -> indica si se está generando la partitura
    scoreTitle -> título de la obra
    generatedScore -> salida Kern generada
    scoreSvg -> partitura SVG generada
    activeResultTab -> pestaña activa del resultado
    isSaved -> indica si la partitura ya ha sido guardada
    isSaving -> indica si se está guardando la partitura

La idea principal es que en React no se modifica manualmente la
interfaz. En su lugar, se actualiza el estado, y React vuelve a
renderizar la pantalla en función de ese estado.

## Implementación de autenticación

Aunque inicialmente se planteó dejar los usuarios como una mejora
futura, finalmente se decidió implementar autenticación para poder
guardar partituras asociadas a cada usuario. Para ello se integró
Supabase como servicio externo de autenticación y base de datos.

Se crearon las páginas:

-   `Login.tsx`;

-   `Register.tsx`;

-   `Profile.tsx`.

La lógica de autenticación se separó en el servicio `authService.ts`, y
el estado global del usuario se centralizó mediante `AuthContext.tsx`.
De esta forma, cualquier parte de la aplicación puede conocer si hay un
usuario autenticado y actuar en consecuencia.

Las funcionalidades implementadas son:

-   registro de nuevos usuarios;

-   inicio de sesión;

-   cierre de sesión;

-   consulta del usuario actual;

-   protección de rutas privadas.

## Rutas protegidas

Para evitar que un usuario no autenticado acceda a secciones privadas,
se creó el componente:

    ProtectedRoute.tsx

Este componente comprueba si existe un usuario autenticado. Si el
usuario ha iniciado sesión, permite acceder a la página solicitada. Si
no ha iniciado sesión, redirige a la pantalla de login.

Este mecanismo se utiliza especialmente para proteger las páginas
relacionadas con las partituras guardadas y el perfil del usuario.

## Almacenamiento de partituras en Supabase

Se añadió almacenamiento de partituras mediante Supabase. La lógica
asociada se encapsuló en el servicio:

    scoresService.ts

Este servicio contiene las operaciones necesarias para trabajar con la
tabla de partituras:

-   crear una nueva partitura guardada;

-   obtener las partituras del usuario autenticado;

-   obtener una partitura concreta por su identificador;

-   eliminar una partitura guardada.

Cada partitura se asocia al usuario que la ha guardado. Esto permite que
cada usuario tenga su propio listado de partituras y que no se mezclen
los resultados entre cuentas distintas.

## Guardado de una partitura generada

Una vez generada una partitura en la pantalla principal, se añadió la
posibilidad de guardarla. Para ello, el componente de resultado incluye
un botón específico de guardado.

Cuando el usuario guarda una partitura, se almacenan datos como:

-   título de la obra;

-   contenido Kern/Humdrum;

-   nombre del audio original;

-   usuario propietario;

-   fecha de creación.

Si el usuario no ha iniciado sesión e intenta guardar una partitura, la
aplicación le indica que debe autenticarse previamente. Esta decisión
permite mantener el flujo principal accesible, pero reserva el guardado
para usuarios registrados.

## Página de Mis Partituras

Se implementó la página `MyScores.tsx`, destinada a mostrar las
partituras guardadas por el usuario autenticado.

Esta pantalla muestra un listado de tarjetas, donde cada tarjeta
representa una partitura guardada. En cada elemento se muestra
información básica, como el título, el nombre del audio asociado y la
fecha de guardado.

Desde esta pantalla, el usuario puede:

-   consultar sus partituras guardadas;

-   abrir una partitura concreta;

-   eliminar una partitura.

También se añadió un estado vacío para el caso en el que el usuario
todavía no tenga partituras guardadas. En ese caso, la aplicación
muestra un mensaje informativo y un botón para volver a la pantalla
principal.

Durante esta fase se detectó que la página no se actualizaba
automáticamente al guardar una nueva partitura y volver a *Mis
Partituras*. Esto ocurría porque Ionic mantiene algunas páginas montadas
en memoria, por lo que un `useEffect` ejecutado solo al montar el
componente no siempre es suficiente. Para solucionarlo, se sustituyó
esta lógica por el uso de `useIonViewWillEnter`, que permite recargar el
listado cada vez que se entra de nuevo en la página.

## Página de detalle de partitura

Se implementó la página `ScoreDetail.tsx`, destinada a mostrar una
partitura concreta guardada previamente. Esta página reutiliza la lógica
de visualización ya utilizada en la pantalla principal, mostrando tanto
la vista visual como el contenido Kern.

El flujo de navegación es el siguiente:

    Mis Partituras -> seleccionar una partitura -> Detalle de partitura

Para ello se utiliza una ruta con parámetro:

    /scores/:scoreId

La página obtiene el identificador de la partitura desde la URL y
consulta Supabase para recuperar sus datos. Durante la depuración se
detectó un error relacionado con un identificador `undefined`. El
problema se debía a que la página de listado y la página de detalle
estaban mezclando responsabilidades. Para solucionarlo, se separó
correctamente la lógica:

    /my-scores -> listado de partituras
    /scores/:scoreId -> detalle de una partitura concreta

Con esta separación, `MyScores.tsx` solo carga el listado de partituras
del usuario, mientras que `ScoreDetail.tsx` solo carga una partitura
concreta.

## Página de perfil

Se creó una página de perfil sencilla mediante `Profile.tsx`. En esta
página el usuario puede consultar la información básica de su cuenta y
cerrar sesión.

Actualmente la página de perfil no pretende ser una sección compleja,
sino una pantalla mínima para completar el flujo de autenticación de la
aplicación. Su función principal es permitir al usuario saber con qué
cuenta ha iniciado sesión y proporcionarle una forma clara de salir de
la aplicación.

## Navegación de la aplicación

La navegación se centralizó en el componente `AppNavigation.tsx`. Este
componente muestra distintas opciones en función de si el usuario ha
iniciado sesión o no.

Cuando el usuario no ha iniciado sesión, se muestran accesos
relacionados con autenticación. Cuando el usuario está autenticado, se
muestran las secciones privadas, como *Mis Partituras* y *Perfil*.

También se corrigieron varios aspectos de navegación para que la
experiencia fuera coherente:

-   se añadió acceso a *Mis Partituras* desde la barra de navegación;

-   se incluyó la navegación también en páginas secundarias;

-   se eliminó el botón de cerrar sesión de *Mis Partituras*, dejando
    esa acción únicamente en *Perfil*;

-   se adaptó la navegación para escritorio y móvil.

## Correcciones de accesibilidad y comportamiento en Ionic

Durante las pruebas apareció un aviso relacionado con `aria-hidden`.
Este aviso se producía porque Ionic oculta algunas páginas al navegar,
pero el foco podía quedarse en un botón de la página anterior. Esto
afecta a la accesibilidad, ya que el navegador detecta que un elemento
enfocado se encuentra dentro de una zona marcada como oculta.

El aviso era similar al siguiente:

    Blocked aria-hidden on an element because its descendant retained focus.
    Element with focus: <button.nav-button active>
    Ancestor with aria-hidden: <div.ion-page ion-page-hidden>

Para corregirlo, se planteó eliminar el foco activo antes de cambiar de
página. La solución consiste en aplicar `blur()` sobre el elemento
activo antes de ejecutar la navegación. Esta corrección se debe aplicar
especialmente en los botones o enlaces que cambian de página, como la
navegación principal, los enlaces entre login y registro, el cierre de
sesión y los accesos desde *Mis Partituras*.

Aunque esta corrección no afecta directamente a la lógica principal de
la aplicación, ayuda a evitar advertencias del navegador y mejora el
comportamiento de la interfaz desde el punto de vista de accesibilidad.

## Decisiones de diseño tomadas

### Separar visualización simbólica y visual

Se decidió separar la vista Kern y la vista de partitura mediante
pestañas. Esta decisión mejora la usabilidad y mantiene la interfaz más
limpia.

### Encapsular Verovio en un servicio

La conversión Kern a SVG se encapsuló en un servicio específico para
mantener el código organizado y separar la lógica musical de la
interfaz.

### Encapsular la exportación a PDF

La generación de PDF se separó en `pdfService.ts`. De esta forma, el
componente visual no necesita conocer los detalles de creación del
documento PDF.

### Incorporar usuarios para guardar partituras

Aunque inicialmente se había planteado no implementar usuarios,
finalmente se decidió añadir autenticación para poder asociar partituras
guardadas a cada cuenta. Esta decisión hace que la funcionalidad de *Mis
Partituras* sea más realista y útil, ya que cada usuario puede consultar
sus propios resultados desde distintos dispositivos.

### Separar listado y detalle de partituras

Se decidió separar la página de listado de partituras y la página de
detalle. Esta decisión evita errores de navegación y mantiene una
estructura más clara:

    MyScores.tsx -> listado de partituras
    ScoreDetail.tsx -> visualización de una partitura concreta

## Consideraciones sobre instrumento y transposición

El modelo de IA podrá recibir audios de diferentes instrumentos. El
resultado esperado no debe entenderse siempre como una partitura en Do
real, sino como la partitura que corresponde al instrumento de entrada.

Por ejemplo, si el usuario introduce un audio de clarinete en Sib, el
resultado natural debería ser la partitura que leería un clarinetista,
no una partitura en Do que represente el sonido real escuchado.

La transposición solo será necesaria en casos donde el usuario quiera
adaptar la partitura resultante a otro instrumento distinto del
original, por ejemplo:

    Audio de clarinete en Sib -> partitura para flauta en Do

Esta funcionalidad es interesante, pero puede ser compleja si se
implementa desde cero. Por ello, se plantea inicialmente como una
funcionalidad posterior, intentando apoyarse en herramientas existentes
o en un módulo específico, en lugar de mezclar esta lógica con la
interfaz principal.

## Estado actual del desarrollo

Actualmente la aplicación permite:

-   seleccionar un archivo de audio;

-   mostrar información del audio;

-   reproducir el audio;

-   generar una partitura simulada en Kern;

-   renderizar el Kern como SVG mediante Verovio;

-   alternar entre vista visual y vista Kern;

-   descargar el resultado como `.krn`;

-   descargar la partitura visual como PDF;

-   introducir un título para la obra;

-   registrar usuarios;

-   iniciar sesión;

-   cerrar sesión;

-   guardar partituras asociadas a un usuario;

-   consultar las partituras guardadas;

-   abrir el detalle de una partitura guardada;

-   eliminar partituras guardadas;

-   navegar entre pantalla principal, mis partituras y perfil;

-   mantener una estructura de código separada en componentes, páginas,
    servicios y contexto.

La IA real todavía no está conectada. La aplicación está preparada para
sustituir el Kern simulado por la salida real del modelo cuando se
implemente el backend.

## Próximos pasos previstos

Los siguientes pasos planteados son:

1.  revisar y consolidar el backend;

2.  preparar el servicio de transcripción para sustituir la simulación
    por una llamada real;

3.  conectar la aplicación con el modelo de IA;

4.  definir cómo se enviará el audio al backend;

5.  definir el formato exacto de respuesta del backend;

6.  mejorar la gestión de errores durante la generación;

7.  estudiar la incorporación de selector de instrumento de entrada;

8.  estudiar la transposición entre instrumentos;

9.  mejorar la visualización de partituras guardadas si fuera necesario;

10. realizar pruebas completas del flujo de usuario.
