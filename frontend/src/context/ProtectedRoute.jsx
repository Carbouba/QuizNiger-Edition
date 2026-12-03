import { useQuizGame } from '../components/hooks/useQuizGame.jsx';
import { Outlet, Navigate } from 'react-router-dom';
import {useAuth} from "./AuthContext.jsx";

export default function ProtectedRoute() {
    const {isAuthenticated, loading} = useAuth();

    if (loading) {
        return <div className="mx-auto w-full max-w-6xl px-4 py-10 text-sm text-slate-500">Chargement…</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/connexion" replace />;
    }

    return <Outlet />;
}
