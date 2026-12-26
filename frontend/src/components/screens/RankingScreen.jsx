import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe2, MapPin, Trophy, Users, UserPlus, Check, Clock3, LoaderCircle } from 'lucide-react';
import { useQuizGame } from '../hooks/useQuizGame.jsx';
import { getAccessToken } from '../../services/auth.js';
import {motion} from "motion/react";
import {
  decideFriendRequest,
  listFriends,
  listLeaderboard,
  listTeams,
  requestFriend,
  requestTeamJoin,
} from '../../services/social.js';
import UserProfileAvatar from '../ui/UserProfileAvatar.jsx';

const CATEGORIES = [
  { id: 'weekly', label: 'Hebdomadaire', icon: Trophy },
  { id: 'players', label: 'Joueurs', icon: Users },
  { id: 'friends', label: 'Amis', icon: UserPlus },
  { id: 'teams', label: 'Équipes', icon: Users },
];

function errorMessage(error) {
  const data = error.response?.data;
  if (typeof data?.detail === 'string') return data.detail;
  if (data && typeof data === 'object') {
    const value = Object.values(data).flat().find((item) => typeof item === 'string');
    if (value) return value;
  }
  return error.message || 'Une erreur est survenue. Réessaie.';
}

export default function RankingScreen() {
  const { user, isMuted, toggleSound, playButtonClick, playIntro } = useQuizGame();
  const authenticated = Boolean(getAccessToken());
  const canInteract = authenticated && Boolean(user?.email_verified);
  const username = user?.username || user?.user_name || '';
  const [category, setCategory] = useState('weekly');
  const [scope, setScope] = useState('world');
  const [teamScope, setTeamScope] = useState('world');
  const [busyTeamId, setBusyTeamId] = useState(null);
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyUsername, setBusyUsername] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const refresh = useCallback(() => setReloadKey((value) => value + 1), []);

  useEffect(() => {
    setTimeout(() => {
      setError('')
      setNotice('')
    }, 3000)
  }, [notice, error]);

   const handleButtonClick = () => {
        if (playButtonClick()) playButtonClick();
    };

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        if (category === 'teams') {
          const data = await listTeams(teamScope);
          if (active) setTeams([...data].sort((a, b) => Number(b.team_score || 0) - Number(a.team_score || 0)));
        } else {
          if (category === 'friends' && !canInteract) {
            if (active) {
              setPlayers([]);
              setFriends([]);
              setRequests([]);
            }
            return;
          }
          const selectedScope = category === 'weekly'
            ? 'weekly'
            : category === 'friends'
              ? 'friends'
              : scope;
          const requestsToLoad = [listLeaderboard(selectedScope)];
          if (canInteract) requestsToLoad.push(listFriends());
          const [ranking, social] = await Promise.all(requestsToLoad);
          if (active) {
            setPlayers(ranking);
            if (social) {
              setFriends(social.friends);
              setRequests(social.requests);
            } else {
              setFriends([]);
              setRequests([]);
            }
          }
        }
      } catch (requestError) {
        if (active) setError(errorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [category, scope, teamScope, canInteract, reloadKey]);

  const relationshipByUsername = useMemo(() => {
    const map = new Map();
    friends.forEach((item) => map.set(item.friend.username, { state: 'accepted' }));
    requests.forEach((item) => {
      const outgoing = item.requested_by === username;
      map.set(item.friend.username, {
        state: outgoing ? 'outgoing' : 'incoming',
        id: item.id,
      });
    });
    return map;
  }, [friends, requests, username]);

  async function handleFriendAction(player) {
    if (!canInteract || !player?.username || player.username === username) return;
    const relationship = relationshipByUsername.get(player.username);
    setBusyUsername(player.username);
    setError('');
    setNotice('');
    try {
      if (relationship?.state === 'incoming') {
        await decideFriendRequest(relationship.id, 'accept');
        setNotice('Demande acceptée. Vous êtes maintenant amis.');
      } else if (!relationship) {
        await requestFriend(player.username);
        setNotice('Demande d’amitié envoyée.');
      }
      refresh();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusyUsername('');
    }
  }

  const isWeekly = category === 'weekly';
  const title = category === 'teams' ? 'Classement des équipes' : 'Classement des joueurs';

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-12">
      <header className="mb-7">
        <p className="text-xs font-black uppercase tracking-widest text-qn-terracotta">La compétition</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Compare ta progression, retrouve tes amis et découvre les équipes les mieux classées.
        </p>
      </header>

      {!authenticated && (
        <p className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          Les classements sont publics. <Link to="/connexion" className="font-bold underline">Connecte-toi</Link> pour ajouter des amis.
        </p>
      )}
      {authenticated && !canInteract && (
        <p className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          Vérifie ton adresse e-mail pour activer les interactions sociales.
        </p>
      )}
      {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{notice}</p>}

      <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
        {CATEGORIES.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => {
            handleButtonClick()
            setCategory(id)
          }}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ${category === id ? 'bg-qn-oasis text-white' : 'bg-white text-slate-600 shadow-sm'}`}>
            <Icon size={17} />{label}
          </button>
        ))}
      </div>

      {category === 'players' && (
        <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
          <button type="button" onClick={() => setScope('world')}
            className={`btn-3d flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${scope === 'world' ? 'bg-qn-sungold-dark text-white' : 'bg-white text-slate-600'}`}>
            <Globe2 size={16} /> Mondial
          </button>
          {user?.country && canInteract && <button type="button" onClick={() => setScope('country')}
            className={`btn-3d flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${scope === 'country' ? 'bg-qn-sungold-dark text-white' : 'bg-white text-slate-600'}`}>
            <MapPin size={16} /> Pays
          </button>}
        </div>
      )}

      {category === 'teams' && (
        <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
          <button type="button" onClick={() => setTeamScope('world')}
            className={`btn-3d flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${teamScope === 'world' ? 'bg-qn-sungold-dark text-white' : 'bg-white text-slate-600'}`}>
            <Globe2 size={16} /> Mondial
          </button>
          {user?.country && canInteract && <button type="button" onClick={() => setTeamScope('country')}
            className={`btn-3d flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${teamScope === 'country' ? 'bg-qn-sungold-dark text-white' : 'bg-white text-slate-600'}`}>
            <MapPin size={16} /> Pays
          </button>}
        </div>
      )}

      {loading && <p className="mb-4 flex items-center gap-2 text-sm text-slate-500"><LoaderCircle className="animate-spin" size={16} /> Chargement du classement…</p>}

      {category === 'friends' && !canInteract && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          Connecte-toi et vérifie ton adresse e-mail pour consulter le classement de tes amis.
        </div>
      )}

      {category !== 'teams' && !(category === 'friends' && !canInteract) && (
        <div className="space-y-5">
          {players.length > 0 && (
            <section aria-label="Podium des trois meilleurs joueurs" className="overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-amber-50 via-white to-white p-4 shadow-sm sm:p-7">
              <div className="mb-5 flex items-center justify-center gap-2 text-sm font-black uppercase tracking-widest text-amber-800">
                <Trophy size={18} /> Podium
              </div>
              <div className="mx-auto grid max-w-3xl grid-cols-3 items-end gap-2 sm:gap-5">
                {[1, 0, 2].map((position) => {
                  const player = players[position];
                  if (!player) return <div key={position} />;
                  const place = position + 1;
                  const scoreLabel = isWeekly ? (player.weekly_exp || 0) : (player.total_exp || 0);
                  const avatarSrc = player.profile_picture || (player.avatar ? `/characters/avatars/${player.avatar}.svg` : null);
                  const styles = place === 1
                    ? { podium: 'h-36 sm:h-44 bg-amber-300 border-amber-400', avatar: 'h-20 w-20 sm:h-24 sm:w-24 border-4 border-amber-400', medal: 'bg-amber-400 text-amber-950', crown: true }
                    : place === 2
                      ? { podium: 'h-28 sm:h-32 bg-slate-200 border-slate-300', avatar: 'h-16 w-16 sm:h-20 sm:w-20 border-4 border-slate-300', medal: 'bg-slate-300 text-slate-800' }
                      : { podium: 'h-24 sm:h-28 bg-orange-200 border-orange-300', avatar: 'h-16 w-16 sm:h-20 sm:w-20 border-4 border-orange-300', medal: 'bg-orange-300 text-orange-950' };
                  return (
                    <div key={player.id} className={`flex min-w-0 flex-col items-center text-center ${place === 1 ? 'order-2' : place === 2 ? 'order-1' : 'order-3'}`}>
                      <div className="relative mb-2">
                        <div className={`overflow-hidden rounded-full bg-white shadow-md ${styles.avatar}`}>
                          {avatarSrc
                            ? <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
                            : <UserProfileAvatar fullName={player.full_name} CustomFontSize="text-2xl" />}
                        </div>
                        {styles.crown && <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-2xl" aria-label="Première place">👑</span>}
                        <span className={`absolute -bottom-2 left-1/2 flex h-7 min-w-7 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white px-1 text-xs font-black shadow ${styles.medal}`}>{place}</span>
                      </div>
                      <Link to={`/u/${player.username}`} className="max-w-full truncate text-xs font-extrabold text-slate-900 hover:underline sm:text-sm">{player.full_name}</Link>
                      <span className="mt-0.5 text-[10px] text-slate-500 sm:text-xs">Niv. {player.level}</span>
                      <div className={`mt-3 flex w-full flex-col items-center justify-start rounded-t-2xl border-x border-t px-1 pt-3 ${styles.podium}`}>
                        <span className="text-2xl font-black text-slate-900 sm:text-3xl">{place}</span>
                        <span className="mt-1 text-[10px] font-bold text-slate-700 sm:text-sm">{scoreLabel} XP</span>
                        <span className="mt-1 hidden text-[10px] font-semibold text-slate-600 sm:block">{place === 1 ? 'Champion' : place === 2 ? 'Vice-champion' : 'Troisième place'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
          <div className="space-y-2">
            {players.slice(3).map((player, index) => {
              const rank = index + 4;
              const relation = relationshipByUsername.get(player.username);
              const isSelf = player.username === username;
              const actionLabel = relation?.state === 'accepted'
                ? 'Déjà amis'
                : relation?.state === 'outgoing'
                  ? 'Invitation envoyée'
                  : relation?.state === 'incoming'
                    ? 'Accepter'
                    : 'Ajouter';
              const disabled = !canInteract || isSelf || relation?.state === 'accepted' || relation?.state === 'outgoing' || busyUsername === player.username;
              const scoreLabel = isWeekly ? (player.weekly_exp || 0) : (player.total_exp || 0);
              const avatarSrc = player.profile_picture || (player.avatar ? `/characters/avatars/${player.avatar}.svg` : null);
              return (
                <motion.article
                  initial={{opacity: 0, y: 10}}
                  animate={{opacity: 1, y: 0}}
                  transition={{delay: index * 0.04}}
                  key={player.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:bg-slate-100/20 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 font-black text-slate-600">#{rank}</span>
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-amber-100 bg-amber-50">
                      {avatarSrc
                        ? <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
                        : <UserProfileAvatar fullName={player.full_name} CustomFontSize="text-xl" />}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900">{player.full_name}</p>
                      <p className="truncate text-xs text-slate-500">@{player.username} · {player.country || 'Pays non renseigné'} · Niv. {player.level}</p>
                      {player.team && <Link to={`/teams/${player.team.slug}`} className="mt-1 inline-block max-w-full truncate text-xs font-bold text-qn-oasis hover:underline">{player.team.team_name}</Link>}
                      {!isWeekly && <p className="text-xs text-slate-500">Meilleur score : {player.best_score || 0} pts</p>}
                    </div>
                  </div>
                  <div className="col-span-2 flex flex-wrap items-center justify-end gap-2 sm:col-span-1">
                    <span className="mr-1 whitespace-nowrap font-bold text-slate-800">{scoreLabel} XP</span>
                    <Link to={`/u/${player.username}`} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">Voir le profil</Link>
                    {!isSelf && (
                      <button type="button" disabled={disabled} onClick={() => handleFriendAction(player)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
                        {busyUsername === player.username ? <LoaderCircle size={14} className="animate-spin" /> : relation?.state === 'accepted' ? <Check size={14} /> : relation?.state === 'outgoing' ? <Clock3 size={14} /> : <UserPlus size={14} />}
                        {actionLabel}
                      </button>
                    )}
                  </div>
                </motion.article>
              );
            })}
            {!loading && players.length === 0 && <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">Aucun joueur classé pour le moment.</p>}
          </div>
        </div>
      )}
      {category === 'teams' && (
        <div className="space-y-3">
          {teams.map((team, index) => {
            const isMember = team.my_membership_status === 'approved';
            const isPending = team.my_membership_status === 'pending';
            const isFull = Number(team.member_count || 0) >= Number(team.capacity || 0);
            const isInAnotherTeam = Boolean(team.my_current_team_id && Number(team.my_current_team_id) !== Number(team.id));
            const joinDisabled = !canInteract || isMember || isPending || isInAnotherTeam || isFull || busyTeamId === team.id;
            return (
              <article key={team.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 font-black text-slate-600">#{index + 1}</span>
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-amber-100 bg-amber-50 text-sm font-black text-amber-800">
                    {team.team_picture ? <img src={team.team_picture} alt="" className="h-full w-full object-cover" /> : (team.team_name || 'QN').trim().slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{team.team_name}</p>
                    <p className="text-xs text-slate-500">{team.member_count}/{team.capacity} membres · {team.team_score} pts</p>
                    <p className="text-xs text-slate-500">{team.leader_country || 'Pays du responsable non renseigné'}</p>
                  </div>
                </div>
                <div className="col-span-2 flex flex-wrap justify-end gap-2 sm:col-span-1">
                  <Link to={`/teams/${team.slug || team.id}`} className="btn-3d-white rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">Voir l’équipe</Link>
                  {team.my_membership_status !== 'approved' && <button type="button" disabled={joinDisabled}
                    onClick={async () => {
                      setBusyTeamId(team.id);
                      setError('');
                      setNotice('');
                      try {
                        await requestTeamJoin(team.id);
                        setNotice('Ta demande pour rejoindre l’équipe a été envoyée.');
                        refresh();
                      } catch (requestError) {
                        setError(errorMessage(requestError));
                      } finally {
                        setBusyTeamId(null);
                      }
                    }}
                    className=" rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
                    {busyTeamId === team.id ? 'Envoi…' : isPending ? 'Demande en cours' : isInAnotherTeam ? 'Déjà dans une équipe' : isFull ? 'Équipe complète' : 'Rejoindre'}
                  </button>}
                </div>
              </article>
            );
          })}
          {!loading && teams.length === 0 && <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">Aucune équipe pour le moment.</p>}
        </div>
      )}
    </section>
  );
}
