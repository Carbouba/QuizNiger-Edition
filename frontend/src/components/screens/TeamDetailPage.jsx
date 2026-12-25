import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Users } from 'lucide-react';
import { getTeam } from '../../services/social.js';

export default function TeamDetailPage() {
  const { slug, id } = useParams();
  const [team, setTeam] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getTeam(slug || id).then(setTeam).catch((e) => setError(e.message || 'Impossible de charger cette équipe'));
  }, [slug, id]);
  if (error) return <section className="mx-auto max-w-5xl px-4 py-12"><p className="text-rose-700">{error}</p></section>;
  if (!team) return <section className="mx-auto max-w-5xl px-4 py-12">Chargement…</section>;
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="rounded-[2rem] bg-slate-900 px-8 py-10 text-white md:px-12">
        <div className="flex items-center gap-6">
          <div className="h-24 w-24  shrink-0 flex items-center justify-center overflow-hidden  rounded-3xl border-4 border-white/20 bg-white/10">
           {team?.team_picture
               ? <img src={team?.team_picture} alt="" className="h-full w-full object-cover"/>
               : <span className="font-display text-5xl font-bold text-white/50">{(team?.team_name || 'QN').slice(0, 2).toUpperCase()}</span>}
          </div>
          <div><h1 className="mt-2 font-display text-4xl font-black">{team.team_name}</h1><p className="mt-2 text-slate-300">{team.slogan}</p></div>
          <p className="ml-auto text-right"><span className="block text-3xl font-black text-amber-400">{team.team_score} pts</span><span className="text-xs text-slate-400">Score collectif</span></p>
        </div>
      </div>
      <div className="mt-8"><h2 className="mb-4 text-2xl font-black">Membres de l’équipe</h2>
        <div className="space-y-3">{team.members?.map((member, index) => {
          const avatarSrc = member.profile_picture || (member.avatar ? `/characters/avatars/${member.avatar}.svg` : null);
          return (
          <article key={member.id} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
            <span className="w-6 font-black text-slate-400">{index + 1}</span>
            <div className="h-12 w-12 overflow-hidden rounded-full bg-amber-50">{avatarSrc ? <img src={avatarSrc} alt="" className="h-full w-full object-cover"/> : <div className="pt-3 text-center font-black text-amber-700">{member.full_name?.slice(0,2)}</div>}</div>
            <div><p className="font-bold">{member.full_name}</p><p className="text-xs text-slate-500">@{member.username} <span className="font-bold text-sm">·</span> <span className="font-bold">Niv</span>.{member?.level} <span className="font-bold text-sm">·</span> <span className="font-bold">Score :</span> {member?.best_score} <span className="font-bold text-sm">·</span> {member?.total_exp} XP</p></div>
            <Link to={`/u/${member.username}`} className="btn btn-3d-green ml-auto rounded-xl border px-4 py-2 text-sm font-bold">Voir le profil</Link>
          </article>
        ); })}</div>
      </div>
    </section>
  );
}
