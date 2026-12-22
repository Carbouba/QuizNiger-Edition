import { useState } from 'react';
import { Info } from 'lucide-react';

export default function InfoTip({ text }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <span className="relative inline-flex align-middle">
            <button
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                aria-label="Afficher l'explication"
                aria-expanded={isOpen}
                className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-qn-terracotta"
            >
                <Info size={13}/>
            </button>
            {isOpen && (
                <span role="tooltip" className="absolute bottom-full left-1/2 z-50 mb-2 w-52 -translate-x-1/2 rounded-xl bg-slate-900 px-3 py-2 text-left text-xs font-medium normal-case leading-5 tracking-normal text-white shadow-xl">
                    {text}
                </span>
            )}
        </span>
    );
}
