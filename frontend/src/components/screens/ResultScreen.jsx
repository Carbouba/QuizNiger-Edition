import { motion } from 'motion/react';
import { RotateCcw, Award, CheckCircle, Flame, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ResultScreen({
    finalScore,
    hintsRemaining,
    highScore,
    onRestart,
    user,
    correctQuestions,
    totalQuestions,
    onBouttonClick
}) {
    const gotBonus = hintsRemaining === 3;
    const hasBeatenRecord = finalScore > highScore;

    const handleRestart = () => {
        if (typeof onBouttonClick === 'function') onBouttonClick();
        onRestart();
    };

    // Attribution d'un rang / titre selon le score
    const ratio = totalQuestions > 0 ? correctQuestions / totalQuestions : 0;
    let rankTitle = "Initié du Sahel";
    let rankSubtitle = "Continue de t'entraîner pour gravir les échelons !";
    if (ratio >= 0.9) {
        rankTitle = "Grand Maître du Niger";
        rankSubtitle = "Performance légendaire digne des plus grands sages !";
    } else if (ratio >= 0.7) {
        rankTitle = "Savant du Fleuve";
        rankSubtitle = "Une maîtrise impressionnante de la culture nigérienne !";
    } else if (ratio >= 0.5) {
        rankTitle = "Explorateur Aguerri";
        rankSubtitle = "Très bon score ! Encore un effort pour le sans-faute.";
    }

    return (
        <motion.div
            key="finished"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg mx-auto p-4 sm:p-6 text-center select-none"
        >
            {/* Header Trophée Royal */}
            <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", bounce: 0.5, duration: 0.7 }}
                className="relative inline-block mb-4"
            >
                <div className="w-24 h-24 rounded-3xl bg-linear-to-b from-amber-300 to-amber-500 border-4 border-white shadow-[0_8px_20px_rgba(245,158,11,0.35)] flex items-center justify-center text-white mx-auto">
                    <Award size={52} strokeWidth={2.5} />
                </div>
                {hasBeatenRecord && (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.3 }}
                        className="absolute -top-2 -right-3 bg-rose-500 text-white text-[10px] font-heading font-black px-2.5 py-1 rounded-full shadow-md flex items-center gap-1"
                    >
                        <Flame size={12} className="fill-current" />
                        NOUVEAU RECORD !
                    </motion.div>
                )}
            </motion.div>

            {/* Titre & Félicitations */}
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight mb-1">
                {rankTitle}
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm font-medium mb-6">
                Bravo <strong className="text-slate-800">@{user?.user_name || 'Joueur'}</strong> ! {rankSubtitle}
            </p>

            {/* Badge Bonus Zéro Indice */}
            {gotBonus && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-5 py-2.5 px-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl text-emerald-900 text-xs font-heading font-black flex items-center justify-center gap-2 shadow-xs"
                >
                    <CheckCircle size={18} className="text-emerald-600 shrink-0" />
                    <span>✦ BONUS +2 POINTS : AUCUN INDICE UTILISÉ ! ✦</span>
                </motion.div>
            )}

            {/* Grille des 3 statistiques style carte 3D */}
            <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="p-3.5 bg-white rounded-2xl border-2 border-slate-200 shadow-[0_3px_0_#CBD5E1] flex flex-col items-center">
                    <span className="text-[10px] font-heading font-black text-slate-400 uppercase tracking-wider mb-1">
                        Score final
                    </span>
                    <span className="text-2xl sm:text-3xl font-heading font-black text-slate-900">
                        {finalScore}
                    </span>
                </div>

                <div className="p-3.5 bg-white rounded-2xl border-2 border-slate-200 shadow-[0_3px_0_#CBD5E1] flex flex-col items-center">
                    <span className="text-[10px] font-heading font-black text-slate-400 uppercase tracking-wider mb-1">
                        Bonnes rép.
                    </span>
                    <span className="text-2xl sm:text-3xl font-heading font-black text-emerald-600">
                        {correctQuestions}/{totalQuestions}
                    </span>
                </div>

                <div className="p-3.5 bg-white rounded-2xl border-2 border-slate-200 shadow-[0_3px_0_#CBD5E1] flex flex-col items-center">
                    <span className="text-[10px] font-heading font-black text-slate-400 uppercase tracking-wider mb-1">
                        Record
                    </span>
                    <span className="text-2xl sm:text-3xl font-heading font-black text-qn-terracotta">
                        {Math.max(highScore, finalScore)}
                    </span>
                </div>
            </div>

            {/* Actions CTA : Rejouer + Profil */}
            <div className="flex flex-col gap-3">
                <button
                    type="button"
                    onClick={handleRestart}
                    className="btn-3d btn-3d-green w-full py-4 px-6 rounded-2xl flex items-center justify-center gap-2.5 text-base font-heading font-black uppercase tracking-wider cursor-pointer"
                >
                    <RotateCcw size={20} strokeWidth={2.5} />
                    <span>Rejouer une partie</span>
                </button>

                <Link
                    to="/moi"
                    className="btn-3d btn-3d-white w-full py-3 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm font-heading font-bold text-slate-700 cursor-pointer"
                >
                    <span>Voir mon profil & statistiques</span>
                    <ArrowRight size={16} />
                </Link>
            </div>
        </motion.div>
    );
}
