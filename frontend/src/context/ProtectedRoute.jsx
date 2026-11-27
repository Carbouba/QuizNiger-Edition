import { useQuizGame } from '../components/hooks/useQuizGame.jsx';
import { Outlet, Navigate } from 'react-router-dom';

export default function ProtectedRoute() {
    const { user, isGoAnonymous } = useQuizGame();

    // Si le joueur n'a pas encore créé de profil, redirection vers la page de création
    if (!user) {
       if (isGoAnonymous === false) return <Navigate to="/new-profile" replace />;
    }

    return <Outlet />;
}
