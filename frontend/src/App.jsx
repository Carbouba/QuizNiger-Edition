import { Routes, Route } from 'react-router-dom';
import Header from './components/layout/Header.jsx';
import LandingPage from './components/screens/LandingPage.jsx';
import BlogPage from './components/screens/BlogPage.jsx';
import CreateProfileScreen from './components/screens/CreateProfileScreen.jsx';
import QuizGame from './components/QuizGame.jsx';
import UserprofilePage from './components/screens/UserProfilPage.jsx';
import NotFoundPage from './components/screens/NotFoundPage.jsx';
import ProtectedRoute from './context/ProtectedRoute.jsx';
import { useQuizGame } from './components/hooks/useQuizGame.jsx';

function App() {
    const { user, isMuted, toggleSound, playButtonClick, playIntro } = useQuizGame();

    return (
        <div className="min-h-screen bg-white text-slate-900 flex flex-col justify-between selection:bg-amber-100 selection:text-amber-900">
            {/* Header global dynamique */}
            <Header
                user={user}
                isMuted={isMuted}
                toggleSound={toggleSound}
                onButtonClick={playButtonClick}
            />

            {/* Corps principal avec routage */}
            <main className="flex-1 w-full flex flex-col">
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

                    {/* 3. Création de profil (supporte les deux variantes d'URL) */}
                    <Route
                        path="/new-profile"
                        element={<CreateProfileScreen onBouttonClick={playButtonClick} intro={playIntro} />}
                    />
                    <Route
                        path="/new-profil"
                        element={<CreateProfileScreen onBouttonClick={playButtonClick} intro={playIntro} />}
                    />

                    {/* 4. Routes protégées nécessitant un profil */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/quiz" element={<QuizGame />} />
                        <Route path="/moi" element={<UserprofilePage />} />
                        <Route path="/profil" element={<UserprofilePage />} />
                    </Route>

                    {/* 5. Page 404 pour toute URL inconnue */}
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
