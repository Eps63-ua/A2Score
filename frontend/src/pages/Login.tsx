import { useState } from 'react';
import {
  IonButton,
  IonContent,
  IonInput,
  IonPage,
  IonSpinner,
} from '@ionic/react';
import { Link, useHistory } from 'react-router-dom';
import { APP_NAME } from '../config/app';
import { useAuth } from '../context/AuthContext';
import '../styles/Auth.css';

const Login: React.FC = () => {
  const history = useHistory();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      await login(email, password);
      history.replace('/home');
    } catch (error) {
      console.error(error);
      setErrorMessage('No se ha podido iniciar sesión. Revisa el correo y la contraseña.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="auth-page">
        <div className="auth-card">
          <h1>{APP_NAME}</h1>
          <p>Inicia sesión para guardar y consultar tus partituras.</p>

          <form onSubmit={handleLogin}>
            <label className="auth-field">
              <span>Email</span>
              <IonInput
                type="email"
                value={email}
                placeholder="tu@email.com"
                onIonInput={(event) => setEmail(String(event.detail.value ?? ''))}
              />
            </label>

            <label className="auth-field">
              <span>Contraseña</span>
              <IonInput
                type="password"
                value={password}
                placeholder="Tu contraseña"
                onIonInput={(event) => setPassword(String(event.detail.value ?? ''))}
              />
            </label>

            {errorMessage && (
              <div className="auth-error">
                {errorMessage}
              </div>
            )}

            <IonButton
              expand="block"
              type="submit"
              disabled={isSubmitting}
              className="auth-button"
            >
              {isSubmitting ? <IonSpinner name="crescent" /> : 'Entrar'}
            </IonButton>
          </form>

          <p className="auth-footer">
            ¿No tienes cuenta? <Link to="/register">Crear cuenta</Link>
          </p>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;