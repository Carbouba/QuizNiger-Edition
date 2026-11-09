import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function OptionButton({
                                         option,
                                         index,
                                         correctAnswer,
                                         selectedOption,
                                         isCorrect,
                                         isDisabled,
                                         onSelect
                                     }) {
    const isSelected = selectedOption === option;
    const isTargetAnswer = option.trim().toLowerCase() === correctAnswer.trim().toLowerCase();

    return (
        <motion.button
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            onClick={() => onSelect(option)}
            disabled={selectedOption !== null || isDisabled}
            className={cn(
                "w-full p-4 md:p-5 rounded-2xl text-left transition-all duration-200 flex items-center justify-between cursor-pointer border-2 bg-white",
                isDisabled && "opacity-0 invisible pointer-events-none",

                // État sélectionné (résultat)
                isSelected
                    ? isCorrect
                        ? "border-emerald-500 bg-emerald-50 text-emerald-950 shadow-sm"
                        : "border-rose-500 bg-rose-50 text-rose-950 shadow-sm"
                    : selectedOption !== null && isTargetAnswer
                        ? "border-emerald-500 bg-emerald-50 text-emerald-950 shadow-sm"
                        : "border-slate-200 text-slate-900 hover:border-brand-green hover:bg-slate-50/60 custom-button-shadow hover:-translate-y-0.5 active:translate-y-0"
            )}
        >
            <div className="flex items-center gap-3.5">
                {/* Pastille numérotée (1, 2, 3, 4) comme dans votre image de référence */}
                <span
                    className={cn(
                        "w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-colors shrink-0",
                        isSelected
                            ? isCorrect
                                ? "bg-emerald-200/80 text-emerald-800"
                                : "bg-rose-200/80 text-rose-800"
                            : selectedOption !== null && isTargetAnswer
                                ? "bg-emerald-200/80 text-emerald-800"
                                : "bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600"
                    )}
                >
          {index + 1}
        </span>

                {/* Texte de l'option */}
                <span className="font-semibold text-base md:text-lg text-slate-800">
          {option}
        </span>
            </div>

            {/* Icône de confirmation */}
            {selectedOption !== null && (
                <span className="shrink-0 ml-2">
          {isTargetAnswer && <CheckCircle2 className="text-emerald-600" size={22} />}
                    {isSelected && !isCorrect && <XCircle className="text-rose-600" size={22} />}
        </span>
            )}
        </motion.button>
    );
}
