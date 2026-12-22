import { motion } from 'motion/react';
import { X, Volume2, VolumeX, Trophy,MicOff, Mic } from 'lucide-react';
import {useEffect, useState} from "react";
import AnimatedNumber from './AnimatedNumber';
import { AnimatePresence } from 'motion/react';

export default function ProgressBar({
    currentIndex,
    totalQuestions,
    score,
    scoreDelta = 0,
    onOpenQuitModal,
    toggleSound,
    isMuted
}) {
    const progressPercent = ((currentIndex + 1) / totalQuestions) * 100;
    const [isRecording, setIsRecording] = useState(false);
    const [recordSeconds, setRecordSeconds] = useState(0);
    // Timer simulation d'enregistrement
    useEffect(() => {
        let interval;
        if (isRecording) {
            interval = setInterval(() => {
                setRecordSeconds(prev => prev + 1);
            }, 1000);
        } else {
            setRecordSeconds(0);
        }
        return () => clearInterval(interval);
    }, [isRecording]);

    const toggleRecording = () => {
        if (!isRecording) {
            setIsRecording(true);
        } else {
            // Fin d'enregistrement -> Déclenche l'extraction IA
            setIsRecording(false);
        }
    };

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
                    {/*{isRecording ? (*/}
                    {/*    <>*/}
                    {/*        <span className="text-xs font-bold">{recordSeconds}s • Arrêter</span>*/}
                    {/*    </>*/}
                    {/*) : (*/}
                    {/*    <>*/}
                    {/*        <span className="text-xs font-bold uppercase tracking-wider">Parler</span>*/}
                    {/*    </>*/}
                    {/*)}*/}
                    {/*<button*/}
                    {/*    onClick={toggleRecording}*/}
                    {/*    className={`relative z-10 w-5 h-5 rounded-full flex flex-col items-center justify-center transition-all shadow-xl transform active:scale-95 ${*/}
                    {/*        isRecording*/}
                    {/*            ? 'bg-red-600 text-white ring-8 ring-red-100'*/}
                    {/*            : 'bg-emerald-600 hover:bg-emerald-700 text-white ring-8 ring-emerald-100 hover:ring-emerald-200'*/}
                    {/*    }`}*/}
                    {/*>*/}
                    {/*</button>*/}
                    <div className="px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-200 text-amber-900 font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-2xs">
                        <Trophy size={14} className="text-qn-sungold" />
                        <AnimatedNumber value={score} suffix=" PTS" />
                        <AnimatePresence mode="wait">
                            {scoreDelta !== 0 && (
                                <motion.span
                                    key={scoreDelta}
                                    initial={{ opacity: 0, y: 8, scale: 0.8 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.25 }}
                                    className={scoreDelta > 0 ? "text-[10px] font-black text-emerald-700" : "text-[10px] font-black text-rose-700"}
                                >
                                    {scoreDelta > 0 ? "+" : ""}{scoreDelta}
                                </motion.span>
                            )}
                        </AnimatePresence>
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
