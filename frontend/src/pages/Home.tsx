import {
  useState,
  type ChangeEvent,
  type SyntheticEvent,
  type FC,
} from 'react';

import {
  IonContent,
  IonIcon,
  IonPage,
} from '@ionic/react';

import {
  musicalNotesOutline,
  homeOutline,
} from 'ionicons/icons';

import AudioUploader from '../components/AudioUploader';
import ScorePreview from '../components/ScorePreview';

import { renderKernToSvgPages } from '../services/verovioService';
import { downloadTextFile } from '../services/downloadService';
import { downloadSvgPagesAsPdf } from '../services/pdfService';

import { useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createScore } from '../services/scoresService';

import './Home.css';

// Tipo de pestaña en el resultado de la partitura
type ResultTab = 'visual' | 'kern';

const SAMPLE_KERN = `!!!COM:
!!!OTL: C Bebop Major Scale
!!!OMD: [quarter] = 100
**kern
*Trd-1c-2
*clefG2
*k[b-e-]
*M4/4
*MM100
=1
8B-L
8cJ
8dL
8e-J
8fL
8gJ
8a-L
8aJ
=2
8b-L
8ccJ
8ddL
8ee-J
8ffL
8ggJ
8aa-L
8aaJ
=3
8bb-L
8cccJ
8dddL
8eee-J
8dddL
8cccJ
8bb-L
8aaJ
=4
8aa-L
8ggJ
8ffL
8ee-J
8ddL
8ccJ
8b-L
8aJ
=5
8a-L
8gJ
8fL
8e-J
8dL
8cJ
8B-L
8AJ
=6
8A-L
8AJ
2.B-
=7
8B-L
8cJ
8dL
8e-J
8fL
8gJ
8a-L
8aJ
=8
8b-L
8ccJ
8ddL
8ee-J
8ffL
8ggJ
8aa-L
8aaJ
=9
8bb-L
8cccJ
8dddL
8eee-J
8dddL
8cccJ
8bb-L
8aaJ
=10
8aa-L
8ggJ
8ffL
8ee-J
8ddL
8ccJ
8b-L
8aJ
=11
8a-L
8gJ
8fL
8e-J
8dL
8cJ
8B-L
8AJ
=12
8A-L
8AJ
2.B-
=13
8B-L
8cJ
8dL
8e-J
8fL
8gJ
8a-L
8aJ
=14
8b-L
8ccJ
8ddL
8ee-J
8ffL
8ggJ
8aa-L
8aaJ
=15
8bb-L
8cccJ
8dddL
8eee-J
8dddL
8cccJ
8bb-L
8aaJ
=16
8aa-L
8ggJ
8ffL
8ee-J
8ddL
8ccJ
8b-L
8aJ
=17
8a-L
8gJ
8fL
8e-J
8dL
8cJ
8B-L
8AJ
=18
8A-L
8AJ
2.B-
=19
8B-L
8cJ
8dL
8e-J
8fL
8gJ
8a-L
8aJ
=20
8b-L
8ccJ
8ddL
8ee-J
8ffL
8ggJ
8aa-L
8aaJ
=21
8bb-L
8cccJ
8dddL
8eee-J
8dddL
8cccJ
8bb-L
8aaJ
=22
8aa-L
8ggJ
8ffL
8ee-J
8ddL
8ccJ
8b-L
8aJ
=23
8a-L
8gJ
8fL
8e-J
8dL
8cJ
8B-L
8AJ
=24
8A-L
8AJ
2.B-
==
*-
!! title: @{OTL}`;

