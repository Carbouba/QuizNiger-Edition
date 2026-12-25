import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Lightbulb } from 'lucide-react';

export default function QuestionCard({ question, currentIndex, showHint }) {
    const prefersReducedMotion = useReducedMotion();
    if (!question) return null;
    console.log('question', question);

    const formattedIndex = currentIndex !== undefined
        ? String(currentIndex + 1).padStart(2, '0')
        : null;

    return (
        <div className="w-full mb-5">
            {/* Carte de Question Élevée */}
            <motion.div
                key={question.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
                className="w-full p-6 sm:p-8 rounded-[28px] bg-white border border-slate-200/90 shadow-md text-center relative overflow-hidden"
            >
              <div className="flex-col md:flex-normal md:justify-center md:items-center gap-2">
                    {/* Badge Catégorie */}
                {question.category && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-qn-terracotta text-[10px] font-black uppercase tracking-widest mb-3">
                        <span>✦</span>
                        <span>{question.category}</span>
                    </div>
                )}
                {question?.source && (
                    <div className="inline-flex items-center gap-1.5 px-3 ml-2 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-500 text-[10px] font-black tracking-widest mb-3">
                        <span className="font-bold text-slate-900">Source : </span>
                        <span>{question?.source}</span>
                    </div>
                )}
              </div>

                {/* Numéro de question discret */}
                {formattedIndex && (
                    <span className="block text-[10px] font-black tracking-widest text-slate-400 uppercase mb-2">
                        QUESTION {formattedIndex}
                    </span>
                )}

                {/* Intitulé de la question */}
                <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 leading-snug tracking-tight max-w-xl mx-auto">
                    {question.text}
                </h2>
            </motion.div>

            {/* Révélation d'indice stylisée (si activé) */}
            <AnimatePresence>
                {showHint && (
                    <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, height: 0, y: -4 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                        className="mt-3 p-3.5 rounded-2xl bg-[#FFF8EC] border border-amber-200/90 text-amber-900 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-2xs"
                    >
                        <Lightbulb size={16} className="text-qn-sungold shrink-0" />
                        <span>
                            {question.hint
                                ? `Indice : ${question.hint}`
                                : 'Indice en attente.'}
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
