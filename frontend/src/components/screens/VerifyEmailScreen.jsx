import {useEffect, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {verifyEmail} from '../../services/auth.js';

export default function VerifyEmailScreen() {
    const [searchParams] = useSearchParams();
    const email = searchParams.get('email');
    const token = searchParams.get('token');
    const [state, setState] = useState(() => {
        if (email && token) return {loading: true, success: false, error: ''};
        const verified = searchParams.get('verified') === '1';
        return {
            loading: false,
            success: verified,
            error: verified ? '' : 'Le lien de vérification est incomplet.',
        };
    });

    useEffect(() => {
        if (!email || !token) return undefined;

        let active = true;
        verifyEmail(email, token)
            .then(() => {
                if (active) setState({loading: false, success: true, error: ''});
            })
            .catch((error) => {
                const data = error.response?.data;
                const tokenError = data?.token;
                const message = (Array.isArray(tokenError) ? tokenError[0] : tokenError)
                    || data?.detail
                    || error.message;
                if (active) setState({loading: false, success: false, error: message || 'Ce lien est invalide ou a expiré.'});
            });
        return () => {
            active = false;
        };
    }, [email, token]);

    return (
        <section className="w-full max-w-xl mx-auto px-4 py-10">
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg sm:p-10">
                <h1 className="font-display text-3xl font-bold text-slate-900">Vérification de l’adresse e-mail</h1>
                {state.loading ? (
                    <p className="mt-4 text-slate-600">Vérification en cours…</p>
                ) : state.success ? (
                    <>
                        <p role="status" className="mt-4 text-emerald-800">Ton adresse e-mail est vérifiée. Tu peux maintenant te connecter.</p>
                        <Link to="/connexion" className="btn-3d-green mt-6 inline-flex rounded-xl px-6 py-3 font-bold">Se connecter</Link>
                    </>
                ) : (
                    <>
                        <p role="alert" className="mt-4 text-rose-700">{state.error}</p>
                        <Link to="/inscription" className="mt-6 inline-block font-bold text-qn-terracotta underline">Créer un compte</Link>
                    </>
                )}
            </div>
        </section>
    );
}
