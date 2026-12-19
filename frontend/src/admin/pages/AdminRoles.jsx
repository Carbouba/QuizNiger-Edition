import { useEffect, useState } from "react";
import { ShieldCheck, Shield, UserCog } from "lucide-react";
import { getAdminRoles, updateAdminRole } from "../admin.js";

export default function AdminRoles() {
    const [users,setUsers]=useState([]); const [loading,setLoading]=useState(true); const [saving,setSaving]=useState(null); const [error,setError]=useState(""); const [notice,setNotice]=useState("");
    async function load(){setLoading(true);setError("");try{setUsers(await getAdminRoles());}catch(e){setError(e.response?.data?.detail||"Impossible de charger les rôles.");}finally{setLoading(false);}}
    useEffect(()=>{load();},[]);
    async function toggle(user){const action=user.is_staff?"retirer les droits":"accorder les droits";if(!window.confirm("Confirmer : "+action+" à "+user.username+" ?"))return;setSaving(user.id);setError("");setNotice("");try{const updated=await updateAdminRole(user.id,{is_staff:!user.is_staff});setUsers(current=>updated.is_staff?[...current.filter(x=>x.id!==user.id),updated].sort((a,b)=>a.username.localeCompare(b.username)):current.filter(x=>x.id!==user.id));setNotice("Rôle mis à jour.");}catch(e){setError(e.response?.data?.detail||"Modification impossible.");}finally{setSaving(null);}}
    return <div className="space-y-6"><div><p className="text-sm text-slate-500">Sécurité et accès</p><h2 className="mt-1 text-2xl font-black">Gestion des rôles</h2><p className="mt-1 text-sm text-slate-500">Réservée au superadministrateur. Les comptes superadministrateurs sont protégés.</p></div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Un membre du staff peut accéder à l'espace d'administration. Seul un superadministrateur peut attribuer ou retirer ce rôle.</div>
        {error&&<p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}{notice&&<p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="border-b border-slate-100 px-5 py-4 font-bold">Comptes disposant de droits administratifs</div>
            {loading?<p className="p-8 text-center text-sm text-slate-500">Chargement…</p>:<div className="divide-y divide-slate-100">{users.map(user=><div key={user.id} className="flex flex-wrap items-center justify-between gap-3 p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100"><UserCog size={19}/></span><div><p className="font-bold">{user.username}</p><p className="text-xs text-slate-500">{user.email}</p></div></div><div className="flex items-center gap-3"><span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{user.is_superuser?<><ShieldCheck size={13}/>Superadministrateur</>:<><Shield size={13}/>Staff</>}</span>{!user.is_superuser&&<button disabled={saving===user.id} onClick={()=>toggle(user)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold disabled:opacity-50">{saving===user.id?"En cours…": "Retirer le rôle staff"}</button>}</div></div>)}{!users.length&&<p className="p-8 text-center text-sm text-slate-400">Aucun compte staff supplémentaire.</p>}</div>}
        </div>
    </div>;
}
