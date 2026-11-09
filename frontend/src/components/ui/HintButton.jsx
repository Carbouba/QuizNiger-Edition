import React from 'react';
import { Lightbulb } from 'lucide-react';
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
        <div className="text-left mb-6">
            <button
                onClick={onTriggerHint}
                disabled={!hasHintsLeft}
                className={cn(
                    "inline-flex items-center gap-2 text-xs font-bold py-2 px-3.5 rounded-xl border transition-all cursor-pointer",
                    hasHintsLeft
                        ? "bg-white text-slate-700 border-slate-200 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/40 shadow-xs"
                        : "text-slate-400 border-slate-100 bg-slate-50 cursor-not-allowed opacity-60"
                )}
            >
                <Lightbulb size={15} className={hasHintsLeft ? "text-amber-500 fill-amber-500/20" : "text-slate-400"} />
                <span>
          {hasHintsLeft
              ? `Demander un indice (${hintsRemaining} restant${hintsRemaining > 1 ? 's' : ''}) • -0.5 pt`
              : "Plus d'indices disponibles"}
        </span>
            </button>
        </div>
    );
}
