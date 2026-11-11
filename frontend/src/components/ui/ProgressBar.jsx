import React from 'react';
import { motion } from 'motion/react';
import { X, Volume2, VolumeX } from 'lucide-react';

export default function ProgressBar({
                                        currentIndex,
                                        totalQuestions,
                                        score,
                                        highScore,
                                        onOpenQuitModal, user,toggleSound, isMuted, onBouttonClick
                                    }) {

    const handleQuit = () => {
        onBouttonClick()
        if (onOpenQuitModal) onOpenQuitModal();
    }
    return (
        <div className="w-full mb-8">
            {/* 1. Barre supérieure : Quitter, Titre centré, Son */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <button
                    onClick={
                        handleQuit
                    }
                    className="py-1.5 px-3 group bg-brand-orange hover:bg-brand-orange-hover active:scale-98 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
                >
                    <X size={20} className="transition-all group-hover:scale-[1.5] "/>
                    <span>Quitter la partie</span>
                </button>
                <button
                    onClick={toggleSound}
                    className={`p-2 -mr-2 rounded-full transition-colors cursor-pointer bg-blue-50 ${
                        isMuted
                            ? 'text-slate-300 hover:text-slate-500 hover:bg-slate-100'
                            : 'text-blue-600 hover:bg-blue-100'
                    }`}
                    title={isMuted ? "Activer le son" : "Couper le son"}
                >
                    {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
            </div>

            {/* 2. Zone Versus / Scores avec petits points indicateurs (comme sur l'image) */}
            <div className="flex items-center justify-between px-2 mb-6">
                {/* Joueur Actuel */}
                <div className="flex flex-col items-start">

                    <div
                        className="flex items-center gap-2 justify-center text-4xl md:text-7xl font-black text-slate-900 mt-1"
                    >
                        <motion.div
                        key={score}
                        initial={{scale: 2}}
                        animate={{scale: 1}}>
                        {score}
                        </motion.div>
                        <div className="flex flex-col items-start gap-2 ">
                            <span className="text-xs font-bold text-slate-700 block leading-tight">@{user.user_name}</span>
                            <span className="inline-block bg-blue-50 text-blue-600 text-[10px] font-bold px-1.5 py-0.2 rounded">
                          Votre record</span>
                        </div>
                    </div>

                    {/* Points de progression discrets */}
                    <div className="flex items-center gap-1.5 mt-2">
                        {Array.from({ length: totalQuestions }).map((_, i) => (
                            <span
                                key={i}
                                className={`w-2 h-2 rounded-full transition-colors ${
                                    i === currentIndex
                                        ? 'bg-brand-green scale-125'
                                        : i < currentIndex
                                            ? 'bg-slate-400'
                                            : 'bg-slate-200'
                                }`}
                            />
                        ))}
                    </div>
                </div>

                {/* Cercle central de la question en cours (comme le 7 cerclé de l'image) */}
            {/*    <div className="relative flex items-center justify-center">*/}
            {/*        <div className="w-14 h-14 rounded-full border-4 border-slate-100 border-t-blue-600 flex items-center justify-center">*/}
            {/*<span className="text-lg font-black text-slate-900">*/}
            {/*  {currentIndex + 1}*/}
            {/*</span>*/}
            {/*        </div>*/}
            {/*    </div>*/}

                {/* Record à battre */}
                <div className="flex flex-col items-end">
                    <div
                        className="flex items-center gap-2 mb-1"
                    >
                        <div className="text-right">
                            <span className="text-xs font-bold text-slate-700 block leading-tight">Record</span>
                            <span className="inline-block bg-amber-50 text-amber-700 text-[10px] font-bold px-1.5 py-0.2 rounded">Record à batre</span>
                        </div>
                        <motion.div
                            className="text-4xl md:text-7xl font-black text-slate-400 mt-1"
                            key={highScore}
                            initial={{scale: 2}}
                            animate={{scale: 1}}
                        >
                            {highScore}
                        </motion.div>
                    </div>



                    {/* Points décoratifs côté record */}
                    <div className="flex items-center gap-1.5 mt-2">
                        {Array.from({ length: totalQuestions }).map((_, i) => (
                            <span
                                key={i}
                                className={`w-2 h-2 rounded-full ${
                                    i < (highScore > totalQuestions ? totalQuestions : highScore)
                                        ? 'bg-brand-orange/60'
                                        : 'bg-slate-200'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* En-tête : Progression & Score */}
            <div className="mb-8">
                <div className="flex justify-between items-end mb-3">
                  <span className="text-xs font-mono text-gray-400 uppercase tracking-widest block mb-1">Question</span>
                        <div className="text-2xl md:text-3xl font-bold text-slate-900">
                            {currentIndex + 1}{" "}
                            <span className="text-gray-500 text-lg">/ {totalQuestions}</span>
                        </div>
                </div>

                {/* Barre de progression fluide */}
                <div className="h-2 w-full bg-slate-400/20 rounded-full overflow-hidden border border-white/5">
                    <motion.div
                        className="h-full bg-linear-to-r from-brand-green to-brand-orange"
                        initial={{ width: 0 }}
                        animate={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
                        transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
                    />
                </div>
            </div>

        </div>
    );
}
