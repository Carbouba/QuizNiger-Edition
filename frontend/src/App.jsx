import QuizGame from "./components/QuizGame.jsx";
import {Routes, Route, useLocation, useNavigate} from "react-router-dom";
import CreateProfileScreen from "./components/screens/CreateProfileScreen.jsx";
import {useQuizGame} from "./components/hooks/useQuizGame.jsx";
import ProtectedRoute from "./context/ProtectedRoute.jsx";
import {useEffect} from "react";
import UserprofilePage from "./components/screens/UserProfilPage.jsx";


function App() {
    // const location = useLocation()
    const navigate = useNavigate()
    useEffect(() => {
        if(location.pathname === '/'){
            navigate('/quiz')
        }
    }, [navigate]);

    const {playIntro, playButtonClick} = useQuizGame()

    return (
        <div
            className="min-h-screen bg-white text-slate-900 flex flex-col justify-between selection:bg-blue-100 selection:text-blue-900">
            <main className="w-full max-w-4xl mx-auto px-4 py-6 md:py-10 flex-1 flex flex-col justify-center">
                <Routes>
                    <Route path="/new-profil" element={<CreateProfileScreen
                        onBouttonClick={playButtonClick}
                        intro={playIntro}
                    />}/>
                    <Route element={<ProtectedRoute/>}>
                        <Route path="/quiz" element={<QuizGame/>}/>
                        <Route path="/profil" element={<UserprofilePage/>}></Route>
                    </Route>

                </Routes>
            </main>
        </div>
    )
}

export default App
