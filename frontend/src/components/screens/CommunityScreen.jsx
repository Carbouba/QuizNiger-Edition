import {useCallback, useEffect, useState} from 'react';
import {Bell, Check, Star, Trophy, UserRound, Users, ChessQueen} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useQuizGame} from '../hooks/useQuizGame.jsx';
import {getAccessToken} from '../../services/auth.js';
import {
    createReview,
    createTeam,
    decideFriendRequest,
    decideTeamMembership,
    getTeam,
    listFriends,
    listLeaderboard,
    listNotifications,
    listReviews,
    listTeams,
    leaveTeam,
    markNotificationRead,
    requestFriend,
    requestTeamJoin, getOwnProfile, listGameHistory,
} from '../../services/social.js';

import {motion} from "motion/react";

const TABS = [
    {id: 'leaderboard', label: 'Classement', icon: Trophy},
    {id: 'teams', label: 'Équipes', icon: Users},
    {id: 'friends', label: 'Amis', icon: Users},
    {id: 'notifications', label: 'Notifications', icon: Bell},
    {id: 'reviews', label: 'Avis', icon: Star},
];

function getErrorMessage(error) {
    const data = error.response?.data;
    if (typeof data?.detail === 'string') return data.detail;
    if (data && typeof data === 'object') {
        const message = Object.values(data).flat().find((value) => typeof value === 'string');
        if (message) return message;
    }
    return error.message || 'Une erreur est survenue. Réessaie.';
}

function formatDate(value) {
    return new Intl.DateTimeFormat('fr-FR', {dateStyle: 'medium'}).format(new Date(value));
}

