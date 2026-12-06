import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const articles = {
  'fleuve-niger-bouleverse-culture': {title:'Pourquoi le fleuve Niger dessine-t-il une boucle ?', category:'Géographie · 4 min', image:'/characters/full/amastan.svg', body:['Le fleuve Niger suit un parcours étonnant : il prend naissance à la source du fleuve en Guinée, traverse le Mali, puis revient vers le sud-est avant de rejoindre le golfe de Guinée.','Cette boucle spectaculaire explique l’histoire ancienne des royaumes sahéliens, les échanges commerciaux et les zones de peuplement entre Niger et Mali.','Au Niger, cette présence hydraulique nourrit les cultures, accompagne les communautés et constitue une part essentielle du paysage collectif.']},
  'personnages-culturels': {title:'Les personnages culturels du jeu', category:'Culture · 5 min', image:'/characters/full/aissata.svg', body:['Aïssata, Issoufou, Amastan et Hadiza incarnent des facettes variées de l’héritage nigérien.','Leurs silhouettes, vêtements et attitudes ont été inspirés par les traditions du Sahel.']},
  'niger-anecdotes': {title:'Anecdotes fascinantes sur le Niger', category:'Culture · 3 min', image:'/characters/full/hadiza.svg', body:['Du minaret d’Agadez aux productions artisanales locales, le Niger offre une richesse culturelle exceptionnelle.','Découvrez ces repères pour progresser plus vite dans les quiz.']}
};

export default function BlogDetailPage() {
 const { slug } = useParams();
 const article = articles[slug] || articles['fleuve-niger-bouleverse-culture'];
 return <section className="mx-auto max-w-4xl px-4 py-10"><Link to="/blog" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-qn-oasis"><ArrowLeft size={16}/>Retour au blog</Link><p className="text-xs font-black uppercase tracking-widest text-qn-terracotta">{article.category}</p><h1 className="mt-3 text-4xl font-black leading-tight md:text-5xl">{article.title}</h1><div className="mt-8 rounded-[2rem] bg-amber-50 p-8"><img src={article.image} alt="" className="mx-auto h-72 object-contain"/></div><article className="mx-auto max-w-2xl space-y-5 py-8 text-lg leading-8 text-slate-600">{article.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</article></section>;
}
