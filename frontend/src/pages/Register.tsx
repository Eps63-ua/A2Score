import { useState } from 'react';
import {
  IonButton,
  IonContent,
  IonInput,
  IonPage,
  IonSpinner,
} from '@ionic/react';
import { Link, useHistory } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import '../styles/Auth.css';

const Register: React.FC = () => {
  const history = useHistory();
  const { register } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();

    setMessage('');
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      await register(email, password);

      setMessage(
        'Cuenta creada correctamente. Si Supabase tiene activada la confirmación por email, revisa tu correo.'
      );

      setTimeout(() => {
        history.replace('/login');
      }, 1500);
    } catch (error) {
      console.error(error);
      setErrorMessage('No se ha podido crear la cuenta.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="auth-page">
        <div className="auth-card">
          <h1>Crear cuenta</h1>
          <p>Crea una cuenta para guardar tus partituras.</p>

          <form onSubmit={handleRegister}>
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
                placeholder="Mínimo 6 caracteres"
                onIonInput={(event) => setPassword(String(event.detail.value ?? ''))}
              />
            </label>

            {message && (
              <div className="auth-success">
                {message}
              </div>
            )}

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
              {isSubmitting ? <IonSpinner name="crescent" /> : 'Crear cuenta'}
            </IonButton>
          </form>

          <p className="auth-footer">
            ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
          </p>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Register;