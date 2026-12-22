import { useEffect } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';

export default function AnimatedNumber({ value = 0, duration = 0.75, className, suffix = '' }) {
    const numericValue = Number(value) || 0;
    const motionValue = useMotionValue(0);
    const prefersReducedMotion = useReducedMotion();
    const roundedValue = useTransform(
        motionValue,
        (latest) => Math.round(latest).toLocaleString('fr-FR')
    );

    useEffect(() => {
        if (prefersReducedMotion) {
            motionValue.set(numericValue);
            return undefined;
        }
        const controls = animate(motionValue, numericValue, {
            duration,
            ease: [0.22, 1, 0.36, 1],
        });
        return () => controls.stop();
    }, [numericValue, duration, motionValue, prefersReducedMotion]);

    return <motion.span className={className}>{roundedValue}{suffix}</motion.span>;
}
