import React from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Award, CheckCircle } from 'lucide-react';

export default function ResultScreen({
                                         finalScore,
                                         hintsRemaining,
                                         highScore,
                                         onRestart
                                     }) {
    const gotBonus = hintsRemaining === 3;

    return (
        <motion.div
            key="finished"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border-2 border-slate-100 rounded-3xl p-8 md:p-12 text-center max-w-lg mx-auto w-full custom-card-shadow"
        >
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
                <Award size={32} />
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight mb-1">
                Partie terminée !
            </h2>
            <p className="text-slate-500 text-sm font-medium mb-6">
                Voici le récapitulatif de votre performance
            </p>

            {/* Badge Bonus Zéro Indice */}
            {gotBonus && (
                <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs md:text-sm font-bold flex items-center justify-center gap-2"
                >
                    <CheckCircle size={18} className="text-emerald-600 shrink-0" />
                    <span>🎁 BONUS +2 PTS : AUCUN INDICE UTILISÉ !</span>
                </motion.div>
            )}

            {/* Cartes de statistiques épurées */}
            <div className="grid grid-cols-3 gap-3 mb-8">
                <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Score
          </span>
                    <span className="text-2xl md:text-3xl font-black text-slate-900">
            {finalScore}
          </span>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Indices
          </span>
                    <span className="text-2xl md:text-3xl font-black text-slate-700">
            {hintsRemaining}/3
          </span>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Record
          </span>
                    <span className="text-2xl md:text-3xl font-black text-blue-600">
            {highScore}
          </span>
                </div>
            </div>

            {/* Bouton Rejouer */}
            <button
                onClick={onRestart}
                className="w-full py-4.5 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white rounded-2xl text-base font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
                <RotateCcw size={18} />
                <span>Recommencer une partie</span>
            </button>
        </motion.div>
    );
}
