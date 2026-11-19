import {motion} from "motion/react";
import {useQuizGame} from "../hooks/useQuizGame.jsx";
import UserProfileAvatar from "../ui/UserProfileAvatar.jsx";

export default function  UserprofilePage() {
    const {user} = useQuizGame()
    return (
        <motion.div className="w-full flex flex-col p-6 md:p-10  mx-auto border border-slate-300/80 rounded-xl shadow-xs">
            <UserProfileAvatar fullName={user.full_name}/>
        </motion.div>
    );
}