import { useState } from 'react';

import {
  IonContent,
  IonIcon,
  IonPage,
  IonSpinner,
  useIonViewWillEnter,
} from '@ionic/react';

import {
  bookOutline,
  chevronForwardOutline,
  trashOutline,
  musicalNotesOutline,
  documentTextOutline,
} from 'ionicons/icons';

import { useHistory } from 'react-router-dom';

import AppNavigation from '../components/layout/AppNavigation';
import type { Score } from '../types/score';
import { getUserScores, deleteScore } from '../services/scoresService';

import '../styles/MyScores.css';

const MyScores: React.FC = () => {
  const history = useHistory();

  const [scores, setScores] = useState<Score[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadScores = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const savedScores = await getUserScores();
      setScores(savedScores);
    } catch (error: any) {
      console.error('Error al cargar partituras:', error);
      setErrorMessage(
        error?.message ?? 'No se han podido cargar tus partituras.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useIonViewWillEnter(() => {
    loadScores();
  });

  const handleOpenScore = (scoreId: string) => {
    history.push(`/my-scores/${scoreId}`);
  };

  const handleDeleteScore = async (
    event: React.MouseEvent<HTMLButtonElement>,
    scoreId: string
  ) => {
    event.stopPropagation();

    const confirmed = window.confirm(
      '¿Seguro que quieres eliminar esta partitura?'
    );

    if (!confirmed) return;

    try {
      await deleteScore(scoreId);
      setScores((currentScores) =>
        currentScores.filter((score) => score.id !== scoreId)
      );
    } catch (error) {
      console.error(error);
      alert('No se ha podido eliminar la partitura.');
    }
  };

  const formatDate = (dateValue?: string | null) => {
    if (!dateValue) return 'Fecha no disponible';

    return new Date(dateValue).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <IonPage>
      <IonContent fullscreen className="scores-page">
        <div className="app-shell">
          <AppNavigation />

          <main className="scores-shell">
            <section className="scores-header">
              <div>
                <h1>Mis partituras</h1>
                <p>Consulta, abre y descarga tus transcripciones guardadas.</p>
              </div>

              <div className="scores-counter">
                <strong>{scores.length}</strong>
                <span>{scores.length === 1 ? 'partitura' : 'partituras'}</span>
              </div>
            </section>

            {isLoading && (
              <div className="scores-loading">
                <IonSpinner name="crescent" />
                <p>Cargando partituras...</p>
              </div>
            )}

            {!isLoading && errorMessage && (
              <div className="scores-error">
                {errorMessage}
              </div>
            )}

            {!isLoading && !errorMessage && scores.length === 0 && (
              <div className="scores-empty">
                <div className="scores-empty-icon">
                  <IonIcon icon={bookOutline} />
                </div>

                <h2>Todavía no tienes partituras guardadas</h2>

                <p>
                  Genera una transcripción desde la pantalla principal y pulsa
                  el corazón para guardarla en tu biblioteca.
                </p>

                <button
                  className="scores-primary-button"
                  onClick={() => history.push('/home')}
                >
                  <IonIcon icon={musicalNotesOutline} />
                  Crear mi primera partitura
                </button>
              </div>
            )}

            {!isLoading && !errorMessage && scores.length > 0 && (
              <div className="scores-list">
                {scores.map((score) => (
                  <article
                    key={score.id}
                    className="score-card"
                    onClick={() => handleOpenScore(score.id)}
                  >
                    <div className="score-card-icon">
                      <IonIcon icon={documentTextOutline} />
                    </div>

                    <div className="score-card-content">
                      <h2>{score.title}</h2>

                      <p>
                        {score.audio_name ?? 'Audio no disponible'}
                      </p>

                      <div className="score-card-meta">
                        <span>
                          Guardada el {formatDate(score.created_at)}
                        </span>

                        {score.model_version && (
                          <span>
                            Modelo: {score.model_version}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="score-card-actions">
                      <button
                        className="score-delete-button"
                        onClick={(event) =>
                          handleDeleteScore(event, score.id)
                        }
                        title="Eliminar partitura"
                      >
                        <IonIcon icon={trashOutline} />
                      </button>

                      <div className="score-open-icon" title="Abrir partitura">
                        <IonIcon icon={chevronForwardOutline} />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </main>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default MyScores;