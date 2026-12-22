import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Flame, Sparkles } from 'lucide-react';

export default function StreakCelebration({ bonus = 0 }) {
    const reducedMotion = useReducedMotion();

    return (
        <AnimatePresence>
            {bonus > 0 && (
                <motion.div
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: -12, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: reducedMotion ? 0 : 0.28, type: 'spring', stiffness: 360, damping: 24 }}
                    className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-black text-orange-800 shadow-sm"
                >
                    <Flame size={17} className="fill-orange-500 text-orange-600" />
                    Série récompensée !
                    <span className="rounded-full bg-orange-600 px-2 py-0.5 text-xs text-white">+{bonus} pts</span>
                    <Sparkles size={15} />
                </motion.div>
            )}
        </AnimatePresence>
    );
}
