import { useEffect, useState } from 'react';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonPage,
  IonSpinner,
} from '@ionic/react';
import {
  musicalNotesOutline,
  trashOutline,
  logOutOutline,
  homeOutline,
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import { deleteScore, getMyScores } from '../services/scoresService';
import type { Score } from '../types/score';
import './MyScores.css';

const MyScores: React.FC = () => {
  const history = useHistory();
  const { logout, user } = useAuth();

  const [scores, setScores] = useState<Score[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadScores = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const data = await getMyScores();
      setScores(data);
    } catch (error) {
      console.error(error);
      setErrorMessage('No se han podido cargar tus partituras.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadScores();
  }, []);

  const handleDelete = async (scoreId: string) => {
    const confirmDelete = window.confirm('¿Quieres borrar esta partitura?');

    if (!confirmDelete) return;

    try {
      await deleteScore(scoreId);
      setScores((currentScores) =>
        currentScores.filter((score) => score.id !== scoreId)
      );
    } catch (error) {
      console.error(error);
      alert('No se ha podido borrar la partitura.');
    }
  };

  const handleLogout = async () => {
    await logout();
    history.replace('/login');
  };

  return (
    <IonPage>
      <IonContent fullscreen className="scores-page">
        <div className="scores-shell">
          <header className="scores-header">
            <div>
              <h1>Mis Partituras</h1>
              <p>{user?.email}</p>
            </div>

            <div className="scores-header-actions">
              <button
                className="scores-header-button"
                onClick={() => history.push('/home')}
              >
                <IonIcon icon={homeOutline} />
                Principal
              </button>

              <button
                className="scores-header-button"
                onClick={handleLogout}
              >
                <IonIcon icon={logOutOutline} />
                Salir
              </button>
            </div>
          </header>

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
              <IonIcon icon={musicalNotesOutline} />
              <h2>Todavía no tienes partituras guardadas</h2>
              <p>Genera una partitura y guárdala para verla aquí.</p>

              <IonButton onClick={() => history.push('/home')}>
                Ir a principal
              </IonButton>
            </div>
          )}

          {!isLoading && scores.length > 0 && (
            <div className="scores-list">
              {scores.map((score) => (
                <article className="score-card" key={score.id}>
                  <div>
                    <h2>{score.title}</h2>
                    <p>
                      {score.audio_name ?? 'Sin audio asociado'}
                    </p>
                    <span>
                      {new Date(score.created_at).toLocaleString()}
                    </span>
                  </div>

                  <button
                    className="score-delete-button"
                    onClick={() => handleDelete(score.id)}
                    title="Borrar partitura"
                  >
                    <IonIcon icon={trashOutline} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default MyScores;