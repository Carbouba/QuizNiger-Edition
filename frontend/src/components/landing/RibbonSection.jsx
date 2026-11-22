import { Fragment } from 'react';

export default function RibbonSection() {
    const items = [
        "HISTOIRE",
        "GÉOGRAPHIE",
        "CULTURE",
        "LANGUES",
        "TRADITIONS",
        "NATURE",
        "GASTRONOMIE",
        "FAUNE & SYMBOLES"
    ];

    return (
        <div className="w-full bg-qn-sahelnight text-white py-4 overflow-hidden border-y border-slate-800 shadow-inner">
            <div className="flex items-center justify-around gap-6 text-xs sm:text-sm font-display font-semibold tracking-wider uppercase opacity-95">
                {items.concat(items).map((item, idx) => (
                    <Fragment key={idx}>
                        <span className="whitespace-nowrap hover:text-qn-sungold transition-colors">
                            {item}
                        </span>
                        <span className="text-qn-sungold font-bold">✦</span>
                    </Fragment>
                ))}
            </div>
        </div>
    );
}
