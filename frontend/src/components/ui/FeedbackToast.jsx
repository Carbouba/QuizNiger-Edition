import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';

export default function FeedbackToast({ feedback }) {
    return (
        <AnimatePresence>
            {feedback && (
                <motion.div
                    initial={{ opacity: 0, y: -16, x: '-50%' }}
                    animate={{ opacity: 1, y: 0, x: '-50%' }}
                    exit={{ opacity: 0, scale: 0.95, x: '-50%' }}
                    className={cn(
                        "fixed top-4 left-1/2 max-w-[calc(100vw-2rem)] px-5 py-3 rounded-2xl font-bold z-50 flex items-center gap-2 border text-sm tracking-wide shadow-lg",
                        feedback.type === 'SUCCESS' || feedback.type === 'INFO'
                            ? "bg-white text-emerald-800 border-emerald-300"
                            : "bg-white text-rose-800 border-rose-300"
                    )}
                >
                    {feedback.message}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
