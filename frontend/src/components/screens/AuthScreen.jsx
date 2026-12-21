import {useEffect, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {saveGoAnonymousa} from '../../services/api.js';
import {useAuth} from "../../context/AuthContext.jsx";
import {motion} from "motion/react";
import {UserIcon, Mail, MapPin, Lock} from "lucide-react";
import axios from 'axios';
import CustomSelect from "../ui/CustomSelect.jsx";

function getErrorMessage(error) {
    const data = error.response?.data;
    if (typeof data?.detail === 'string') return data.detail;
    if (data && typeof data === 'object') {
        const message = Object.values(data).flat().find((value) => typeof value === 'string');
        if (message) return message;
    }
    return error.message || 'Une erreur est survenue. Réessaie.';
}

const DEFAULT_COUNTRIES = [
    {value: 'Niger', label: 'Niger'},
    {value: 'Mali', label: 'Mali'},
    {value: 'Nigeria', label: 'Nigeria'},
    {value: 'Burkina Faso', label: 'Burkina Faso'},
    {value: 'Benin', label: 'Bénin'},
    {value: 'Tchad', label: 'Tchad'},
    {value: 'Côte d’Ivoire', label: 'Côte d’Ivoire'},
    {value: 'Sénégal', label: 'Sénégal'},
    {value: 'Togo', label: 'Togo'},
    {value: 'Ghana', label: 'Ghana'},
];


export default function AuthScreen({mode}) {

    // AuthProvider function
    const {register, signIn} = useAuth()

    const isRegister = mode === 'register';
    const navigate = useNavigate();
    const [selectedCountry, setSelectedCountry] = useState({value: 'Niger', label: 'Niger'});
    const [form, setForm] = useState({
        full_name: '',
        username: '',
        email: '',
        password: '',
        country: 'Niger'
    });
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [countries, setCountries] = useState(DEFAULT_COUNTRIES);


    const updateField = (event) => {
        setForm((current) => ({...current, [event.target.name]: event.target.value}));
    };

    const handleCountriesChange = (choice) => {
        setSelectedCountry(choice);
        setForm((current) => ({...current, country: choice?.value || ''}));
    }

    const handleGoAnonylous =  () => {
        // if (onBouttonClick) onBouttonClick();
        saveGoAnonymousa(true)
        navigate('/quiz');
    }

    // Get the list of all countries
    useEffect(() => {
        const fetchCountries = async () => {
            try {
                const response = await fetch('https://restcountries.com/v3.1/all?fields=name');
                if (!response.ok) throw new Error('Impossible de charger les pays');
                const data = await response.json();
                const options = data
                    .map((country) => country.name?.common)
                    .filter(Boolean)
                    .sort((a, b) => a.localeCompare(b, 'fr'))
                    .map((name) => ({value: name, label: name}));
                if (options.length) setCountries(options);
            } catch (error) {
                console.warn('Liste des pays indisponible, utilisation de la liste locale.', error);
            }
        }
        fetchCountries()
    }, []);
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
                console.log(form)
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
                            {/* Nom complet */}
                            <div className="space-y-1.5 sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-700">
                                    Nom complet <span className="text-rose-500">*</span>
                                </label>
                                <div className="relative">
                                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3"/>
                                    <input
                                        name="full_name"
                                        type="text"
                                        required
                                        value={form.full_name}
                                        onChange={updateField}
                                        placeholder="ex: Aïchatou Oumarou"
                                        className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-white shadow-2xs"
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            {/* Nom d'utilisateur */}
                            <div className=" space-x-1 grid md:grid-cols-2 gap-2 w-full">
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-bold text-slate-700">
                                        Nom de joueur <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <span
                                            className="absolute left-3.5 top-2.5 text-slate-400 font-mono text-sm">@</span>
                                        <input
                                            name="username"
                                            type="text"
                                            required
                                            value={form.username}
                                            onChange={updateField}
                                            placeholder="aichatou"
                                            className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 font-mono bg-white shadow-2xs"
                                            disabled={loading}
                                        />
                                    </div>
                                </div>
                                {/* Quartier Niamey */}
                                <div className="space-y-1.5 pt-4 md:pt-0">
                                    <label className="block text-xs font-bold text-slate-700">
                                        Pays de résidence <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-slate-400 "/>
                                        <CustomSelect
                                            id={'disct_sel'}
                                            options={countries}
                                            value={selectedCountry}
                                            placeholder={'Choisissez votre pays'}
                                            onChange={handleCountriesChange}
                                        />
                                        {/*<MapPin className="w-4 h-4 text-slate-400 absolute right-35 top-3"/>*/}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                    {/* Email */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Adresse Email <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                          name="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={updateField}
                        placeholder="aichatou@example.ne"
                        className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-white shadow-2xs"
                        disabled={loading}
                      />
                    </div>
                  </div>
                  {/* Mot de passe */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Mot de passe {isRegister && '(6 caractères minimum)'} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                          name="password"
                        type={"password"}
                        required
                        value={form.password}
                        onChange={updateField}
                        placeholder={isRegister ? "Au moins 6 caractères" : "Entrez votre mot de passe"}
                        className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-white shadow-2xs"
                        disabled={loading}
                            autoComplete={isRegister ? 'new-password' : 'current-password'}
                            minLength={isRegister ? 6 : undefined}
                      />
                    </div>
                      {!isRegister && (
                           <label className="flex justify-end cursor-pointer text-xs font-bold text-slate-700 underline">
                      J'ai oublié mon mot de passe
                    </label>
                      )}
                  </div>
                    {/* Confirmer le mot de passe */}
                    {isRegister &&
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Confirmer le mot de passe <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        name="confirm_password"
                            type="password"
                        required
                        value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Répétez le mot de passe"
                        className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-white shadow-2xs"
                        disabled={loading}
                      />
                    </div>
                  </div>
                    }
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
                        {isRegister ? 'Se connecter' : 'S\'inscrire gratuitement'}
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
