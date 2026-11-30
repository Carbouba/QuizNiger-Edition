import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { cn } from '../../lib/utils';

const LETTERS = ['A', 'B', 'C', 'D'];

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
    const isTargetAnswer = Boolean(correctAnswer)
        && option.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
    const hasAnswered = selectedOption !== null;
    const letter = LETTERS[index] || `${index + 1}`;

    // Status styles
    let containerStyle = "bg-white text-slate-800 border-2 border-slate-200/90 shadow-[0_4px_0_#CBD5E1] hover:border-qn-oasis/60 hover:shadow-[0_4px_0_#059669] hover:-translate-y-[2px] active:translate-y-[2px] active:shadow-[0_1px_0_#CBD5E1]";
    let badgeStyle = "bg-slate-100 text-slate-700 border border-slate-200";

    if (hasAnswered) {
        if (isSelected) {
            if (isCorrect) {
                containerStyle = "bg-emerald-50 text-emerald-950 border-2 border-emerald-500 shadow-[0_4px_0_#047857]";
                badgeStyle = "bg-emerald-500 text-white border border-emerald-600";
            } else {
                containerStyle = "bg-rose-50 text-rose-950 border-2 border-rose-500 shadow-[0_4px_0_#BE123C]";
                badgeStyle = "bg-rose-500 text-white border border-rose-600";
            }
        } else if (isTargetAnswer) {
            // Reveal correct answer if user got it wrong
            containerStyle = "bg-emerald-50/70 text-emerald-950 border-2 border-emerald-500 shadow-[0_4px_0_#047857]";
            badgeStyle = "bg-emerald-500 text-white border border-emerald-600";
        } else {
            containerStyle = "bg-slate-50 text-slate-400 border-2 border-slate-200 shadow-none opacity-60";
            badgeStyle = "bg-slate-200 text-slate-400 border-transparent";
        }
    }

    return (
        <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSelect(option)}
            disabled={hasAnswered || isDisabled}
            className={cn(
                "w-full p-4 rounded-2xl text-left transition-all duration-150 flex items-center justify-between cursor-pointer font-sans select-none",
                isDisabled && "opacity-0 invisible pointer-events-none",
                containerStyle
            )}
        >
            <div className="flex items-center gap-3.5 min-w-0">
                {/* Pastille lettre 3D tactile (A, B, C, D) */}
                <span
                    className={cn(
                        "w-9 h-9 rounded-xl flex items-center justify-center font-heading text-sm font-black shrink-0 transition-colors shadow-xs",
                        badgeStyle
                    )}
                >
                    {letter}
                </span>

                {/* Libellé de l'option */}
                <span className="font-bold text-sm sm:text-base leading-snug break-words">
                    {option}
                </span>
            </div>

            {/* Indicateur de validation */}
            {hasAnswered && (
                <div className="shrink-0 ml-3">
                    {isTargetAnswer && (
                        <span className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                            <Check size={16} strokeWidth={3} />
                        </span>
                    )}
                    {isSelected && !isCorrect && (
                        <span className="w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-xs">
                            <X size={16} strokeWidth={3} />
                        </span>
                    )}
                </div>
            )}
        </motion.button>
    );
}
