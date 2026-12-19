import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminRoute() {
    const { user, loading, isAuthenticated } = useAuth();
    if (loading) return <div className="grid min-h-screen place-items-center bg-slate-950 text-sm text-slate-300">Vérification des accès administrateur…</div>;
    if (!isAuthenticated) return <Navigate to="/connexion" replace />;
    if (!user?.is_staff) return <Navigate to="/" replace />;
    return <Outlet />;
}
