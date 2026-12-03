import { lazy, Suspense } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Header from './components/layout/Header.jsx';
import LandingPage from './components/screens/LandingPage.jsx';
import BlogPage from './components/screens/BlogPage.jsx';
import CreateProfileScreen from './components/screens/CreateProfileScreen.jsx';
import QuizGame from './components/QuizGame.jsx';
import NotFoundPage from './components/screens/NotFoundPage.jsx';
import ProtectedRoute from './context/ProtectedRoute.jsx';
import { useQuizGame } from './components/hooks/useQuizGame.jsx';
import { getAccessToken, logout } from './services/auth.js';
import { saveGoAnonymousa } from './services/api.js';
import {useAuth} from "./context/AuthContext.jsx";

const AuthScreen = lazy(() => import('./components/screens/AuthScreen.jsx'));
const VerifyEmailScreen = lazy(() => import('./components/screens/VerifyEmailScreen.jsx'));
const CommunityScreen = lazy(() => import('./components/screens/CommunityScreen.jsx'));
const AccountProfileScreen = lazy(() => import('./components/screens/AccountProfileScreen.jsx'));

function App() {
    const { isMuted, toggleSound, playButtonClick, playIntro } = useQuizGame();
    const {user, signOut} = useAuth();
    const navigate = useNavigate();
    console.log((user))

    const handleLogout = async () => {
        await signOut();
        saveGoAnonymousa(true);
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-white text-slate-900 flex flex-col justify-between selection:bg-amber-100 selection:text-amber-900">
            {/* Header global dynamique */}
            <Header
                user={user}
                isMuted={isMuted}
                toggleSound={toggleSound}
                onButtonClick={playButtonClick}
                onLogout={handleLogout}
                isAuthenticated={Boolean(getAccessToken())}
            />

            {/* Corps principal avec routage */}
            <main className="flex-1 w-full flex flex-col">
                <Suspense fallback={<div className="mx-auto w-full max-w-6xl px-4 py-10 text-sm text-slate-500">Chargement…</div>}>
                <Routes>
                    {/* 1. Landing Page principale */}
                    <Route
                        path="/"
                        element={<LandingPage onPlayClick={playButtonClick} />}
                    />

                    {/* 2. Page Blog d'actualités */}
                    <Route
                        path="/blog"
                        element={<BlogPage />}
                    />
                    <Route path="/connexion" element={<AuthScreen mode="login" />} />
                    <Route path="/inscription" element={<AuthScreen mode="register" />} />
                    <Route path="/verify-email" element={<VerifyEmailScreen />} />
                    <Route path="/communaute" element={<CommunityScreen />} />

                    {/* 3. Création de profil (supporte les deux variantes d'URL) */}
                    <Route
                        path="/new-profile"
                        element={<CreateProfileScreen onBouttonClick={playButtonClick} intro={playIntro} />}
                    />
                    <Route
                        path="/new-profil"
                        element={<CreateProfileScreen onBouttonClick={playButtonClick} intro={playIntro} />}
                    />

                    {/* Ecran de jeu, pas besoin d'un compte pour acceder*/}
                    <Route path="/quiz" element={<QuizGame />} />

                    {/* 4. Routes protégées nécessitant un profil */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/moi" element={<AccountProfileScreen />} />
                        <Route path="/profil" element={<AccountProfileScreen />} />
                    </Route>

                    {/* 5. Page 404 pour toute URL inconnue */}
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
                </Suspense>
            </main>
        </div>
    );
}

export default App;
