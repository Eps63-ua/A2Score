import {
  useState,
  type ChangeEvent,
  type SyntheticEvent,
  type FC,
} from 'react';

import {IonContent, IonPage} from '@ionic/react';


import AudioUploader from '../components/upload/AudioUploader';
import ScorePreview from '../components/score/ScorePreview';

import { renderKernToSvgPages } from '../services/verovioService';
import { downloadTextFile } from '../services/downloadService';
import { downloadSvgPagesAsPdf } from '../services/pdfService';

import { useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createScore } from '../services/scoresService';

import AppNavigation from '../components/layout/AppNavigation';
import { transcribeAudio } from '../services/transcriptionService';

import '../styles//Home.css';

// Tipo de pestaña en el resultado de la partitura
type ResultTab = 'visual' | 'kern';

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
      const generatedKern = await transcribeAudio(audioFile);

      setGeneratedScore(generatedKern);

      try {
        const svgPages = await renderKernToSvgPages(generatedKern);
        setScoreSvgPages(svgPages);
        setActiveResultTab('visual');
      } catch (renderError) {
        console.error('Verovio no ha podido renderizar el Kern:', renderError);
        console.error('Kern que ha fallado:', generatedKern);

        setScoreSvgPages([]);
        setActiveResultTab('kern');

        alert(
          'El modelo ha devuelto una transcripción, pero Verovio no ha podido convertirla en partitura visual. Puedes revisar la salida Kern.'
        );
      }
    } catch (error) {
      console.error(error);
      alert('No se ha podido generar la transcripción desde el audio.');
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
          <AppNavigation />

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
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;