export default function CommunityScreen({initialTab = 'leaderboard'}) {
    const {user} = useQuizGame();
    const isAuthenticated = Boolean(getAccessToken());
    const canInteract = isAuthenticated && Boolean(user?.email_verified);
    const [activeTab, setActiveTab] = useState(initialTab);
    const [refreshKey, setRefreshKey] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [leaderboard, setLeaderboard] = useState([]);
    const [teams, setTeams] = useState([]);
    const [friends, setFriends] = useState([]);
    const [friendRequests, setFriendRequests] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [teamForm, setTeamForm] = useState({team_name: '', slogan: '', capacity: '10'});
    const [friendUsername, setFriendUsername] = useState('');
    const [reviewForm, setReviewForm] = useState({content: '', rating: '5'});


    const reload = useCallback(() => {
        setLoading(true);
        setRefreshKey((value) => value + 1);
    }, []);

    useEffect(() => {
        let active = true;
        const loadTab = async () => {
            try {
                if (activeTab === 'leaderboard') {
                    const data = await listLeaderboard();
                    if (active) {
                        setLeaderboard(data)
                        console.log('leaderboard',data)
                    }
                } else if (activeTab === 'teams') {
                    const data = await listTeams();
                    console.log('teams', data);
                    if (active) setTeams(data);
                } else if (activeTab === 'friends' && canInteract) {
                    const data = await listFriends();
                    console.log('freands', data);
                    if (active) {
                        setFriends(data.friends);
                        setFriendRequests(data.requests);
                    }
                } else if (activeTab === 'notifications' && canInteract) {
                    const data = await listNotifications();
                    if (active) setNotifications(data);
                } else if (activeTab === 'reviews') {
                    const data = await listReviews();
                    if (active) setReviews(data);
                }
            } catch (requestError) {
                if (active) setError(getErrorMessage(requestError));
            } finally {
                if (active) setLoading(false);
            }
        };
        loadTab();
        return () => {
            active = false;
        };
    }, [activeTab, canInteract, refreshKey]);

    const selectedTeamId = selectedTeam?.id;
    useEffect(() => {
        if (!selectedTeamId) return undefined;
        let active = true;
        getTeam(selectedTeamId)
            .then((team) => {
                if (active) {
                    setSelectedTeam((current) => current?.id === selectedTeamId ? team : current);
                }
            })
            .catch((requestError) => {
                if (active) setError(getErrorMessage(requestError));
            });
        return () => {
            active = false;
        };
    }, [selectedTeamId]);

    const runAction = async (action, successMessage) => {
        setError('');
        setNotice('');
        try {
            await action();
            setNotice(successMessage);
            reload();
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        }
    };

    const handleCreateTeam = (event) => {
        event.preventDefault();
        runAction(
            async () => {
                await createTeam({...teamForm, capacity: Number(teamForm.capacity)});
                setTeamForm({team_name: '', slogan: '', capacity: '10'});
            },
            'Ton équipe a été créée.',
        );
    };

    const handleFriendRequest = (event) => {
        event.preventDefault();
        runAction(async () => {
            await requestFriend(friendUsername.trim());
            setFriendUsername('');
        }, 'Demande d’amitié envoyée.');
    };

    const handleCreateReview = (event) => {
        event.preventDefault();
        runAction(
            async () => {
                await createReview({...reviewForm, rating: Number(reviewForm.rating)});
                setReviewForm({content: '', rating: '5'});
            },
            'Merci pour ton avis !',
        );
    };

    return (
        <section className="w-full max-w-6xl mx-auto px-4 py-8 sm:py-12">
            <header className="mb-7">
                <p className="text-xs font-black uppercase tracking-widest text-qn-terracotta">La communauté</p>
                <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">Jouons ensemble</h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-600">
                    Découvre les champions, rejoins une équipe, retrouve tes amis et partage ton avis.
                </p>
            </header>

            {!isAuthenticated && (
                <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                    Les classements, équipes et avis sont publics. Pour envoyer des demandes ou participer,{' '}
                    <Link to="/connexion" className="font-bold underline">connecte-toi</Link>.
                </div>
            )}
            {isAuthenticated && !canInteract && (
                <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                    Vérifie l’adresse e-mail associée à ton compte depuis le lien reçu par e-mail pour activer les fonctions sociales.
                </div>
            )}
            {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800">{error}</p>}
            {notice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{notice}</p>}

            <div className=" mb-6 flex gap-2 overflow-x-auto pb-2">
                {TABS.map(({id, label, icon: Icon}) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => {
                            if (id === activeTab) {
                                reload();
                            } else {
                                setError('');
                                setLoading(true);
                                setActiveTab(id);
                            }
                        }}
                        className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                            activeTab === id ? 'bg-qn-oasis text-white' : 'bg-white text-slate-600 shadow-sm hover:bg-slate-100'
                        }`}
                    >
                        <Icon size={16}/>{label}
                        {/*{id === 'notifications' && <span className="absolute right-50 flex items-center justify-center w-5 h-5 rounded-full bg-red-600">*/}
                        {/*    {notifications.length > 0*/}
                        {/*        ? notifications.length*/}
                        {/*        : 0}*/}
                        {/*</span>}*/}
                    </button>
                ))}
            </div>

            {loading && <p className="mb-4 text-sm text-slate-500">Chargement…</p>}

            {activeTab === 'leaderboard' && (
                <motion.div
                initial={{opacity: 0, y: 10}}
                animate={{opacity: 1, y: 0}}
                    className="overflow-hidden   space-y-2">
                    {leaderboard.map((player, index) => (
                        <motion.div
                            initial={{opacity: 0, y: 10}}
                            animate={{opacity: 1, y: 0}}
                            key={player.id} className="flex flex-wrap sm:flex-nowrap items-center justify-between  gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs  hover:bg-slate-100/20">
                            {index + 1 === 1 ? <>
                                <span className="p-3 rounded-xl bg-qn-terracotta text-white flex items-center justify-center">
                                <Trophy size={22} />
                            </span>
                            </> :  <span className={`font-display  font-black p-3 rounded-xl  ${index + 1 === 2 && "bg-qn-sungold text-white"} ${index + 1 === 3 && "bg-qn-sun-highlight text-white"}  text-slate-500`}>#{index + 1}</span>}

                            <div className="min-w-0 flex flex-1 gap-2 items-center ml-2">
                                 <div className="relative mb-4">
                                     <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-amber-100 bg-amber-50">
                                    {player?.profile_picture
                                        ? <img src={player?.profile_picture} alt="" className="h-full w-full object-cover"/>
                                        : <span className="font-display text-2xl font-bold text-qn-terracotta">{(player?.full_name || player?.user_name || 'QN').slice(0, 2).toUpperCase()}</span>}
                                </div>
                                     {index + 1 === 1 &&
                                         <>
                                             <span
                                        className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-qn-terracotta text-white text-[7px] font-black uppercase tracking-wider shadow-xs whitespace-nowrap">
                                            Sarki
                                        </span>
                                             <span
                                                 className="p-1 w-5.5 h-5.5 absolute -top-2 -right-1.5 shadow-md rounded-full bg-qn-terracotta text-white flex items-center justify-center">
                                                 <ChessQueen className="w-5 h-5"/>
                                             </span>
                                         </>
                                     }
                                     {index + 1 === 2 && <span
                                        className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-qn-sungold text-white text-[7px] font-black uppercase tracking-wider shadow-xs whitespace-nowrap">
                                            Grand maître
                                        </span>}
                                     { index + 1 === 3 && <span
                                        className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-qn-sun-highlight text-white text-[7px] font-black uppercase tracking-wider shadow-xs whitespace-nowrap">
                                            Savant du sahel
                                        </span>}
                                 </div>
                               <div>
                                    <p className="max-w-[140px] sm:max-w-xs truncate font-bold text-slate-900">{player.full_name}</p>
                                <p className="text-xs text-slate-500">@{player.username} · <span className="font-bold text-black">Niv.</span>{player.level} <span className="font-bold text-black">· Score : </span> {player.best_score} Pts</p>
                                   <span className="font-display font-bold text-slate-800  md:hidden ml-1 text-sm">{player?.total_exp}  <span className="font-normal text-slate-500">XP</span></span>
                               </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="font-display font-bold text-slate-800 hidden md:flex justify-center md:gap-1">{player?.total_exp } <span className="font-normal text-slate-500"> XP</span></span>
                                <Link to={`/u/${player.username}`} className="btn btn-3d-green rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hidden md:flex">Voir profil </Link>
                                <Link to={`/u/${player.username}`} className="btn btn-3d-green rounded-lg border border-slate-200 px-2 py-2 text-[8px] font-bold flex md:hidden"><UserRound/></Link>
                            </div>

                        </motion.div>
                    ))}
                    {!loading && leaderboard.length === 0 && <p className="p-6 text-sm text-slate-500">Aucun joueur classé pour le moment.</p>}
                    {loading && <p className="p-6 text-sm text-slate-500">Chargement des joueurs...</p>}
                </motion.div>
            )}

            {activeTab === 'teams' && (
                <motion.div
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="space-y-3">
                        {teams.map((team) => (
                            <article key={team.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                <button type="button" onClick={() => setSelectedTeam({id: team.id})} className="text-left">
                                    <h2 className="font-display text-xl font-bold text-slate-900">{team.team_name}</h2>
                                    <p className="mt-1 text-sm text-slate-600">{team.slogan || 'Aucune devise'}</p>
                                    <p className="mt-3 text-xs font-semibold text-slate-500">
                                        {team.member_count}/{team.capacity} membres · {team.team_score} pts
                                    </p>
                                </button>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    <Link to={`/teams/${team.slug || team.id}`} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold">Voir équipe</Link>
                                    <button
                                        type="button"
                                        onClick={() => runAction(() => requestTeamJoin(team.id), 'Ta demande d’adhésion a été envoyée.')}
                                        disabled={!canInteract}
                                        className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 disabled:opacity-40"
                                    >
                                        Demander à rejoindre
                                    </button>
                                    {selectedTeam?.id === team.id && (
                                        <button type="button" onClick={() => setSelectedTeam(null)} className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold">
                                            Fermer les détails
                                        </button>
                                    )}
                                </div>
                                {selectedTeam?.id === team.id && selectedTeam.members && (
                                    <div className="mt-4 border-t border-slate-100 pt-3">
                                        <p className="mb-2 text-xs font-black uppercase tracking-wide text-slate-500">Membres</p>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedTeam.members.map((member) => (
                                                <span key={member.id} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs">
                                                    @{member.username} · niv. {member.level}
                                                </span>
                                            ))}
                                        </div>
                                        {selectedTeam.members.some((member) => member.username === user?.user_name) && (
                                            <button
                                                type="button"
                                                onClick={() => runAction(async () => {
                                                    await leaveTeam();
                                                    setSelectedTeam(null);
                                                }, 'Tu as quitté cette équipe.')}
                                                className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800"
                                            >
                                                Quitter l’équipe
                                            </button>
                                        )}
                                    </div>
                                )}
                            </article>
                        ))}
                        {!loading && teams.length === 0 && <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">Aucune équipe n’a encore été créée.</p>}
                    </div>

                    <form onSubmit={handleCreateTeam} className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 className="font-display text-lg font-bold">Créer une équipe</h2>
                        <input
                            aria-label="Nom de l’équipe"
                            placeholder="Nom de l’équipe"
                            value={teamForm.team_name}
                            onChange={(event) => setTeamForm({...teamForm, team_name: event.target.value})}
                            required
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                        />
                        <input
                            aria-label="Devise de l’équipe"
                            placeholder="Devise (facultatif)"
                            value={teamForm.slogan}
                            onChange={(event) => setTeamForm({...teamForm, slogan: event.target.value})}
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                        />
                        <label className="block text-xs font-bold text-slate-600">
                            Capacité
                            <input
                                type="number"
                                min="1"
                                max="50"
                                value={teamForm.capacity}
                                onChange={(event) => setTeamForm({...teamForm, capacity: event.target.value})}
                                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                            />
                        </label>
                        <button disabled={!canInteract} className="btn-3d-green w-full rounded-lg px-4 py-2.5 text-sm font-bold disabled:opacity-40">
                            Créer l’équipe
                        </button>
                    </form>
                </motion.div>
            )}

            {activeTab === 'friends' && (
                <motion.div
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    className="grid gap-5 lg:grid-cols-2">
                    <div className="space-y-5">
                        <form onSubmit={handleFriendRequest} className="flex gap-2 rounded-2xl border border-slate-200 bg-white p-4">
                            <input
                                aria-label="Nom de joueur"
                                placeholder="Nom de joueur"
                                value={friendUsername}
                                onChange={(event) => setFriendUsername(event.target.value)}
                                required
                                className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                            />
                            <button disabled={!canInteract} className="rounded-lg bg-qn-oasis px-4 py-2 text-sm font-bold text-white disabled:opacity-40">Ajouter</button>
                        </form>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5">
                            <h2 className="mb-3 font-display text-lg font-bold">Mes amis</h2>
                            {friends.map((item) => (
                                <p key={item.id} className="border-t border-slate-100 py-3 text-sm">
                                    <strong>{item.friend.full_name}</strong> <span className="text-slate-500">@{item.friend.username}</span>
                                </p>
                            ))}
                            {!loading && friends.length === 0 && <p className="text-sm text-slate-500">Tu n’as pas encore d’amis.</p>}
                        </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <h2 className="mb-3 font-display text-lg font-bold">Demandes en attente</h2>
                        {friendRequests.map((item) => {
                            const incoming = item.requested_by !== user?.user_name;
                            return (
                                <div key={item.id} className="border-t border-slate-100 py-3">
                                    <p className="text-sm font-bold">@{item.friend.username}</p>
                                    <p className="text-xs text-slate-500">{incoming ? 'Demande reçue' : 'Demande envoyée'}</p>
                                    {incoming && (
                                        <div className="mt-2 flex gap-2">
                                            <button type="button" onClick={() => runAction(() => decideFriendRequest(item.id, 'accept'), 'Demande acceptée.')} className="rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800">Accepter</button>
                                            <button type="button" onClick={() => runAction(() => decideFriendRequest(item.id, 'reject'), 'Demande refusée.')} className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-800">Refuser</button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        {!loading && friendRequests.length === 0 && <p className="text-sm text-slate-500">Aucune demande en attente.</p>}
                    </div>
                </motion.div>
            )}

            {activeTab === 'notifications' && (
                <motion.div
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    className="space-y-3">
                    {notifications.map((notification) => (
                        <article key={notification.id} className={`rounded-2xl border p-4 ${notification.is_read ? 'border-slate-200 bg-white' : 'border-amber-200 bg-amber-50'}`}>
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-slate-800">{notification.content}</p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {notification.sender_username ? `Par @${notification.sender_username} · ` : ''}{formatDate(notification.created_at)}
                                    </p>
                                </div>
                                {!notification.is_read && (
                                    <button type="button" title="Marquer comme lue" onClick={() => runAction(() => markNotificationRead(notification.id), 'Notification marquée comme lue.')} className="rounded-lg p-2 text-slate-500 hover:bg-white">
                                        <Check size={17}/>
                                    </button>
                                )}
                            </div>
                            {notification.notification_type === 'team_join_request' && (
                                <div className="mt-3 flex gap-2">
                                    <button type="button" disabled={!canInteract} onClick={() => runAction(() => decideTeamMembership(notification.object_id, 'approve'), 'Demande d’équipe acceptée.')} className="rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 disabled:opacity-40">
                                        Accepter la demande
                                    </button>
                                    <button type="button" disabled={!canInteract} onClick={() => runAction(() => decideTeamMembership(notification.object_id, 'reject'), 'Demande d’équipe refusée.')} className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-800 disabled:opacity-40">
                                        Refuser
                                    </button>
                                </div>
                            )}
                        </article>
                    ))}
                    {!loading && notifications.length === 0 && <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">Tu n’as aucune notification.</p>}
                </motion.div>
            )}

            {activeTab === 'reviews' && (
                <motion.div
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="space-y-3">
                        {reviews.map((review) => (
                            <article key={review.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                                <div className="flex items-center justify-between gap-3">
                                    <p className="font-bold text-slate-900">@{review.username}</p>
                                    <span className="text-sm font-bold text-amber-600">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                                </div>
                                <p className="mt-3 text-sm leading-relaxed text-slate-700">{review.content}</p>
                                <p className="mt-3 text-xs text-slate-400">{formatDate(review.created_at)}</p>
                            </article>
                        ))}
                        {!loading && reviews.length === 0 && <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">Aucun avis publié pour le moment.</p>}
                    </div>
                    <form onSubmit={handleCreateReview} className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
                        <h2 className="font-display text-lg font-bold">Partager un avis</h2>
                        <select
                            aria-label="Note"
                            value={reviewForm.rating}
                            onChange={(event) => setReviewForm({...reviewForm, rating: event.target.value})}
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                        >
                            {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}
                        </select>
                        <textarea
                            aria-label="Ton avis"
                            value={reviewForm.content}
                            onChange={(event) => setReviewForm({...reviewForm, content: event.target.value})}
                            required
                            maxLength={1000}
                            rows={5}
                            placeholder="Qu’aimerais-tu partager ?"
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                        />
                        <button disabled={!canInteract} className="btn-3d-green w-full rounded-lg px-4 py-2.5 text-sm font-bold disabled:opacity-40">Publier mon avis</button>
                    </form>
                </motion.div>
            )}
        </section>
    );
}
