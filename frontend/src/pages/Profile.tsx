import {
  IonContent,
  IonIcon,
  IonPage,
} from '@ionic/react';
import {
  personCircleOutline,
  logOutOutline,
  mailOutline,
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';

import AppNavigation from '../components/layout/AppNavigation';
import { useAuth } from '../context/AuthContext';

import '../styles//Profile.css';

const Profile: React.FC = () => {
  const history = useHistory();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    history.replace('/home');
  };

  return (
    <IonPage>
      <IonContent fullscreen className="profile-page">
        <div className="app-shell">
          <AppNavigation />

          <main className="profile-layout">
            <section className="profile-card">
              <div className="profile-avatar">
                <IonIcon icon={personCircleOutline} />
              </div>

              <h1>Perfil</h1>

              <div className="profile-info-row">
                <IonIcon icon={mailOutline} />
                <div>
                  <span>Email</span>
                  <strong>{user?.email ?? 'Usuario no disponible'}</strong>
                </div>
              </div>

              <button className="profile-logout-button" onClick={handleLogout}>
                <IonIcon icon={logOutOutline} />
                Cerrar sesión
              </button>
            </section>
          </main>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Profile;