const Home: FC = () => {
  // useState es un hook de React.
  // Esquema: const [value, setValue] = useState(initialValue);

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioDuration, setAudioDuration] = useState<string | null>(null);

  const [scoreTitle, setScoreTitle] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedScore, setGeneratedScore] = useState<string | null>(null);
  const [scoreSvgPages, setScoreSvgPages] = useState<string[]>([]);

  const [activeResultTab, setActiveResultTab] = useState<ResultTab>('visual');

  const history = useHistory();
  const { user } = useAuth();
  const [isSavingScore, setIsSavingScore] = useState(false);
  const [isScoreSaved, setIsScoreSaved] = useState(false);

  // Convierte segundos en formato mm:ss
  const formatDuration = (seconds: number) => {
    if (!Number.isFinite(seconds)) return null;

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Devuelve el nombre del audio sin extensión
  const getAudioBaseFilename = () => {
    if (!audioFile) return 'partitura';

    return audioFile.name.replace(/\.[^/.]+$/, '');
  };

  // Devuelve el título que se debe usar:
  // - si el usuario ha escrito uno, usa ese;
  // - si no, usa el nombre del archivo de audio.
  const getResolvedTitle = () => {
    const trimmedTitle = scoreTitle.trim();

    if (trimmedTitle) {
      return trimmedTitle;
    }

    return getAudioBaseFilename();
  };

  // Limpia el título para que pueda usarse como nombre de archivo.
  // Ejemplo: "Estudio nº 1 / clarinete" -> "Estudio_n_1_clarinete"
  const getDownloadFilenameBase = () => {
    return (
      getResolvedTitle()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
        .trim()
        .replace(/\s+/g, '_') || 'partitura'
    );
  };

  // Manejador del evento onChange del input de audio
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('audio/')) {
      alert('Por favor, selecciona un archivo de audio.');
      return;
    }

    // Liberar la URL temporal anterior si existía
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }

    const newAudioUrl = URL.createObjectURL(file);

    setAudioFile(file);
    setAudioUrl(newAudioUrl);
    setAudioDuration(null);

    // Al cambiar de audio, limpiamos resultado anterior
    setGeneratedScore(null);
    setScoreSvgPages([]);
    setActiveResultTab('visual');

    // También limpiamos el título para que no se quede el de otra partitura
    setScoreTitle('');

    //quitamos si se ha guardado o no
    setIsScoreSaved(false);
  };

  // Manejador del evento onLoadedMetadata del reproductor de audio
  const handleAudioLoadedMetadata = (
    event: SyntheticEvent<HTMLAudioElement>
  ) => {
    const duration = event.currentTarget.duration;
    setAudioDuration(formatDuration(duration));
  };

  // Se ejecuta cuando pulsamos el botón de generar partitura en AudioUploader.
  // Es async porque renderKernToSvgPages usa Verovio y devuelve una promesa.
  const handleGenerateScore = async () => {
    if (!audioFile) return;

    setIsGenerating(true);
    setGeneratedScore(null);
    setScoreSvgPages([]);
    setActiveResultTab('visual');
    setIsScoreSaved(false);

    try {
      // TODO: sustituir este Kern de prueba por la respuesta del backend de IA.
      const generatedKern = SAMPLE_KERN;

      const svgPages = await renderKernToSvgPages(generatedKern);

      setGeneratedScore(generatedKern);
      setScoreSvgPages(svgPages);
    } catch (error) {
      console.error(error);
      alert('No se ha podido generar la partitura desde el Kern.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadKern = () => {
    if (!generatedScore) return;

    downloadTextFile(
      generatedScore,
      `${getDownloadFilenameBase()}.krn`,
      'text/plain;charset=utf-8'
    );
  };

  const handleDownloadPdf = async () => {
    if (scoreSvgPages.length === 0) return;

    try {
      await downloadSvgPagesAsPdf(
        scoreSvgPages,
        `${getDownloadFilenameBase()}.pdf`,
        {
          title: getResolvedTitle(),
        }
      );
    } catch (error) {
      console.error(error);
      alert('No se ha podido descargar la partitura en PDF.');
    }
  };

  const handleDownloadCurrent = () => {
    if (activeResultTab === 'visual') {
      handleDownloadPdf();
    } else {
      handleDownloadKern();
    }
  };

  const handleSaveScore = async () => {
    if (!generatedScore) return;

    //si no estamos logeados no deja gardarla y nos lleva a login
    if (!user) {
      const wantsLogin = window.confirm(
        'Para guardar partituras necesitas iniciar sesión. ¿Quieres ir al login?'
      );

      if (wantsLogin) {
        history.push('/login');
      }

      return;
    }

    setIsSavingScore(true);

    try {
      await createScore({
        title: getResolvedTitle(),
        kern: generatedScore,
        audioName: audioFile?.name ?? null,
        modelVersion: 'crnn-demo',
      });

      setIsScoreSaved(true);
    } catch (error) {
      console.error(error);
      alert('No se ha podido guardar la partitura.');
    } finally {
      setIsSavingScore(false);
    }
  };
  return (
    <IonPage>
      <IonContent fullscreen className="sonic-page">
        <div className="app-shell">

          <header className="top-bar">
            <div className="brand">
              <div className="brand-icon">
                <IonIcon icon={musicalNotesOutline} />
              </div>

              <h1>
                <span>SonicSheet</span> AI
              </h1>
            </div>

            <nav className="desktop-nav">
              <button className="nav-button active">
                <IonIcon icon={homeOutline} />
                Principal
              </button>
            </nav>
          </header>

          <main className="main-layout">
            <AudioUploader
              audioFile={audioFile}
              audioUrl={audioUrl}
              audioDuration={audioDuration}
              scoreTitle={scoreTitle}
              isGenerating={isGenerating}
              onFileSelected={handleFileChange}
              onAudioLoadedMetadata={handleAudioLoadedMetadata}
              onScoreTitleChange={setScoreTitle}
              onGenerateScore={handleGenerateScore}
            />

            <ScorePreview
              isGenerating={isGenerating}
              generatedScore={generatedScore}
              scoreSvgPages={scoreSvgPages}
              activeTab={activeResultTab}
              displayTitle={generatedScore ? getResolvedTitle() : null}
              isSavingScore={isSavingScore}
              isScoreSaved={isScoreSaved}
              onChangeTab={setActiveResultTab}
              onDownloadCurrent={handleDownloadCurrent}
              onSaveScore={handleSaveScore}
            />
          </main>

          <nav className="mobile-nav">
            <button className="mobile-nav-item active">
              <IonIcon icon={homeOutline} />
              <span>Principal</span>
            </button>
          </nav>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;