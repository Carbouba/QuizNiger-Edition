import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/axios.js';

export default function PublicProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get(`profiles/username/${encodeURIComponent(username)}/`).then(({data}) => setProfile(data)).catch((e) => setError(e.response?.data?.detail || 'Profil introuvable')); }, [username]);
  if (error) return <section className="mx-auto max-w-4xl px-4 py-12 text-rose-700">{error}</section>;
  if (!profile) return <section className="mx-auto max-w-4xl px-4 py-12">Chargement…</section>;
  const avatarSrc = profile.profile_picture || (profile.avatar ? `/characters/avatars/${profile.avatar}.svg` : null);
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <div className="overflow-hidden rounded-[2rem] bg-slate-900">
        <div className="h-36 bg-gradient-to-r from-teal-700 via-sky-900 to-amber-500"/>
        <div className="relative px-8 pb-8"><div className="-mt-14 h-28 w-28 overflow-hidden rounded-full border-4 border-white bg-amber-50">{avatarSrc ? <img src={avatarSrc} alt="" className="h-full w-full object-cover"/> : <span className="block pt-8 text-center text-3xl font-black text-amber-700">{profile.full_name?.slice(0,2).toUpperCase()}</span>}</div>
          <h1 className="mt-4 text-3xl font-black text-white">{profile.full_name}</h1><p className="text-sm font-bold text-amber-400">@{profile.username}</p>
          <p className="mt-4 max-w-xl text-slate-300">{profile.bio || 'Ce joueur n’a pas encore ajouté de biographie.'}</p>
          {profile.team && (
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white/10 text-sm font-black text-white">
                {profile.team.team_picture ? <img src={profile.team.team_picture} alt="" className="h-full w-full object-cover" /> : (profile.team.team_name || 'QN').slice(0, 2).toUpperCase()}
              </div>
              <p className="text-sm text-slate-300">Membre de <Link to={`/teams/${profile.team.slug}`} className="font-bold text-amber-300 hover:underline">{profile.team.team_name}</Link></p>
            </div>
          )}
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">{[
            ['Meilleur score', `${profile.best_score} pts`], ['Score total', `${profile.total_score} pts`], ['Niveau', `${profile.level}`], ['XP' ,`${profile.total_exp} XP`], ['Parties terminées', profile.total_play]
          ].map(([label,value]) => <div key={label} className="rounded-2xl bg-slate-800 p-4"><p className="text-xs text-slate-400">{label}</p><p className="mt-1 text-xl font-black text-white">{value}</p></div>)}</div>
        </div>
      </div>
      <Link to="/classement" className="mt-6 inline-block font-bold text-qn-oasis">← Retour au classement</Link>
    </section>
  );
}
