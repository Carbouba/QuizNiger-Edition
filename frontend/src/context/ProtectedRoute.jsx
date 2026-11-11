import {useQuizGame} from "../components/hooks/useQuizGame.jsx";
import {Outlet, Navigate} from "react-router-dom";


export default function ProtectedRoute(){
    //   Initialisation de l'utilisateur
    const { user } = useQuizGame()
    console.log(user)

    // Si l'utilisateur n'existe pas, renvoyer vers la page de création de profile
    if (!user){
        return <Navigate to="/new-profile"/>
    }

//     Sinon, continuer
    return <Outlet/>
}