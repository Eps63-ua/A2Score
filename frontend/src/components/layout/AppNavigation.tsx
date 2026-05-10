import { IonIcon } from '@ionic/react';
import {
  musicalNotesOutline,
  homeOutline,
  bookOutline,
  personCircleOutline,
} from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';

import { APP_NAME } from '../../config/app';
import { useAuth } from '../../context/AuthContext';

import '../../styles/navigation.css';

const AppNavigation: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const { user } = useAuth();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const goToProfileOrLogin = () => {
    if (user) {
      navigateTo('/profile');
    } else {
      navigateTo('/login');
    }
  };

  const navigateTo = (path: string) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    history.push(path);
  };
  return (
    <>
      <header className="top-bar">
        <div className="brand" onClick={() => history.push('/home')}>
          <div className="brand-icon">
            <IonIcon icon={musicalNotesOutline} />
          </div>

          <h1>
            <span>{APP_NAME}</span>
          </h1>
        </div>

        <nav className="desktop-nav">
          <button
            className={`nav-button ${isActive('/home') ? 'active' : ''}`}
            onClick={() => navigateTo('/home')}
          >
            <IonIcon icon={homeOutline} />
            Principal
          </button>

          <button
            className={`nav-button ${isActive('/my-scores') ? 'active' : ''}`}
            onClick={() => navigateTo('/my-scores')}
          >
            <IonIcon icon={bookOutline} />
            Mis Partituras
          </button>

          <button
            className={`nav-button ${isActive('/profile') || isActive('/login') ? 'active' : ''}`}
            onClick={goToProfileOrLogin}
          >
            <IonIcon icon={personCircleOutline} />
            {user ? 'Perfil' : 'Entrar'}
          </button>
        </nav>
      </header>

      <nav className="mobile-nav">
        <button
          className={`mobile-nav-item ${isActive('/home') ? 'active' : ''}`}
          onClick={() => navigateTo('/home')}
        >
          <IonIcon icon={homeOutline} />
          <span>Principal</span>
        </button>

        <button
          className={`mobile-nav-item ${isActive('/my-scores') ? 'active' : ''}`}
          onClick={() => navigateTo('/my-scores')}
        >
          <IonIcon icon={bookOutline} />
          <span>Partituras</span>
        </button>

        <button
          className={`mobile-nav-item ${isActive('/profile') || isActive('/login') ? 'active' : ''}`}
          onClick={goToProfileOrLogin}
        >
          <IonIcon icon={personCircleOutline} />
          <span>{user ? 'Perfil' : 'Entrar'}</span>
        </button>
      </nav>
    </>
  );
};

export default AppNavigation;