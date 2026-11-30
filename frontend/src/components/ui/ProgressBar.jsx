import { motion } from 'motion/react';
import { X, Volume2, VolumeX, Trophy } from 'lucide-react';

export default function ProgressBar({
    currentIndex,
    totalQuestions,
    score,
    onOpenQuitModal,
    toggleSound,
    isMuted
}) {
    const progressPercent = ((currentIndex + 1) / totalQuestions) * 100;
    // Timer simulation d'enregistrement
    // useEffect(() => {
    //     let interval;
    //     if (isRecording) {
    //         interval = setInterval(() => {
    //             setRecordSeconds(prev => prev + 1);
    //         }, 1000);
    //     } else {
    //         setRecordSeconds(0);
    //     }
    //     return () => clearInterval(interval);
    // }, [isRecording]);

    return (
        <div className="w-full mb-6">
            <div className="flex items-center justify-between gap-3">
                
                {/* 1. Bouton Quitter rouge 3D (Style Royal Match) */}
                <button
                    onClick={onOpenQuitModal}
                    className="btn-3d-red w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer shadow-sm hover:scale-105 transition-all"
                    title="Quitter la partie"
                    aria-label="Quitter la partie"
                >
                    <X size={20} strokeWidth={2.5} />
                </button>

                {/* 2. Barre de progression centrale avec compteur */}
                <div className="flex-1 flex flex-col items-center max-w-xs mx-auto">
                    <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-slate-500 mb-1">
                        Question {currentIndex + 1} / {totalQuestions}
                    </span>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden border border-slate-300/40">
                        <motion.div
                            className="h-full bg-qn-oasis rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                        />
                    </div>
                </div>

                {/*<div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden border border-slate-300/40">*/}
                {/*    <motion.div*/}
                {/*        className="h-full bg-qn-oasis rounded-full"*/}
                {/*        initial={{ width: 0 }}*/}
                {/*        animate={{ width: `${progressPercent}%` }}*/}
                {/*        transition={{ type: "spring", bounce: 0, duration: 0.4 }}*/}
                {/*    />*/}
                {/*</div>*/}

                {/* 3. Badge Score Doré & Toggle Son */}
                <div className="flex items-center gap-2 shrink-0">
                    <div className="px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-200 text-amber-900 font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-2xs">
                        <Trophy size={14} className="text-qn-sungold" />
                        <span>{score} PTS</span>
                    </div>

                    {toggleSound && (
                        <button
                            onClick={toggleSound}
                            className="w-10 h-10 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 transition-colors cursor-pointer shadow-2xs"
                            title={isMuted ? "Activer le son" : "Couper le son"}
                        >
                            {isMuted ? <VolumeX size={18} className="text-slate-400" /> : <Volume2 size={18} className="text-qn-oasis" />}
                        </button>
                    )}
                </div>

            </div>
        </div>
    );
}
