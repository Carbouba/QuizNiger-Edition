import { lazy, Suspense } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Header from './components/layout/Header.jsx';
import LandingPage from './components/screens/LandingPage.jsx';
import BlogPage from './components/screens/BlogPage.jsx';
import CreateProfileScreen from './components/screens/CreateProfileScreen.jsx';
import QuizGame from './components/QuizGame.jsx';
import NotFoundPage from './components/screens/NotFoundPage.jsx';
import ProtectedRoute from './context/ProtectedRoute.jsx';
import { useQuizGame } from './components/hooks/useQuizGame.jsx';
import { getAccessToken } from './services/auth.js';
import { saveGoAnonymousa } from './services/api.js';
import {useAuth} from "./context/AuthContext.jsx";
import BottomNavigation from "./components/layout/BottomNavigation.jsx";
import AdminRoute from "./admin/AdminRoute.jsx";
import AdminLayout from "./admin/AdminLayout.jsx";
import AdminDashboard from "./admin/pages/AdminDashboard.jsx";
import AdminPlayers from "./admin/pages/AdminPlayers.jsx";
import AdminPlayerDetail from "./admin/pages/AdminPlayerDetail.jsx";
import AdminContent from "./admin/pages/AdminContent.jsx";
import AdminGames from "./admin/pages/AdminGames.jsx";
import AdminProgress from "./admin/pages/AdminProgress.jsx";
import AdminRoles from "./admin/pages/AdminRoles.jsx";
import AdminSettings from "./admin/pages/AdminSettings.jsx";
import {Toaster} from "react-hot-toast";

const AuthScreen = lazy(() => import('./components/screens/AuthScreen.jsx'));
const VerifyEmailScreen = lazy(() => import('./components/screens/VerifyEmailScreen.jsx'));
const CommunityScreen = lazy(() => import('./components/screens/CommunityScreen.jsx'));
const RankingScreen = lazy(() => import('./components/screens/RankingScreen.jsx'));
const AccountProfileScreen = lazy(() => import('./components/screens/AccountProfileScreen.jsx'));
const TeamDetailPage = lazy(() => import('./components/screens/TeamDetailPage.jsx'));
const PublicProfilePage = lazy(() => import('./components/screens/PublicProfilePage.jsx'));
const BlogDetailPage = lazy(() => import('./components/screens/BlogDetailPage.jsx'));
const PlayerGuidePage = lazy(() => import('./components/screens/PlayerGuidePage.jsx'));

function App() {
    const { isMuted, toggleSound, playButtonClick, playIntro } = useQuizGame();
    const {user, signOut} = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const prefersReducedMotion = useReducedMotion();
    const isAdminArea = location.pathname.startsWith("/admin");
    console.log((user))

    const handleLogout = async () => {
        await signOut();
        saveGoAnonymousa(true);
        navigate('/');
    };

    return (
       <>
            <Toaster
            position="bottom-left"
            reverseOrder={false}
        />
        <div className="min-h-screen w-full min-w-0 bg-white text-slate-900 flex flex-col justify-between selection:bg-amber-100 selection:text-amber-900">
            {/* Header global dynamique */}
            {!isAdminArea && (
                <Header
                    user={user}
                    isMuted={isMuted}
                    toggleSound={toggleSound}
                    onButtonClick={playButtonClick}
                    onLogout={handleLogout}
                    isAuthenticated={Boolean(getAccessToken())}
                />
            )}


            {/* Corps principal avec routage */}
            <AnimatePresence mode="wait" initial={false}>
            <motion.main
                key={location.pathname}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: "easeOut" }}
                className={isAdminArea ? "min-w-0 w-full flex-1 flex flex-col pb-0" : "min-w-0 w-full flex-1 flex flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0"}
            >
                <Suspense fallback={<div className="mx-auto w-full max-w-6xl px-4 py-10 text-sm text-slate-500">Chargement…</div>}>
                <Routes>
                    <Route element={<AdminRoute />}>
                        <Route path="/admin" element={<AdminLayout />}>
                            <Route index element={<AdminDashboard />} />
                            <Route path="players" element={<AdminPlayers />} />
                            <Route path="players/:id" element={<AdminPlayerDetail />} />
                            <Route path="content" element={<AdminContent />} />
                            <Route path="games" element={<AdminGames />} />
                            <Route path="progress" element={<AdminProgress />} />
                            <Route path="roles" element={<AdminRoles />} />
                            <Route path="settings" element={<AdminSettings />} />
                        </Route>
                    </Route>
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
                    <Route path="/blog/:slug" element={<BlogDetailPage />} />
                    <Route path="/guide" element={<PlayerGuidePage />} />
                    <Route path="/classement" element={<RankingScreen />} />
                    <Route path="/teams" element={<CommunityScreen initialTab="teams" />} />
                    <Route path="/teams/:slug" element={<TeamDetailPage />} />
                    <Route path="/teams/:slug/:id" element={<TeamDetailPage />} />
                    <Route path="/teams/:id" element={<TeamDetailPage />} />
                    <Route path="/u/:username" element={<PublicProfilePage />} />
                    <Route path="/connexion" element={<AuthScreen mode="login" />} />
                    <Route path="/inscription" element={<AuthScreen mode="register" />} />
                    <Route path="/verify-email" element={<VerifyEmailScreen />} />
                    <Route path="/communaute" element={<CommunityScreen initialTab="teams"/>}  />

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
                        <Route path="/me" element={<AccountProfileScreen />} />
                        <Route path="/profil" element={<AccountProfileScreen />} />
                    </Route>

                    {/* 5. Page 404 pour toute URL inconnue */}
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
                </Suspense>
            </motion.main>
            </AnimatePresence>
            {!isAdminArea && <BottomNavigation onButtonClick={playButtonClick} />}
        </div>
       </>
    );
}

export default App;
