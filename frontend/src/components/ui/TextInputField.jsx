import React from 'react';
import { motion } from 'motion/react';
import { Send } from 'lucide-react';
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
            onSubmit(value);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row gap-3 w-full"
        >
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLocked}
                placeholder="Tapez votre réponse ici..."
                className={cn(
                    "flex-1 bg-white border-2 rounded-2xl px-5 py-4 font-semibold text-base md:text-lg text-slate-900 outline-none transition-all placeholder:text-slate-400 custom-button-shadow",
                    isLocked
                        ? isCorrect
                            ? "border-emerald-500 bg-emerald-50/50 text-emerald-950"
                            : "border-rose-500 bg-rose-50/50 text-rose-950"
                        : "border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                )}
                autoFocus={true}
            />
            <button
                onClick={() => onSubmit(value)}
                disabled={isLocked || !value.trim()}
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-2xl font-bold uppercase tracking-wider text-sm transition-all cursor-pointer disabled:opacity-40 disabled:scale-100 flex items-center justify-center gap-2 shadow-sm"
            >
                <Send size={16} />
                <span>Valider</span>
            </button>
        </motion.div>
    );
}
