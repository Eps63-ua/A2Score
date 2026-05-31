import { useState } from 'react';

import {
  IonContent,
  IonIcon,
  IonPage,
  IonSpinner,
  useIonViewWillEnter,
} from '@ionic/react';

import {
  personCircleOutline,
  logOutOutline,
  mailOutline,
  musicalNotesOutline,
  trophyOutline,
  calendarOutline,
  sparklesOutline,
  keyOutline,
} from 'ionicons/icons';

import { useHistory } from 'react-router-dom';

import AppNavigation from '../components/layout/AppNavigation';
import { useAuth } from '../context/AuthContext';
import { getUserScores } from '../services/scoresService';
import { sendPasswordResetEmail } from '../services/authService';

import '../styles/Profile.css';

const Profile: React.FC = () => {
  const history = useHistory();
  const { user, logout } = useAuth();

  const [scoreCount, setScoreCount] = useState(0);
  const [lastActivity, setLastActivity] = useState<string | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isSendingReset, setIsSendingReset] = useState(false);

  const loadProfileStats = async () => {
    setIsLoadingStats(true);

    try {
      const scores = await getUserScores();

      setScoreCount(scores.length);

      if (scores.length > 0) {
        setLastActivity(scores[0].created_at);
      } else {
        setLastActivity(null);
      }
    } catch (error) {
      console.error('Error al cargar estadísticas del perfil:', error);
    } finally {
      setIsLoadingStats(false);
    }
  };

  useIonViewWillEnter(() => {
    loadProfileStats();
  });

  const handleLogout = async () => {
    await logout();
    history.replace('/home');
  };

  const handleSendPasswordReset = async () => {
    if (!user?.email) {
      alert('No se ha podido encontrar el correo del usuario.');
      return;
    }

    setIsSendingReset(true);

    try {
      await sendPasswordResetEmail(user.email);
      alert('Te hemos enviado un correo para cambiar la contraseña.');
    } catch (error) {
      console.error(error);
      alert('No se ha podido enviar el correo de recuperación.');
    } finally {
      setIsSendingReset(false);
    }
  };

  const formatDate = (dateValue?: string | null) => {
    if (!dateValue) return 'Sin actividad todavía';

    return new Date(dateValue).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getUserLevel = () => {
    if (scoreCount >= 20) return 'Maestro/a de partituras';
    if (scoreCount >= 10) return 'Transcriptor/a avanzado/a';
    if (scoreCount >= 5) return 'Transcriptor/a en progreso';
    if (scoreCount >= 1) return 'Primeros compases';

    return 'Nuevo usuario';
  };

  const getNextGoal = () => {
    if (scoreCount >= 20) return 'Has alcanzado el nivel máximo actual.';
    if (scoreCount >= 10) return `Guarda ${20 - scoreCount} más para llegar a Maestro/a.`;
    if (scoreCount >= 5) return `Guarda ${10 - scoreCount} más para llegar a avanzado/a.`;
    if (scoreCount >= 1) return `Guarda ${5 - scoreCount} más para subir de nivel.`;

    return 'Guarda tu primera partitura para empezar tu progreso.';
  };

  return (
    <IonPage>
      <IonContent fullscreen className="profile-page">
        <div className="app-shell">
          <AppNavigation />

          <main className="profile-layout">
            <section className="profile-card">
              <div className="profile-hero">
                <div className="profile-avatar">
                  <IonIcon icon={personCircleOutline} />
                </div>

                <div>
                  <h1>Perfil</h1>
                  <p>{user?.email ?? 'Usuario no disponible'}</p>
                </div>
              </div>

              {isLoadingStats ? (
                <div className="profile-loading">
                  <IonSpinner name="crescent" />
                  <p>Cargando estadísticas...</p>
                </div>
              ) : (
                <>
                  <div className="profile-level-card">
                    <div>
                      <span>Nivel actual</span>
                      <strong>{getUserLevel()}</strong>
                      <p>{getNextGoal()}</p>
                    </div>

                    <IonIcon icon={trophyOutline} />
                  </div>

                  <div className="profile-stats-grid">
                    <article className="profile-stat-card">
                      <IonIcon icon={musicalNotesOutline} />
                      <div>
                        <span>Partituras guardadas</span>
                        <strong>{scoreCount}</strong>
                      </div>
                    </article>

                    <article className="profile-stat-card">
                      <IonIcon icon={calendarOutline} />
                      <div>
                        <span>Última actividad</span>
                        <strong>{formatDate(lastActivity)}</strong>
                      </div>
                    </article>

                    <article className="profile-stat-card">
                      <IonIcon icon={sparklesOutline} />
                      <div>
                        <span>Plan actual</span>
                        <strong>Free</strong>
                      </div>
                    </article>

                    <article className="profile-stat-card">
                      <IonIcon icon={mailOutline} />
                      <div>
                        <span>Cuenta</span>
                        <strong>Verificada</strong>
                      </div>
                    </article>
                  </div>

                  <div className="profile-actions">
                    <button
                      className="profile-secondary-button"
                      onClick={handleSendPasswordReset}
                      disabled={isSendingReset}
                    >
                      <IonIcon icon={keyOutline} />
                      {isSendingReset ? 'Enviando...' : 'Cambiar contraseña'}
                    </button>

                    <button
                      className="profile-logout-button"
                      onClick={handleLogout}
                    >
                      <IonIcon icon={logOutOutline} />
                      Cerrar sesión
                    </button>
                  </div>
                </>
              )}
            </section>
          </main>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Profile;