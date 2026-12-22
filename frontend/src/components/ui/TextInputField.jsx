import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function TextInputField({
    value,
    onChange,
    onSubmit,
    isLocked,
    isCorrect
}) {
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && value.trim() && !isLocked) {
            e.preventDefault();
            onSubmit(value);
        }
    };

    const canSubmit = !isLocked && value.trim().length > 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full flex flex-col gap-2"
        >
            <label className="text-[11px] font-heading font-black text-slate-500 uppercase tracking-widest px-1">
                Votre réponse
            </label>

            <div
                className={cn(
                    "flex items-center bg-white rounded-2xl p-1.5 transition-all border-2 shadow-[0_4px_0_#CBD5E1]",
                    isLocked
                        ? isCorrect
                            ? "border-emerald-500 bg-emerald-50/50 shadow-[0_4px_0_#047857]"
                            : "border-rose-500 bg-rose-50/50 shadow-[0_4px_0_#BE123C]"
                        : "border-slate-300 focus-within:border-qn-oasis focus-within:shadow-[0_4px_0_#059669]"
                )}
            >
                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isLocked}
                    placeholder="Tapez le nom ici..."
                    className="flex-1 bg-transparent px-4 py-3 font-bold text-base sm:text-lg text-slate-900 outline-none placeholder:text-slate-400 placeholder:font-normal"
                    autoFocus={true}
                />

                <motion.button
                    type="button"
                    onClick={() => onSubmit(value)}
                    whileHover={canSubmit ? { scale: 1.04 } : undefined}
                    whileTap={canSubmit ? { scale: 0.94 } : undefined}
                    disabled={!canSubmit}
                    aria-label="Valider la réponse"
                    className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center transition-all shrink-0 cursor-pointer",
                        canSubmit
                            ? "bg-qn-oasis text-white shadow-[0_3px_0_#047857] hover:shadow-[0_1px_0_#047857] hover:translate-y-[2px] active:translate-y-[3px] active:shadow-none"
                            : "bg-slate-200 text-slate-400 cursor-not-allowed"
                    )}
                >
                    <ArrowRight size={20} strokeWidth={3} />
                </motion.button>
            </div>
        </motion.div>
    );
}
