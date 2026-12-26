import {useCallback, useEffect, useState} from 'react';
import {Bell, Check, Star, Trophy, UserRound, Users, ChessQueen, Globe2Icon, LucideMapPin} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useQuizGame} from '../hooks/useQuizGame.jsx';
import {getAccessToken} from '../../services/auth.js';
import {
    createReview,
    createTeam,
    cancelFriendRequest,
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
import UserProfileAvatar from "../ui/UserProfileAvatar.jsx";

const TABS = [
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

export default function CommunityScreen({initialTab = 'teams'}) {
    const { user, isMuted, toggleSound, playButtonClick, playIntro } = useQuizGame();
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
    const [teamForm, setTeamForm] = useState({team_name: '', slogan: '', capacity: '10', team_picture: null});
    const [friendUsername, setFriendUsername] = useState('');
    const [reviewForm, setReviewForm] = useState({content: '', rating: '5'});
    const [friendsTab, setFriendsTab] = useState('my-friends');
    const currentUsername = user?.username || user?.user_name || '';
    const existingFriendUsernames = new Set([
        ...friends.map((item) => item.friend?.username),
        ...friendRequests.map((item) => item.friend?.username),
    ].filter(Boolean));
    const friendSuggestions = leaderboard.filter((player) => (
        player.username
        && player.username !== currentUsername
        && !existingFriendUsernames.has(player.username)
    ));

    const reload = useCallback(() => {
        setLoading(true);
        setRefreshKey((value) => value + 1);
    }, []);

    useEffect(() => {
        setTimeout(() => {
            setError('')
            setNotice('')
        }, 3000)
    }, [notice, error]);

    useEffect(() => {
        let active = true;
        const loadTab = async () => {
            setLoading(true);
            try {
                if (activeTab === 'teams') {
                    const data = await listTeams();
                    if (active) setTeams(data);
                } else if (activeTab === 'friends' && canInteract) {
                    const [friendData, players] = await Promise.all([
                        listFriends(),
                        listLeaderboard('world'),
                    ]);
                    if (active) {
                        setFriends(friendData.friends);
                        setFriendRequests(friendData.requests);
                        setLeaderboard(players);
                    }
                } else if (activeTab === 'friends') {
                    if (active) {
                        setFriends([]);
                        setFriendRequests([]);
                        setLeaderboard([]);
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

    useEffect(() => {
        if (!canInteract) {
            setNotifications([]);
            return undefined;
        }
        let active = true;
        listNotifications()
            .then((data) => { if (active) setNotifications(data); })
            .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); });
        return () => { active = false; };
    }, [canInteract, refreshKey]);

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
                setTeamForm({team_name: '', slogan: '', capacity: '10', team_picture: null});
            },
            'Ton équipe a été créée.',
        );
    };

    const handleFriendRequest = (username) => {
        runAction(async () => {
            await requestFriend(username.trim());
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

    const handleButtonClick = () => {
        playButtonClick();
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
                    Vérifie l’adresse e-mail associée à ton compte depuis le lien reçu par e-mail pour activer les
                    fonctions sociales.
                </div>
            )}
            {error && <motion.p
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                exit={{opacity: 0}}
                role="alert"
                className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800">{error}</motion.p>}
            {notice && <motion.p
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                exit={{opacity: 0}}
                role="status"
                className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{notice}</motion.p>}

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
                                handleButtonClick()
                                setActiveTab(id);
                            }
                        }}
                        className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                            activeTab === id ? 'bg-qn-oasis text-white' : 'bg-white text-slate-600 shadow-sm hover:bg-slate-100'
                        }`}
                    >
                        <Icon size={16}/>{label}
                        {id === 'notifications' && notifications.filter((item) => !item.is_read).length > 0 && (
                            <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1.5 text-[10px] font-black text-white">
                                {notifications.filter((item) => !item.is_read).length > 99 ? '99+' : notifications.filter((item) => !item.is_read).length}
                            </span>
                        )}
                        {/*{id === 'notifications' && <span className="absolute right-50 flex items-center justify-center w-5 h-5 rounded-full bg-red-600">*/}
                        {/*    {notifications.length > 0*/}
                        {/*        ? notifications.length*/}
                        {/*        : 0}*/}
                        {/*</span>}*/}
                    </button>
                ))}

            </div>


            {loading && <p className="mb-4 text-sm text-slate-500">Chargement…</p>}

            {activeTab === 'teams' && (
                <motion.div
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="space-y-3">
                        {teams.map((team) => (
                            <article key={team.id}
                                     className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-amber-100 bg-amber-50 text-xl font-black text-amber-800">
                                        {team.team_picture
                                            ? <img src={team.team_picture} alt={`Équipe ${team.team_name}`} className="h-full w-full object-cover" />
                                            : (team.team_name || 'QN').trim().slice(0, 2).toUpperCase()}
                                    </div>
                                    <button type="button" onClick={() => {
                                        handleButtonClick()
                                        setSelectedTeam({id: team.id})
                                    }} className="min-w-0 text-left">
                                        <h2 className="truncate font-display text-xl font-bold text-slate-900">{team.team_name}</h2>
                                        <p className="mt-1 truncate text-sm text-slate-600">{team.slogan || 'Aucune devise'}</p>
                                        <p className="mt-2 text-xs font-semibold text-slate-500">
                                            {team.member_count}/{team.capacity} membres · {team.team_score} pts
                                        </p>
                                    </button>
                                </div>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    <Link to={`/teams/${team.slug || team.id}`}
                                          className="btn-3d-white rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold">Voir l’équipe</Link>
                                    {team.my_membership_status !== 'approved' && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                            handleButtonClick()
                                            runAction(() => requestTeamJoin(team.id), 'Ta demande d’adhésion a été envoyée. Le responsable de l’équipe doit maintenant l’examiner.')
                                        }}
                                        disabled={!canInteract || team.my_membership_status === 'pending' || Boolean(team.my_current_team_id)}
                                        className="btn-3d-green rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 disabled:opacity-50"
                                      >
                                        {team.my_membership_status === 'pending' ? 'Demande en cours' : team.my_current_team_id ? 'Déjà dans une équipe' : 'Rejoindre'}
                                      </button>
                                    )}
                                    {selectedTeam?.id === team.id && (
                                        <button type="button" onClick={() => {
                                            handleButtonClick()
                                            setSelectedTeam(null)
                                        }}
                                                className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold">
                                            Fermer les détails
                                        </button>
                                    )}
                                </div>
                                {selectedTeam?.id === team.id && selectedTeam.members && (
                                    <div className="mt-4 border-t border-slate-100 pt-3">
                                        <p className="mb-2 text-xs font-black uppercase tracking-wide text-slate-500">Membres</p>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedTeam.members.map((member) => (
                                                <div key={member.id}
                                                     className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs">
                                                    <span>@{member.username} · niv. {member.level}</span>
                                                    <Link
                                                        to={`/u/${member.username}`}
                                                        onClick={handleButtonClick}
                                                        className="font-bold text-qn-oasis underline underline-offset-2"
                                                    >
                                                        Voir le profil
                                                    </Link>
                                                </div>
                                            ))}
                                        </div>
                                        {selectedTeam.members.some((member) => member.username === user?.user_name) && (
                                            <button
                                                type="button"
                                                onClick={() => runAction(async () => {
                                                    handleButtonClick()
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
                        {!loading && teams.length === 0 &&
                            <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">Aucune équipe n’a encore été
                                créée.</p>}
                    </div>

                    <form onSubmit={handleCreateTeam}
                          className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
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
                            Photo de l’équipe (facultatif)
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(event) => setTeamForm({...teamForm, team_picture: event.target.files?.[0] || null})}
                                className="mt-1 w-full text-sm"
                            />
                        </label>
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
                        <button disabled={!canInteract} onClick={() => handleButtonClick()}
                                className="btn-3d-green w-full rounded-lg px-4 py-2.5 text-sm font-bold disabled:opacity-40">
                            Créer l’équipe
                        </button>
                    </form>
                </motion.div>
            )}

            {activeTab === 'friends' && (
                <motion.div
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    className="grid min-w-0 gap-5 xl:grid-cols-2 ">
                    <div className="min-w-0 space-y-5">
                        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                                <button
                                    onClick={() => {
                                        setFriendsTab('my-friends')
                                        handleButtonClick()
                                    }}
                                    className={`btn-3d   flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
                                        friendsTab === 'my-friends' ? 'bg-qn-sungold-dark text-white shadow-sm selected' : ' text-slate-600 bg-white'
                                    }`}>Mes amis
                                </button>
                                <button
                                    onClick={() => { handleButtonClick(); setFriendsTab('request-friend'); }}
                                    className={`btn-3d flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${friendsTab === 'request-friend' ? 'bg-qn-sungold-dark text-white shadow-sm' : 'text-slate-600 bg-white'}`}>Demandes en attente
                                </button>
                                <button
                                    onClick={() => { handleButtonClick(); setFriendsTab('received-friend'); }}
                                    className={`btn-3d flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${friendsTab === 'received-friend' ? 'bg-qn-sungold-dark text-white shadow-sm' : 'text-slate-600 bg-white'}`}>Mes demandes reçues
                                </button>
                            </div>
                            {friendsTab === 'my-friends' && <>
                                {friends.map((item, index) => (
                                    <motion.div
                                        initial={{opacity: 0, y: 10}}
                                        animate={{opacity: 1, y: 0}}
                                        // transition={{delay: 0.2}}
                                        transition={{delay: index * 0.05}}
                                        key={item.id}
                                        className="mt-2 flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs hover:bg-slate-100/20 sm:p-4">
                                        <span
                                            className={`font-display  font-black p-3 rounded-xl   text-slate-500`}>#{index + 1}</span>
                                        <div className="flex min-w-0 flex-1 items-center gap-2">
                                            <div className="relative shrink-0">
                                                <div
                                                    className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-amber-100 bg-amber-50">
                                                    {item?.friend?.profile_picture || item?.friend?.avatar
                                                        ? <img src={item?.friend?.profile_picture || `/characters/avatars/${item?.friend?.avatar}.svg`} alt=""
                                                               className="h-full w-full object-cover"/>
                                                        :  <UserProfileAvatar fullName={item?.friend?.full_name} CustomFontSize={'text-2xl'}/>}
                                                </div>
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="max-w-full truncate font-bold text-slate-900">{item?.friend?.full_name}</p>
                                                <p className="break-words text-xs text-slate-500">@{item?.friend?.username} · <span
                                                    className="font-bold text-black">Niv.</span>{item?.friend?.level}
                                                    <span
                                                        className="font-bold text-black">· Score : </span> {item?.friend?.best_score} Pts
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-3">
                                            <Link to={`/u/${item?.friend?.username}`} onClick={() => handleButtonClick()}
                                                  className="btn btn-3d-green inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold">Voir le profil</Link>
                                        </div>
                                    </motion.div>
                                ))}
                                {!loading && friends.length === 0 &&
                                    <p className="text-sm text-slate-500">Tu n’as pas encore d’amis.</p>}
                            </>}
                            {friendsTab === 'request-friend' && <>
                                {friendRequests.filter((item) => item.requested_by === currentUsername).map((item) => (
                                    <div key={item.id} className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-900">{item.friend?.full_name}</p>
                                            <p className="text-xs text-slate-500">@{item.friend?.username} · En attente de réponse</p>
                                        </div>
                                        <button type="button" onClick={() => runAction(() => cancelFriendRequest(item.id), 'Demande d’amitié annulée.')} className="min-h-10 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800">Annuler la demande</button>
                                    </div>
                                ))}
                                {!loading && friendRequests.filter((item) => item.requested_by === currentUsername).length === 0 &&
                                    <p className="text-sm text-slate-500">Tu n’as envoyé aucune demande en attente.</p>}
                            </>}
                            {friendsTab === 'received-friend' && <>
                                {friendRequests.filter((item) => item.requested_by !== currentUsername).map((item) => (
                                    <div key={item.id} className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-900">{item.friend?.full_name}</p>
                                            <p className="text-xs text-slate-500">@{item.friend?.username} · Demande reçue</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button type="button" onClick={() => runAction(() => decideFriendRequest(item.id, 'accept'), 'Demande acceptée.')} className="min-h-10 rounded-lg bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800">Accepter</button>
                                            <button type="button" onClick={() => runAction(() => decideFriendRequest(item.id, 'reject'), 'Demande refusée.')} className="min-h-10 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800">Refuser</button>
                                        </div>
                                    </div>
                                ))}
                                {!loading && friendRequests.filter((item) => item.requested_by !== currentUsername).length === 0 &&
                                    <p className="text-sm text-slate-500">Tu n’as reçu aucune demande en attente.</p>}
                            </>}
                        </div>
                    </div>
                    <div className="space-y-5">
                        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                                <p
                                    className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold `}>
                                    Ajouter des amis
                                </p>
                            </div>
                            <motion.div
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    className="overflow-hidden   space-y-2">
                    {friendSuggestions.map((player, index) => (
                        <motion.div
                            initial={{opacity: 0, y: 10}}
                            animate={{opacity: 1, y: 0}}
                            transition={{delay: index * 0.1}}
                            key={player.id}
                            className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs hover:bg-slate-100/20 sm:p-4">
                            <div className="flex min-w-0 flex-1 items-center gap-2">
                                <div className="relative shrink-0">
                                    <div
                                        className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-amber-100 bg-amber-50">
                                        {player?.profile_picture || player?.avatar
                                            ? <img src={player?.profile_picture || `/characters/avatars/${player?.avatar}.svg`} alt=""
                                                   className="h-full w-full object-cover"/>
                                            :  <UserProfileAvatar fullName={player?.full_name} CustomFontSize={'text-2xl'}/>}
                                    </div>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="max-w-full truncate font-bold text-slate-900">{player.full_name}</p>
                                    <p className="text-xs text-slate-500">@{player.username}</p>
                                </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-3">
                                <button type="button"
                                        disabled={!canInteract}
                                        onClick={() => {
                                            handleButtonClick()
                                            handleFriendRequest(player?.username)
                                        }}
                                        className="rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 btn-3d-green disabled:cursor-not-allowed disabled:opacity-50">Ajouter
                                </button>
                            </div>

                        </motion.div>
                    ))}
                    {canInteract && !loading && friendSuggestions.length === 0 &&
                        <p className="p-6 text-sm text-slate-500">Aucun nouveau joueur à suggérer pour le moment.</p>}
                    {!canInteract && (
                        <p className="p-4 text-sm text-slate-500">
                            {isAuthenticated
                                ? "Vérifie ton adresse e-mail pour pouvoir ajouter des amis."
                                : "Connecte-toi pour pouvoir ajouter des amis."}
                        </p>
                    )}
                    {loading && <p className="p-6 text-sm text-slate-500">Chargement des joueurs...</p>}
                </motion.div>
                        </div>
                    </div>
                </motion.div>
            )}

            {activeTab === 'notifications' && (
                <motion.div
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    className="space-y-3">
                    {notifications.map((notification) => (
                        <article key={notification.id}
                                 className={`rounded-2xl border p-4 ${notification.is_read ? 'border-slate-200 bg-white' : 'border-amber-200 bg-amber-50'}`}>
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-slate-800">{notification.content}</p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {notification.sender_username ? `Par @${notification.sender_username} · ` : ''}{formatDate(notification.created_at)}
                                    </p>
                                </div>
                                {!notification.is_read && (
                                    <button type="button" title="Marquer comme lue"
                                            onClick={() => {
                                                handleButtonClick()
                                                runAction(() => markNotificationRead(notification.id), 'Notification marquée comme lue.')
                                            }}
                                            className="rounded-lg p-2 text-slate-500 hover:bg-white">
                                        <Check size={17}/>
                                    </button>
                                )}
                            </div>
                            {notification.notification_type === 'team_join_request' && (
                                <div className="mt-3 flex gap-2">
                                    <button type="button" disabled={!canInteract}
                                            onClick={() => {
                                                handleButtonClick()
                                                runAction(async () => {
                                                    await decideTeamMembership(notification.object_id, 'approve');
                                                    await markNotificationRead(notification.id);
                                                }, 'Demande d’équipe acceptée.')
                                            }}
                                            className="rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 disabled:opacity-40">
                                        Accepter la demande
                                    </button>
                                    <button type="button" disabled={!canInteract}
                                            onClick={() => runAction(async () => {
                                                await decideTeamMembership(notification.object_id, 'reject');
                                                await markNotificationRead(notification.id);
                                            }, 'Demande d’équipe refusée.')}
                                            className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-800 disabled:opacity-40">
                                        Refuser
                                    </button>
                                </div>
                            )}
                        </article>
                    ))}
                    {!loading && notifications.length === 0 &&
                        <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">Tu n’as aucune notification.</p>}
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
                                    <span
                                        className="text-sm font-bold text-amber-600">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                                </div>
                                <p className="mt-3 text-sm leading-relaxed text-slate-700">{review.content}</p>
                                <p className="mt-3 text-xs text-slate-400">{formatDate(review.created_at)}</p>
                            </article>
                        ))}
                        {!loading && reviews.length === 0 &&
                            <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">Aucun avis publié pour le
                                moment.</p>}
                    </div>
                    <form onSubmit={handleCreateReview}
                          className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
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
                        <button disabled={!canInteract} onClick={() =>  handleButtonClick()}
                                className="btn-3d-green w-full rounded-lg px-4 py-2.5 text-sm font-bold disabled:opacity-40">Publier
                            mon avis
                        </button>
                    </form>
                </motion.div>
            )}
        </section>
    );
}
