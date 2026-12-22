import { useEffect, useState } from 'react';
import { animate, useMotionValue, useReducedMotion } from 'motion/react';

export default function AnimatedNumber({ value = 0, duration = 0.75, className, suffix = '' }) {
    const numericValue = Number(value) || 0;
    const prefersReducedMotion = useReducedMotion();
    const motionValue = useMotionValue(numericValue);
    const [displayValue, setDisplayValue] = useState(() =>
        Math.round(numericValue).toLocaleString('fr-FR')
    );

    useEffect(() => {
        if (prefersReducedMotion) {
            motionValue.set(numericValue);
            setDisplayValue(Math.round(numericValue).toLocaleString('fr-FR'));
            return undefined;
        }

        const controls = animate(motionValue, numericValue, {
            duration,
            ease: [0.22, 1, 0.36, 1],
            onUpdate: (latest) => {
                setDisplayValue(Math.round(latest).toLocaleString('fr-FR'));
            },
        });

        return () => controls.stop();
    }, [numericValue, duration, motionValue, prefersReducedMotion]);

    return <span className={className}>{displayValue}{suffix}</span>;
}
