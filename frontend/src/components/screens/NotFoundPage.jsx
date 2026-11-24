import { Compass, Home, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
    return (
        <section className="relative flex flex-1 items-center justify-center overflow-hidden bg-qn-cream px-4 py-16 sm:px-6">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.12]"
                style={{ backgroundImage: "url('/brand-assets/patterns/dunes.svg')", backgroundSize: '420px' }}
            />
            <div className="relative w-full max-w-2xl overflow-hidden rounded-[28px] border-2 border-amber-200 bg-white p-7 text-center shadow-[0_8px_0_#F59E0B,0_20px_40px_rgba(15,23,42,0.08)] sm:p-12">
                <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-100/70" aria-hidden="true" />
                <div className="absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-emerald-50" aria-hidden="true" />

                <div className="relative">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-white bg-qn-sungold text-white shadow-[0_5px_0_#C2410C]">
                        <Sun size={34} strokeWidth={2.5} />
                    </div>

                    <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-qn-terracotta">
                        Ba a sami shafin da ake nema ba
                    </p>
                    <h1 className="font-display text-7xl font-black leading-none tracking-tight text-qn-sahelnight sm:text-8xl">
                        404
                    </h1>
                    <h2 className="mt-4 font-display text-2xl font-bold text-qn-sahelnight sm:text-3xl">
                        Oups, cette page s’est égarée dans le Sahel !
                    </h2>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
                        La page que tu cherches n’existe pas ou a été déplacée. Retrouvons ensemble le bon chemin.
                    </p>

                    <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                        <Link
                            to="/"
                            className="btn-3d-green inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-6 text-sm font-black uppercase"
                        >
                            <Home size={17} />
                            Retour à l’accueil
                        </Link>
                        <Link
                            to="/quiz"
                            className="btn-3d-white inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-6 text-sm font-black uppercase"
                        >
                            <Compass size={17} className="text-qn-terracotta" />
                            Explorer le quiz
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
