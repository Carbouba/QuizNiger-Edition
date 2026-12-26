import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bell, Check, LoaderCircle, MessageCircle, RefreshCw, Save, Send, Settings, X } from 'lucide-react';
import { decideTeamMembership, getTeam, leaveTeam, listTeamJoinRequests, listTeamMessages, sendTeamMessage, updateTeam } from '../../services/social.js';
import { useQuizGame } from '../hooks/useQuizGame.jsx';

function getErrorMessage(error) {
  const data = error.response?.data;
  if (typeof data?.detail === 'string') return data.detail;
  if (data && typeof data === 'object') {
    const message = Object.values(data).flat().find((value) => typeof value === 'string');
    if (message) return message;
  }
  return error.message || 'Une erreur est survenue. Réessaie.';
}

function formatMessageDate(value) {
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}

function MessageAvatar({ author }) {
  const image = author?.profile_picture
    || (author?.avatar ? `/characters/avatars/${author.avatar}.svg` : null);
  const initials = (author?.full_name || author?.username || '?')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-amber-50 text-xs font-black text-amber-800">
      {image
        ? <img src={image} alt="" className="h-full w-full object-cover" />
        : initials}
    </div>
  );
}

export default function TeamDetailPage() {
  const { slug, id } = useParams();
  const { user } = useQuizGame();
  const teamIdentifier = slug || id;
  const username = user?.username || user?.user_name || '';

  const [team, setTeam] = useState(null);
  const [teamLoading, setTeamLoading] = useState(true);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [olderPage, setOlderPage] = useState(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [adminTab, setAdminTab] = useState('notifications');
  const [joinRequests, setJoinRequests] = useState([]);
  const [settingsDraft, setSettingsDraft] = useState({team_name: '', slogan: '', capacity: 50, team_picture: null});
  const [savingSettings, setSavingSettings] = useState(false);
  const messagesEndRef = useRef(null);
  const scrollToBottomOnUpdate = useRef(true);

  useEffect(() => {
    let active = true;
    getTeam(teamIdentifier)
      .then((data) => {
        if (active) setTeam(data);
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setTeamLoading(false);
      });

    return () => {
      active = false;
    };
  }, [teamIdentifier]);

  const isApprovedMember = team?.my_membership_status === 'approved';
  const canChat = isApprovedMember && Boolean(user?.email_verified);
  const isTeamAdmin = team?.members?.some((member) => member.username === username && member.role === 'admin');

  useEffect(() => {
    if (!team) return;
    setSettingsDraft({
      team_name: team.team_name || '',
      slogan: team.slogan || '',
      capacity: team.capacity || 50,
      team_picture: null,
    });
  }, [team?.id, team?.team_name, team?.slogan, team?.capacity]);

  useEffect(() => {
    if (!isTeamAdmin || !team?.slug) {
      setJoinRequests([]);
      return undefined;
    }
    let active = true;
    listTeamJoinRequests(team.slug)
      .then((data) => { if (active) setJoinRequests(data); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); });
    return () => { active = false; };
  }, [isTeamAdmin, team?.slug]);

  async function handleMembershipDecision(membershipId, decision) {
    try {
      await decideTeamMembership(membershipId, decision);
      setJoinRequests((current) => current.filter((item) => item.id !== membershipId));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function handleSaveTeamSettings(event) {
    event.preventDefault();
    if (!team?.slug || savingSettings) return;
    setSavingSettings(true);
    setError('');
    try {
      const updated = await updateTeam(team.slug, settingsDraft);
      setTeam((current) => ({...current, ...updated}));
      setSettingsDraft((current) => ({...current, team_picture: null}));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSavingSettings(false);
    }
  }
  const isTeamAdmin = team?.members?.some((member) => member.username === username && member.role === 'admin');

  async function handleLeaveTeam() {
    const confirmed = window.confirm('Veux-tu vraiment quitter cette équipe ? Tu perdras l’accès à son chat et à ses espaces réservés aux membres.');
    if (!confirmed) return;
    try {
      await leaveTeam();
      window.location.assign('/communaute');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  useEffect(() => {
    if (!canChat || !team?.slug) return undefined;

    let active = true;
    listTeamMessages(team.slug, 1)
      .then((data) => {
        if (!active) return;
        const latestMessages = Array.isArray(data.results) ? data.results : [];
        scrollToBottomOnUpdate.current = true;
        setMessages(latestMessages.slice().reverse());
        setOlderPage(data.next ? 2 : null);
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setMessagesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [canChat, team?.slug]);

  useEffect(() => {
    if (!scrollToBottomOnUpdate.current) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    scrollToBottomOnUpdate.current = false;
  }, [messages]);

  async function refreshMessages() {
    if (!team?.slug || !canChat) return;
    setRefreshing(true);
    setError('');
    try {
      const data = await listTeamMessages(team.slug, 1);
      const latestMessages = Array.isArray(data.results) ? data.results : [];
      scrollToBottomOnUpdate.current = true;
      setMessages(latestMessages.slice().reverse());
      setOlderPage(data.next ? 2 : null);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setRefreshing(false);
    }
  }

  async function loadOlderMessages() {
    if (!team?.slug || !olderPage) return;
    setLoadingOlder(true);
    setError('');
    try {
      const data = await listTeamMessages(team.slug, olderPage);
      const olderMessages = Array.isArray(data.results) ? data.results.slice().reverse() : [];
      scrollToBottomOnUpdate.current = false;
      setMessages((current) => [...olderMessages, ...current]);
      setOlderPage(data.next ? olderPage + 1 : null);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoadingOlder(false);
    }
  }

  async function handleSendMessage(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || !team?.slug || sending) return;

    setSending(true);
    setError('');
    try {
      const message = await sendTeamMessage(team.slug, content);
      scrollToBottomOnUpdate.current = true;
      setMessages((current) => [...current, message]);
      setDraft('');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSending(false);
    }
  }

  if (teamLoading) {
    return <section className="mx-auto max-w-5xl px-4 py-12 text-sm text-slate-500">Chargement de l'équipe…</section>;
  }

  if (error && !team) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12">
        <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{error}</p>
      </section>
    );
  }

  if (!team) return null;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <div className="rounded-[2rem] bg-slate-900 px-5 py-7 text-white sm:px-8 sm:py-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-4 border-white/20 bg-white/10 sm:h-24 sm:w-24">
            {team.team_picture
              ? <img src={team.team_picture} alt="" className="h-full w-full object-cover" />
              : <span className="font-display text-4xl font-bold text-white/50">{(team.team_name || 'QN').slice(0, 2).toUpperCase()}</span>}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-3xl font-black sm:text-4xl">{team.team_name}</h1>
            {team.slogan && <p className="mt-2 text-sm text-slate-300">{team.slogan}</p>}
            <p className="mt-2 text-xs text-slate-300">{team.member_count || team.members?.length || 0}/{team.capacity} membres</p>
          </div>
          <p className="sm:text-right">
            <span className="block text-3xl font-black text-amber-400">{team.team_score || 0} pts</span>
            <span className="text-xs text-slate-400">Score collectif</span>
          </p>
        </div>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800">{error}</p>}

      {isTeamAdmin && (
        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Gestion de l’équipe">
            <button type="button" role="tab" aria-selected={adminTab === 'notifications'} onClick={() => setAdminTab('notifications')}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${adminTab === 'notifications' ? 'bg-qn-oasis text-white' : 'bg-slate-100 text-slate-700'}`}>
              <Bell size={16} /> Notifications
              {joinRequests.length > 0 && <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs text-white">{joinRequests.length}</span>}
            </button>
            <button type="button" role="tab" aria-selected={adminTab === 'settings'} onClick={() => setAdminTab('settings')}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${adminTab === 'settings' ? 'bg-qn-oasis text-white' : 'bg-slate-100 text-slate-700'}`}>
              <Settings size={16} /> Paramètres de l’équipe
            </button>
          </div>
          {adminTab === 'notifications' && (
            <div className="space-y-3">
              <h2 className="text-lg font-black text-slate-900">Demandes d’adhésion</h2>
              {joinRequests.map((request) => (
                <article key={request.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 p-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-amber-50 font-bold text-amber-800">
                    {request.profile_picture ? <img src={request.profile_picture} alt="" className="h-full w-full object-cover" /> : (request.full_name || request.username || '?').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">{request.full_name}</p>
                    <p className="text-xs text-slate-500">@{request.username} · Niveau {request.level}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => handleMembershipDecision(request.id, 'approve')} className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-emerald-100 px-3 text-xs font-bold text-emerald-800"><Check size={14} /> Accepter</button>
                    <button type="button" onClick={() => handleMembershipDecision(request.id, 'reject')} className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-rose-100 px-3 text-xs font-bold text-rose-800"><X size={14} /> Refuser</button>
                  </div>
                </article>
              ))}
              {joinRequests.length === 0 && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Aucune nouvelle demande d’adhésion.</p>}
            </div>
          )}
          {adminTab === 'settings' && (
            <form onSubmit={handleSaveTeamSettings} className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">Nom de l’équipe
                <input required maxLength={100} value={settingsDraft.team_name} onChange={(event) => setSettingsDraft((current) => ({...current, team_name: event.target.value}))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-3" />
              </label>
              <label className="block text-sm font-semibold text-slate-700">Devise
                <input maxLength={255} value={settingsDraft.slogan} onChange={(event) => setSettingsDraft((current) => ({...current, slogan: event.target.value}))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-3" />
              </label>
              <label className="block text-sm font-semibold text-slate-700">Capacité maximale
                <input type="number" min="1" max="50" value={settingsDraft.capacity} onChange={(event) => setSettingsDraft((current) => ({...current, capacity: Number(event.target.value)}))} className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 px-3" />
              </label>
              <label className="block text-sm font-semibold text-slate-700">Photo de l’équipe
                <input type="file" accept="image/*" onChange={(event) => setSettingsDraft((current) => ({...current, team_picture: event.target.files?.[0] || null}))} className="mt-1 block w-full text-sm" />
              </label>
              <button type="submit" disabled={savingSettings} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-qn-oasis px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
                {savingSettings ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={16} />} Enregistrer les paramètres
              </button>
            </form>
          )}
        </section>
      )}



      <div className="mt-8">
        <h2 className="mb-4 text-2xl font-black text-slate-900">Membres de l'équipe</h2>
        <div className="space-y-3">
          {team.members?.map((member, index) => {
            const avatarSrc = member.profile_picture || (member.avatar ? `/characters/avatars/${member.avatar}.svg` : null);
            return (
              <article key={member.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:gap-4">
                <span className="w-6 font-black text-slate-400">{index + 1}</span>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-amber-50 text-sm font-black text-amber-800">
                  {avatarSrc
                    ? <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
                    : (member.full_name || member.username || '?').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-bold text-slate-900">{member.full_name}</p>
                    {member.role === 'admin' && <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-black uppercase tracking-wide text-amber-800">Chef d’équipe</span>}
                  </div>
                  <p className="truncate text-xs text-slate-500">@{member.username} · Niv. {member.level} · Score : {member.best_score || 0} · {member.total_exp || 0} XP</p>
                </div>
                <Link to={`/u/${member.username}`} className="min-h-11 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">
                  Voir le profil
                </Link>
              </article>
            );
          })}
          {(!team.members || team.members.length === 0) && (
            <p className="rounded-2xl bg-white p-5 text-sm text-slate-500">Aucun membre à afficher.</p>
          )}
        </div>
      </div>

      {isApprovedMember && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-rose-50 p-4">
          <p className="text-sm text-rose-900">{isTeamAdmin ? 'En tant que chef, ton rôle sera transféré à un autre membre si tu quittes.' : 'Tu peux quitter cette équipe à tout moment.'}</p>
          <button type="button" onClick={handleLeaveTeam} className="min-h-11 rounded-xl border border-rose-200 px-4 py-2 text-sm font-bold text-rose-800 hover:bg-rose-100">Quitter l’équipe</button>
        </div>
      )}

      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-qn-oasis/10 text-qn-oasis">
              <MessageCircle size={21} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">Chat de l'équipe</h2>
              <p className="text-xs text-slate-500">Échange avec les membres de ton équipe.</p>
            </div>
          </div>
          {canChat && (
            <button
              type="button"
              onClick={refreshMessages}
              disabled={refreshing}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 disabled:opacity-60"
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
              Actualiser
            </button>
          )}
        </div>

        {canChat ? (
          <>
            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-3 sm:p-4">
              {olderPage && (
                <button
                  type="button"
                  onClick={loadOlderMessages}
                  disabled={loadingOlder}
                  className="mb-3 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-60"
                >
                  {loadingOlder ? 'Chargement…' : 'Charger les anciens messages'}
                </button>
              )}
              <div className="max-h-[55vh] min-h-[220px] space-y-3 overflow-y-auto pr-1" aria-live="polite">
                {messagesLoading && (
                  <p className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
                    <LoaderCircle size={16} className="animate-spin" /> Chargement des messages…
                  </p>
                )}
                {!messagesLoading && messages.length === 0 && (
                  <p className="py-10 text-center text-sm text-slate-500">Aucun message pour le moment. Lance la conversation !</p>
                )}
                {messages.map((message) => {
                  const author = message.author;
                  const isOwnMessage = author?.username === username;
                  const authorName = author?.full_name || author?.username || 'Auteur indisponible';
                  return (
                    <article key={message.id} className={`flex gap-2 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                      {!isOwnMessage && <MessageAvatar author={author} />}
                      <div className={`min-w-0 max-w-[88%] rounded-2xl p-3 sm:max-w-[75%] ${isOwnMessage ? 'bg-qn-oasis/10' : 'bg-white'}`}>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-xs font-black text-slate-800">{isOwnMessage ? 'Toi' : authorName}</span>
                          {author?.username && (
                            <Link to={`/u/${author.username}`} className="text-[11px] font-bold text-qn-oasis underline underline-offset-2">
                              Voir le profil
                            </Link>
                          )}
                          <time className="text-[10px] text-slate-400">{formatMessageDate(message.created_at)}</time>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">{message.content}</p>
                      </div>
                      {isOwnMessage && <MessageAvatar author={author} />}
                    </article>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <form onSubmit={handleSendMessage} className="mt-3 flex items-end gap-2">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={1000}
                rows={2}
                placeholder="Écris un message à ton équipe…"
                aria-label="Message à envoyer"
                className="min-h-12 min-w-0 flex-1 resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-800 outline-none focus:border-qn-oasis"
              />
              <button
                type="submit"
                disabled={!draft.trim() || sending}
                className="flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-xl bg-qn-oasis px-3 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Envoyer le message"
              >
                {sending ? <LoaderCircle size={18} className="animate-spin" /> : <Send size={18} />}
                <span className="hidden sm:inline">Envoyer</span>
              </button>
            </form>
            <p className="mt-2 text-right text-[11px] text-slate-400">{draft.length}/1000</p>
          </>
        ) : (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            {!user
              ? <>Connecte-toi et rejoins une équipe pour accéder à son chat.</>
              : !user.email_verified
                ? <>Vérifie ton adresse e-mail pour utiliser le chat.</>
                : team.my_membership_status === 'pending'
                  ? <>Ta demande d'adhésion est en attente. Le chat sera disponible après approbation.</>
                  : <>Le chat est réservé aux membres approuvés de cette équipe.</>}
          </div>
        )}
      </section>
    </section>
  );
}
