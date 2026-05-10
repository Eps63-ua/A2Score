import { useEffect, useState } from 'react';
import {
  IonContent,
  IonPage,
  IonSpinner,
} from '@ionic/react';
import { useParams } from 'react-router-dom';

import AppNavigation from '../components/layout/AppNavigation';
import ScorePreview from '../components/score/ScorePreview';

import type { Score } from '../types/score';
import { getScoreById } from '../services/scoresService';
import { renderKernToSvgPages } from '../services/verovioService';
import { downloadTextFile } from '../services/downloadService';
import { downloadSvgPagesAsPdf } from '../services/pdfService';

import '../styles/MyScores.css';

type ResultTab = 'visual' | 'kern';

type RouteParams = {
  scoreId: string;
};

const ScoreDetail: React.FC = () => {
  const { scoreId } = useParams<RouteParams>();

  const [score, setScore] = useState<Score | null>(null);
  const [scoreSvgPages, setScoreSvgPages] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<ResultTab>('visual');

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const getSafeFilename = (title: string) => {
    return (
      title
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
        .trim()
        .replace(/\s+/g, '_') || 'partitura'
    );
  };

  useEffect(() => {
    const loadScore = async () => {
      setIsLoading(true);
      setErrorMessage('');

      if (!scoreId) {
        setErrorMessage('No se ha indicado ninguna partitura.');
        setIsLoading(false);
        return;
      }

      try {
      const savedScore = await getScoreById(scoreId);

        if (!savedScore) {
          setErrorMessage('No se ha encontrado la partitura.');
          return;
        }

        const svgPages = await renderKernToSvgPages(savedScore.kern);

        setScore(savedScore);
        setScoreSvgPages(svgPages);
      } catch (error) {
        console.error(error);
        setErrorMessage('No se ha podido cargar la partitura.');
      } finally {
        setIsLoading(false);
      }
    };

    loadScore();
  }, [scoreId]);

  const handleDownloadKern = () => {
    if (!score) return;

    downloadTextFile(
      score.kern,
      `${getSafeFilename(score.title)}.krn`,
      'text/plain;charset=utf-8'
    );
  };

  const handleDownloadPdf = async () => {
    if (!score || scoreSvgPages.length === 0) return;

    try {
      await downloadSvgPagesAsPdf(
        scoreSvgPages,
        `${getSafeFilename(score.title)}.pdf`,
        {
          title: score.title,
        }
      );
    } catch (error) {
      console.error(error);
      alert('No se ha podido descargar la partitura en PDF.');
    }
  };

  const handleDownloadCurrent = () => {
    if (activeTab === 'visual') {
      handleDownloadPdf();
    } else {
      handleDownloadKern();
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="scores-page">
        <div className="app-shell">
          <AppNavigation />

          <main className="scores-shell">
            {isLoading && (
              <div className="scores-loading">
                <IonSpinner name="crescent" />
                <p>Cargando partitura...</p>
              </div>
            )}

            {!isLoading && errorMessage && (
              <div className="scores-error">
                {errorMessage}
              </div>
            )}

            {!isLoading && score && (
              <ScorePreview
                isGenerating={false}
                generatedScore={score.kern}
                scoreSvgPages={scoreSvgPages}
                activeTab={activeTab}
                displayTitle={score.title}
                isSavingScore={false}
                isScoreSaved={true}
                showSaveButton={false}
                onChangeTab={setActiveTab}
                onDownloadCurrent={handleDownloadCurrent}
                onSaveScore={() => {}}
              />
            )}
          </main>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default ScoreDetail;