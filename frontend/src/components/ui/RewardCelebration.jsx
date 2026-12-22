import { motion, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';

const PIECES = [
    { x: -54, y: -28, rotate: -35, delay: 0 },
    { x: -34, y: -58, rotate: 24, delay: 0.05 },
    { x: 0, y: -68, rotate: -12, delay: 0.1 },
    { x: 36, y: -54, rotate: 35, delay: 0.15 },
    { x: 58, y: -20, rotate: -24, delay: 0.2 },
    { x: 48, y: 18, rotate: 18, delay: 0.25 },
    { x: -48, y: 20, rotate: -18, delay: 0.3 },
];

export default function RewardCelebration({ active = false }) {
    const reducedMotion = useReducedMotion();
    if (!active) return null;

    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
            {PIECES.map((piece, index) => (
                <motion.span
                    key={index}
                    className="absolute left-1/2 top-1/2 text-amber-500"
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                    animate={{
                        opacity: [0, 1, 0],
                        x: piece.x,
                        y: piece.y,
                        scale: [0.4, 1, 0.65],
                        rotate: piece.rotate,
                    }}
                    transition={{ duration: reducedMotion ? 0 : 0.9, delay: reducedMotion ? 0 : piece.delay, ease: 'easeOut' }}
                >
                    <Sparkles size={index % 2 ? 15 : 20} fill="currentColor" />
                </motion.span>
            ))}
        </div>
    );
}
