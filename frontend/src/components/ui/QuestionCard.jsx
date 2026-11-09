import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

export default function QuestionCard({ question, showHint }) {
    if (!question) return null;

    return (
        <div className="mb-8 text-left">
            {/* Badge Catégorie sobre */}
            {question.category && (
                <span className="inline-block mb-3 px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold tracking-wide">
          {question.category}
        </span>
            )}

            {/* Titre de la question : Typographie grande, noire, épurée */}
            <motion.h2
                key={question.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl md:text-3xl font-black text-slate-900 leading-snug tracking-tight"
            >
                {question.text}
            </motion.h2>

            {/* Révélation de l'indice */}
            <AnimatePresence>
                {showHint && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-xs md:text-sm font-semibold text-blue-900 flex items-center gap-2"
                    >
                        <span>💡</span>
                        <span>
              {question.options
                  ? "Indice : 2 mauvaises options ont été écartées !"
                  : `Indice : Commence par '${question.answer[0]}' (contient ${question.answer.length} lettres)`}
            </span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
