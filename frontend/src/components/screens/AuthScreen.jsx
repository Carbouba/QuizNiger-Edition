import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {saveGoAnonymousa} from '../../services/api.js';
import {useAuth} from "../../context/AuthContext.jsx";
import {motion} from "motion/react";

function getErrorMessage(error) {
    const data = error.response?.data;
    if (typeof data?.detail === 'string') return data.detail;
    if (data && typeof data === 'object') {
        const message = Object.values(data).flat().find((value) => typeof value === 'string');
        if (message) return message;
    }
    return error.message || 'Une erreur est survenue. Réessaie.';
}

export default function AuthScreen({mode}) {
    // AuthProvider function
    const {register, signIn} = useAuth()


    const isRegister = mode === 'register';
    const navigate = useNavigate();
    const [form, setForm] = useState({
        full_name: '',
        username: '',
        email: '',
        password: '',
    });
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const updateField = (event) => {
        setForm((current) => ({...current, [event.target.name]: event.target.value}));
    };

    const handleGoAnonylous =  () => {
        // if (onBouttonClick) onBouttonClick();
        saveGoAnonymousa(true)
        navigate('/quiz');
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);
        try {
            if (isRegister) {
                if (form.password.length < 6) {
                      setError('Le mot de passe doit comporter au moins 6 caractères pour sécuriser votre compte.');
                    setTimeout(() => {
                        setError(null)
                    }, 2000)
                      return;
                    }
                if (form.password !== confirmPassword) {
                    setError('Les deux mots de passe saisis ne correspondent pas.');
                    setTimeout(() => {
                        setError(null)
                    }, 2000)
                    return;
                }
                await register(form);
                navigate('/connexion')
                setMessage('Compte créé. un lien de vérification est envoyé par e-mail, vérifier votre boite email pour activer votre compte.');
            } else {
                await signIn(form.email, form.password);
                saveGoAnonymousa(false);
                navigate('/quiz', {replace: true});
            }
        } catch (requestError) {
            setError(getErrorMessage(requestError));
            setTimeout(() => {
                setError(null)
            }, 2000)
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.section
            initial={{opacity: 0, y: 10}}
            animate={{opacity: 1, y: 0}}
            transition={{delay: .95}}
            className="w-full max-w-xl mx-auto px-4 py-10">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-10">
                <p className="mb-2 text-xs font-black uppercase tracking-widest text-qn-terracotta">
                    QuizNiger Édition
                </p>
                <h1 className="mb-2 font-display text-3xl font-bold text-slate-900">
                    {isRegister ? 'Créer un compte' : 'Connexion'}
                </h1>
                <p className="mb-7 text-sm text-slate-500">
                    {isRegister
                        ? 'Crée un compte pour conserver ta progression et rejoindre la communauté.'
                        : 'Connecte-toi pour retrouver ta progression et accéder aux fonctions sociales.'}
                </p>

                {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800">{error}</p>}
                {message && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{message}</p>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {isRegister && (
                        <>
                            <label className="block text-sm font-bold text-slate-700">
                                Nom complet
                                <input
                                    name="full_name"
                                    value={form.full_name}
                                    onChange={updateField}
                                    required
                                    autoComplete="name"
                                    className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-qn-oasis"
                                />
                            </label>
                            <label className="block text-sm font-bold text-slate-700">
                                Nom de joueur
                                <input
                                    name="username"
                                    value={form.username}
                                    onChange={updateField}
                                    required
                                    autoComplete="username"
                                    className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-qn-oasis"
                                />
                            </label>
                        </>
                    )}
                    <label className="block text-sm font-bold text-slate-700">
                        Adresse e-mail
                        <input
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={updateField}
                            required
                            autoComplete="email"
                            className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-qn-oasis"
                        />
                    </label>

                    <label className="block text-sm font-bold text-slate-700">
                        Mot de passe (6 caractères minimum)
                        <input
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={updateField}
                            required
                            autoComplete={isRegister ? 'new-password' : 'current-password'}
                            minLength={isRegister ? 8 : undefined}
                            className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-qn-oasis"
                        />
                    </label>
                    {isRegister && <label className="block text-sm font-bold text-slate-700">
                        Confirmer le mot de pass
                        <input
                            name="password"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            autoComplete={isRegister ? 'new-password' : 'current-password'}
                            minLength={isRegister ? 8 : undefined}
                            className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-qn-oasis"
                        />
                    </label>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-3d-green w-full rounded-xl px-5 py-3 font-display text-sm font-bold uppercase tracking-wider disabled:opacity-60"
                    >
                        {loading ? 'Patiente…' : isRegister ? 'Créer mon compte' : 'Se connecter'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-600">
                    {isRegister ? 'Tu as déjà un compte ? ' : 'Pas encore de compte ? '}
                    <Link
                        to={isRegister ? '/connexion' : '/inscription'}
                        className="font-bold text-qn-terracotta underline"
                    >
                        {isRegister ? 'Se connecter' : 'Créer un compte'}
                    </Link>
                </p>
                <p className="mt-4 text-center text-xs text-slate-500 ">
                    <button onClick={handleGoAnonylous} className="underline hover:cursor-pointer py-2 px-3 hover:bg-slate-200/50 transition-all rounded-xl" >Continuer entant que profil anonyme</button>
                </p>
                <p className="text-center md:text-[11px] text-xs text-slate-500">En mode anonyme, aucun compte n’est créé et le score repart à 0 à chaque partie.</p>
            </div>
        </motion.section>
    );
}
