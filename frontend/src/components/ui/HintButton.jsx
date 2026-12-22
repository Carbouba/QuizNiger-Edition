import { Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

export default function HintButton({
    hintsRemaining,
    showHint,
    isLocked,
    onTriggerHint
}) {
    if (showHint || isLocked) return null;

    const hasHintsLeft = hintsRemaining > 0;

    return (
        <div className="flex justify-center mb-5">
            <motion.button
                type="button"
                onClick={onTriggerHint}
                whileHover={hasHintsLeft ? { y: -2, scale: 1.02 } : undefined}
                whileTap={hasHintsLeft ? { scale: 0.97 } : undefined}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                disabled={!hasHintsLeft}
                className={cn(
                    "inline-flex items-center gap-2 py-2 px-4 rounded-full text-xs font-bold transition-all border",
                    hasHintsLeft
                        ? "bg-[#FFF8EC] text-amber-900 border-amber-300 shadow-[0_2px_0_#F59E0B] hover:shadow-[0_1px_0_#F59E0B] hover:translate-y-[1px] active:translate-y-[2px] active:shadow-none cursor-pointer"
                        : "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60"
                )}
            >
                <span className="w-5 h-5 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center shrink-0">
                    <Lightbulb size={12} className="fill-amber-950" />
                </span>
                <span className="font-heading tracking-wide">
                    {hasHintsLeft
                        ? `Demander un indice (${hintsRemaining} restant${hintsRemaining > 1 ? 's' : ''}) • -30 pt`
                        : "Plus d'indices disponibles"}
                </span>
            </motion.button>
        </div>
    );
}
