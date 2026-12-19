import { useEffect, useState } from "react";
import { BookOpen, Plus, Search, Pencil, Power, Layers3, X, Save } from "lucide-react";
import {
    getAdminCategories, createAdminCategory, updateAdminCategory,
    getAdminQuestions, createAdminQuestion, updateAdminQuestion,
} from "../admin.js";

const emptyQuestion = { code: "", text: "", question_type: "multiple_choice", answer: "", options: "", hint: "", explanation: "", source: "", category: "", is_active: true };
const emptyCategory = { name: "", description: "" };

function Field({ label, children }) {
    return <label className="block space-y-1.5 text-sm font-semibold text-slate-700"><span>{label}</span>{children}</label>;
}
const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-amber-400";

export default function AdminContent() {
    const [tab, setTab] = useState("questions");
    const [categories, setCategories] = useState([]);
    const [questions, setQuestions] = useState([]);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [page, setPage] = useState(1);
    const [questionForm, setQuestionForm] = useState(emptyQuestion);
    const [categoryForm, setCategoryForm] = useState(emptyCategory);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [editingCategory, setEditingCategory] = useState(null);
    const [showQuestionForm, setShowQuestionForm] = useState(false);
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    async function loadCategories() {
        const data = await getAdminCategories();
        setCategories(data);
    }
    async function loadQuestions() {
        const data = await getAdminQuestions({ search, category: categoryFilter, page, page_size: 20 });
        setQuestions(data);
    }
    async function refresh() {
        setLoading(true); setError("");
        try { await Promise.all([loadCategories(), loadQuestions()]); }
        catch (err) { setError(err.response?.data?.detail || "Chargement des données impossible."); }
        finally { setLoading(false); }
    }
    useEffect(() => { refresh(); }, []);
    useEffect(() => {
        if (!loading) loadQuestions().catch(err => setError(err.response?.data?.detail || "Impossible de charger les questions."));
    }, [search, categoryFilter, page]);

    function startQuestion(item = null) {
        setEditingQuestion(item?.id ?? null);
        setQuestionForm(item ? {
            code: item.code, text: item.text, question_type: item.question_type,
            answer: item.answer, options: (item.options || []).join("\n"),
            hint: item.hint || "", explanation: item.explanation || "", source: item.source || "",
            category: String(item.category.id), is_active: item.is_active,
        } : { ...emptyQuestion, category: categories[0] ? String(categories[0].id) : "" });
        setShowQuestionForm(true); setError(""); setNotice("");
    }
    async function saveQuestion(event) {
        event.preventDefault(); setSaving(true); setError(""); setNotice("");
        const payload = { ...questionForm, category: Number(questionForm.category), options: questionForm.question_type === "multiple_choice" ? questionForm.options.split("\n").map(x => x.trim()).filter(Boolean) : [] };
        try {
            if (editingQuestion) await updateAdminQuestion(editingQuestion, payload);
            else await createAdminQuestion(payload);
            setShowQuestionForm(false); setQuestionForm(emptyQuestion);
            setNotice(editingQuestion ? "Question mise à jour." : "Question créée.");
            await loadQuestions();
        } catch (err) {
            const data = err.response?.data;
            setError(data ? Object.entries(data).map(([key, value]) => `${key} : ${Array.isArray(value) ? value.join(", ") : value}`).join(" · ") : "Enregistrement impossible.");
        } finally { setSaving(false); }
    }
    async function toggleQuestion(item) {
        setError(""); setNotice("");
        try { await updateAdminQuestion(item.id, { is_active: !item.is_active }); await loadQuestions(); setNotice("État de la question mis à jour."); }
        catch (err) { setError(err.response?.data?.detail || "Modification impossible."); }
    }
    function startCategory(item = null) {
        setEditingCategory(item?.id ?? null);
        setCategoryForm(item ? { name: item.name, description: item.description || "" } : emptyCategory);
        setShowCategoryForm(true); setError(""); setNotice("");
    }
    async function saveCategory(event) {
        event.preventDefault(); setSaving(true); setError(""); setNotice("");
        try {
            if (editingCategory) await updateAdminCategory(editingCategory, categoryForm);
            else await createAdminCategory(categoryForm);
            setShowCategoryForm(false); setCategoryForm(emptyCategory);
            await loadCategories(); await loadQuestions();
            setNotice(editingCategory ? "Catégorie mise à jour." : "Catégorie créée.");
        } catch (err) {
            const data = err.response?.data;
            setError(data ? Object.values(data).flat().join(" ") : "Enregistrement impossible.");
        } finally { setSaving(false); }
    }
    async function toggleCategory(item) {
        setError(""); setNotice("");
        try { await updateAdminCategory(item.id, { is_active: !item.is_active }); await loadCategories(); setNotice("État de la catégorie mis à jour."); }
        catch (err) { setError(err.response?.data?.detail || "Modification impossible."); }
    }

    return <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-sm font-semibold text-amber-700">Contenu du jeu</p><h2 className="text-2xl font-black">Questions & catégories</h2><p className="mt-1 text-sm text-slate-500">Créez, recherchez et gérez la banque de questions.</p></div>
            <div className="flex gap-2">
                <button onClick={() => startCategory()} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold"><Layers3 size={16} />Catégorie</button>
                <button onClick={() => startQuestion()} disabled={!categories.length} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-3 py-2.5 text-sm font-bold text-white disabled:opacity-40"><Plus size={16} />Question</button>
            </div>
        </div>
        <div className="flex gap-2 border-b border-slate-200">
            <button onClick={() => setTab("questions")} className={tab === "questions" ? "border-b-2 border-amber-500 px-4 py-3 text-sm font-bold text-slate-950" : "px-4 py-3 text-sm font-semibold text-slate-500"}>Questions ({questions.count ?? 0})</button>
            <button onClick={() => setTab("categories")} className={tab === "categories" ? "border-b-2 border-amber-500 px-4 py-3 text-sm font-bold text-slate-950" : "px-4 py-3 text-sm font-semibold text-slate-500"}>Catégories ({categories.length})</button>
        </div>
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        {notice && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}

        {tab === "questions" && <>
            <div className="flex flex-wrap gap-3">
                <div className="relative min-w-56 flex-1"><Search className="absolute left-3 top-3 text-slate-400" size={17} /><input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Rechercher une question…" className={inputClass + " pl-10"} /></div>
                <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setPage(1); }} className={inputClass + " w-auto min-w-48"}><option value="">Toutes les catégories</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {loading ? <p className="p-8 text-center text-slate-500">Chargement…</p> : !questions.results?.length ? <p className="p-8 text-center text-slate-500">Aucune question trouvée.</p> : <div className="divide-y divide-slate-100">
                    {questions.results.map(item => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600">{item.category.name}</span><span className="text-[11px] text-slate-400">{item.code}</span><span className={item.is_active ? "text-[11px] font-bold text-emerald-700" : "text-[11px] font-bold text-slate-400"}>{item.is_active ? "Active" : "Désactivée"}</span></div><p className="mt-2 font-semibold">{item.text}</p><p className="mt-1 text-xs text-slate-500">{item.question_type === "multiple_choice" ? "QCM" : "Réponse libre"} · Réponse : {item.answer}</p></div>
                        <div className="flex gap-2"><button onClick={() => startQuestion(item)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" title="Modifier"><Pencil size={16} /></button><button onClick={() => toggleQuestion(item)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" title={item.is_active ? "Désactiver" : "Activer"}><Power size={16} /></button></div>
                    </div>)}
                </div>}
                <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-slate-500"><span>{questions.count ?? 0} question(s)</span><div className="flex items-center gap-3"><button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-30">Précédent</button><span>{questions.page || page} / {questions.total_pages || 1}</span><button disabled={page >= (questions.total_pages || 1)} onClick={() => setPage(p => p + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-30">Suivant</button></div></div>
            </div>
        </>}

        {tab === "categories" && <div className="grid gap-3 md:grid-cols-2">
            {categories.map(item => <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-3"><div><h3 className="font-bold">{item.name}</h3><p className="mt-1 text-sm text-slate-500">{item.description || "Aucune description"}</p><p className="mt-3 text-xs text-slate-400">{item.questions_count} question(s) · {item.is_active ? "Active" : "Désactivée"}</p></div><Layers3 className="text-amber-600" /></div>
                <div className="mt-4 flex gap-2"><button onClick={() => startCategory(item)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-bold"><Pencil size={13} />Modifier</button><button onClick={() => toggleCategory(item)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-bold"><Power size={13} />{item.is_active ? "Désactiver" : "Activer"}</button></div>
            </div>)}
            {!categories.length && <p className="rounded-xl bg-white p-8 text-center text-slate-500">Aucune catégorie. Créez-en une pour commencer.</p>}
        </div>}

        {showQuestionForm && <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-6"><form onSubmit={saveQuestion} className="my-auto w-full max-w-3xl space-y-4 rounded-2xl bg-white p-5 shadow-xl sm:p-7">
            <div className="flex items-center justify-between"><div><h3 className="text-xl font-black">{editingQuestion ? "Modifier la question" : "Nouvelle question"}</h3><p className="text-sm text-slate-500">Les modifications s'appliquent aux prochaines parties.</p></div><button type="button" onClick={() => setShowQuestionForm(false)}><X /></button></div>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Code unique"><input required value={questionForm.code} onChange={e => setQuestionForm(f => ({...f, code: e.target.value}))} className={inputClass} placeholder="ex: capitale-du-niger" /></Field>
                <Field label="Catégorie"><select required value={questionForm.category} onChange={e => setQuestionForm(f => ({...f, category: e.target.value}))} className={inputClass}><option value="">Choisir…</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
            </div>
            <Field label="Énoncé"><textarea required rows="3" value={questionForm.text} onChange={e => setQuestionForm(f => ({...f, text: e.target.value}))} className={inputClass} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Type de question"><select value={questionForm.question_type} onChange={e => setQuestionForm(f => ({...f, question_type: e.target.value, options: ""}))} className={inputClass}><option value="multiple_choice">QCM</option><option value="free_text">Réponse libre</option></select></Field>
                <Field label="Réponse correcte"><input required value={questionForm.answer} onChange={e => setQuestionForm(f => ({...f, answer: e.target.value}))} className={inputClass} /></Field>
            </div>
            {questionForm.question_type === "multiple_choice" && <Field label="Options (une par ligne)"><textarea required rows="4" value={questionForm.options} onChange={e => setQuestionForm(f => ({...f, options: e.target.value}))} className={inputClass} placeholder={"Niamey\nMaradi\nZinder"} /></Field>}
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Indice"><textarea rows="2" value={questionForm.hint} onChange={e => setQuestionForm(f => ({...f, hint: e.target.value}))} className={inputClass} /></Field>
                <Field label="Explication"><textarea rows="2" value={questionForm.explanation} onChange={e => setQuestionForm(f => ({...f, explanation: e.target.value}))} className={inputClass} /></Field>
            </div>
            <Field label="Source (facultatif)"><input value={questionForm.source} onChange={e => setQuestionForm(f => ({...f, source: e.target.value}))} className={inputClass} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={questionForm.is_active} onChange={e => setQuestionForm(f => ({...f, is_active: e.target.checked}))} />Question active</label>
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setShowQuestionForm(false)} className="rounded-xl border px-4 py-2.5 text-sm font-bold">Annuler</button><button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Save size={16} />{saving ? "Enregistrement…" : "Enregistrer"}</button></div>
        </form></div>}

        {showCategoryForm && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3"><form onSubmit={saveCategory} className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between"><h3 className="text-xl font-black">{editingCategory ? "Modifier la catégorie" : "Nouvelle catégorie"}</h3><button type="button" onClick={() => setShowCategoryForm(false)}><X /></button></div>
            <Field label="Nom"><input required value={categoryForm.name} onChange={e => setCategoryForm(f => ({...f, name: e.target.value}))} className={inputClass} /></Field>
            <Field label="Description"><textarea rows="3" value={categoryForm.description} onChange={e => setCategoryForm(f => ({...f, description: e.target.value}))} className={inputClass} /></Field>
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setShowCategoryForm(false)} className="rounded-xl border px-4 py-2.5 text-sm font-bold">Annuler</button><button disabled={saving} className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving ? "Enregistrement…" : "Enregistrer"}</button></div>
        </form></div>}
    </div>;
}
