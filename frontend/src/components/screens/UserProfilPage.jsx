import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Trophy, Play, User, Edit3, ArrowLeft } from 'lucide-react';
import { useQuizGame } from '../hooks/useQuizGame.jsx';
import {useAuth} from "../../context/AuthContext.jsx";

export default function UserprofilePage() {
    const { user } = useAuth();

    const avatarSrc = user?.avatar ? `/characters/avatars/${user.avatar}.svg` : null;
    const memberSince = user?.created_at
        ? new Intl.DateTimeFormat('fr-FR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        }).format(new Date(user.created_at))
        : '';

    return (
        <div className="w-full max-w-2xl mx-auto px-4 py-8">
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl border border-slate-200 shadow-md p-6 sm:p-10 flex flex-col items-center text-center relative overflow-hidden"
            >
                {/* Décoration d'arrière-plan */}
                <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-r from-amber-200 via-orange-200 to-amber-300" />

                {/* Avatar circulaire */}
                <div className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-white shadow-xl bg-amber-100 flex items-center justify-center overflow-hidden mb-4 mt-6">
                    {avatarSrc ? (
                        <img
                            src={avatarSrc}
                            alt={user?.user_name || "Avatar"}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                    ) : (
                        <span className="font-display font-bold text-3xl text-qn-terracotta">
                            {user?.user_name?.substring(0, 2).toUpperCase() || 'QN'}
                        </span>
                    )}
                </div>

                {/* Titre et noms */}
                <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black uppercase tracking-wider mb-2">
                    Futur Champion
                </span>

                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                    {user?.full_name || "Joueur QuizNiger"}
                </h1>
                <p className="text-sm font-bold text-qn-terracotta ">
                    @{user?.user_name || "joueur"}
                </p>
                <span className="px-1.5 py-0.5 rounded text-[12px] bg-slate-400/50 font-bold font-display text-slate-700 mb-8 mt-2">Membre depuis {memberSince}</span>

                {/* Grille de stats */}
                <div className="grid grid-cols-2 gap-4 w-full mb-8">
                    <div className="p-4 rounded-2xl bg-[#FFF8EC] border border-amber-200/80 flex flex-col items-center">
                        <div className="w-9 h-9 rounded-xl bg-qn-sungold text-white flex items-center justify-center mb-2 shadow-xs">
                            <Trophy size={18} />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            Meilleur Record
                        </span>
                        <span className="font-display text-2xl font-bold text-slate-900">
                            {highScore} <small className="text-xs text-slate-400">pts</small>
                        </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col items-center">
                        <div className="w-9 h-9 rounded-xl bg-qn-oasis text-white flex items-center justify-center mb-2 shadow-xs">
                            <User size={18} />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            Rang Actuel
                        </span>
                        <span className="font-display text-sm sm:text-base font-bold text-slate-900">
                            Explorateur
                        </span>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 w-full">
                    <Link
                        to="/quiz"
                        className="btn-3d-green flex-1 py-3.5 px-6 rounded-2xl font-display text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                    >
                        <Play fill="currentColor" size={16} />
                        <span>Jouer une partie</span>
                    </Link>

                    <Link
                        to="/new-profile"
                        className="btn-3d-white py-3.5 px-6 rounded-2xl font-display text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                    >
                        <Edit3 size={16} />
                        <span>Modifier le profil</span>
                    </Link>
                </div>

                <div className="mt-6">
                    <Link
                        to="/"
                        className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 transition-colors"
                    >
                        <ArrowLeft size={14} />
                        <span>Retourner à l'accueil</span>
                    </Link>
                </div>

            </motion.div>
        </div>
    );
}
