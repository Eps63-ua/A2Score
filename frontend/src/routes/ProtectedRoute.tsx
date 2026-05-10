import { Redirect, Route, type RouteProps } from 'react-router-dom';
import { IonSpinner } from '@ionic/react';
import { useAuth } from '../context/AuthContext';

//si no iniciamos sesion nos lleva a login , proteccion paginas
type ProtectedRouteProps = RouteProps & {
  component: React.ComponentType<any>;
};

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  component: Component,
  ...rest
}) => {
  const { user, isAuthLoading } = useAuth();

  return (
    <Route
      {...rest}
      render={(props) => {
        if (isAuthLoading) {
          return (
            <div className="auth-loading-screen">
              <IonSpinner name="crescent" />
            </div>
          );
        }

        if (!user) {
          return <Redirect to="/login" />;
        }

        return <Component {...props} />;
      }}
    />
  );
};

export default ProtectedRoute;