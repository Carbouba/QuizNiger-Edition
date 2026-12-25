import { motion, useReducedMotion } from 'motion/react';
import { Check, X, LoaderCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function OptionButton({
    option,
    index,
    correctAnswer,
    selectedOption,
    isCorrect,
    isPending = false,
    isDisabled,
    onSelect
}) {
    const prefersReducedMotion = useReducedMotion();
    const isSelected = selectedOption === option;
    const isTargetAnswer = Boolean(correctAnswer)
        && option.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
    const hasAnswered = selectedOption !== null;
    const isWrongSelection = hasAnswered && !isPending && isSelected && isCorrect === false;
    const isCorrectSelection = hasAnswered && !isPending && isSelected && isCorrect === true;
    const letter = LETTERS[index] || `${index + 1}`;
    const isUnavailable = hasAnswered || isDisabled;

    // Les états visuels reflètent uniquement le résultat transmis par Django.
    let containerStyle = "bg-white text-slate-800 border-2 border-slate-200/90 shadow-[0_4px_0_#CBD5E1] hover:border-qn-oasis/60 hover:shadow-[0_4px_0_#059669]";
    let badgeStyle = "bg-slate-100 text-slate-700 border border-slate-200";

    if (isPending) {
        if (isSelected) {
            containerStyle = "bg-sky-50 text-sky-950 border-2 border-sky-400 shadow-[0_4px_0_#0284C7]";
            badgeStyle = "bg-sky-500 text-white border border-sky-600";
        } else {
            containerStyle = "bg-slate-50 text-slate-400 border-2 border-slate-200 shadow-none opacity-60";
            badgeStyle = "bg-slate-200 text-slate-400 border-transparent";
        }
    } else if (hasAnswered) {
        if (isSelected) {
            if (isCorrect === true) {
                containerStyle = "bg-emerald-50 text-emerald-950 border-2 border-emerald-500 shadow-[0_4px_0_#047857]";
                badgeStyle = "bg-emerald-500 text-white border border-emerald-600";
            } else {
                containerStyle = "bg-rose-50 text-rose-950 border-2 border-rose-500 shadow-[0_4px_0_#BE123C]";
                badgeStyle = "bg-rose-500 text-white border border-rose-600";
            }
        } else if (isTargetAnswer) {
            containerStyle = "bg-emerald-50/70 text-emerald-950 border-2 border-emerald-500 shadow-[0_4px_0_#047857]";
            badgeStyle = "bg-emerald-500 text-white border border-emerald-600";
        } else {
            containerStyle = "bg-slate-50 text-slate-400 border-2 border-slate-200 shadow-none opacity-60";
            badgeStyle = "bg-slate-200 text-slate-400 border-transparent";
        }
    }

    const feedbackAnimation = isWrongSelection
        ? {
            x: [0, -5, 5, -4, 4, 0],
            transition: { duration: 0.32, ease: "easeInOut" }
        }
        : isCorrectSelection
            ? {
                scale: [1, 1.035, 1],
                transition: { duration: 0.36, ease: "easeOut" }
            }
            : { x: 0, scale: 1 };

    return (
        <motion.button
            type="button"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={prefersReducedMotion
                ? { opacity: isDisabled ? 0 : 1 }
                : { opacity: isDisabled ? 0 : 1, y: 0, ...feedbackAnimation }}
            whileHover={!prefersReducedMotion && !isUnavailable ? { y: -2 } : undefined}
            whileTap={!prefersReducedMotion && !isUnavailable ? { scale: 0.975, y: 2 } : undefined}
            transition={{ duration: 0.2, delay: hasAnswered ? 0 : index * 0.05 }}
            onClick={() => onSelect(option)}
            disabled={isUnavailable}
            aria-pressed={isSelected}
            aria-busy={isPending && isSelected}
            className={cn(
                "w-full p-4 rounded-2xl text-left flex items-center justify-between cursor-pointer font-sans select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/70 disabled:cursor-default",
                isDisabled && "invisible pointer-events-none",
                containerStyle
            )}
        >
            <div className="flex items-center gap-3.5 min-w-0">
                <span
                    className={cn(
                        "w-9 h-9 rounded-xl flex items-center justify-center font-heading text-sm font-black shrink-0 transition-colors shadow-xs",
                        badgeStyle
                    )}
                >
                    {letter}
                </span>

                <span className="font-bold text-sm sm:text-base leading-snug break-words">
                    {option}
                </span>
            </div>

            {hasAnswered && (
                <motion.div
                    className="shrink-0 ml-3"
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.65 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 22, duration: prefersReducedMotion ? 0 : undefined }}
                    aria-hidden="true"
                >
                    {isPending && isSelected && (
                        <span className="w-7 h-7 rounded-full bg-sky-500 text-white flex items-center justify-center shadow-xs">
                            <LoaderCircle size={16} className="animate-spin" />
                            <span className="sr-only">Vérification de la réponse en cours</span>
                        </span>
                    )}
                    {!isPending && isTargetAnswer && (
                        <span className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                            <Check size={16} strokeWidth={3} />
                        </span>
                    )}
                    {!isPending && isSelected && isCorrect === false && (
                        <span className="w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-xs">
                            <X size={16} strokeWidth={3} />
                        </span>
                    )}
                </motion.div>
            )}
        </motion.button>
    );
}
