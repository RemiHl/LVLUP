import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ArticleDate from './ArticleDate';
import { images } from '../../config/images';
import '../../style/WeeklySummary.css';
export const formatWeek = value => new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeZone:'UTC'}).format(new Date(value));
export default function WeeklySummary() {
  const [article,setArticle] = useState(null);
  useEffect(()=>{
    const controller = new AbortController();
    fetch('/api/articles/weekly/latest',{signal:controller.signal,cache:'no-store'}).then(r=>{if(!r.ok) throw new Error('Résumé indisponible'); return r.json();}).then(setArticle).catch(e=>{if(e.name!=='AbortError') console.error(e);});
    return ()=>controller.abort();
  },[]);
  if(!article) return null;
  const doc = new DOMParser().parseFromString(article.content || '', 'text/html');
  doc.querySelectorAll('script,style,iframe,object,svg,math,template').forEach(n=>n.remove());
  const excerpt = (doc.body.textContent || '').replace(/\s+/g,' ').trim();
  return <section className="home-band home-editorial weekly-summary" aria-labelledby="weekly-title">
    <div className="editorial-heading"><div><span className="home-section-kicker">La rédaction · Contenu original</span><h2 className="section-title" id="weekly-title">Résumé de la semaine</h2><p className="home-section-intro">L’essentiel de l’actualité gaming.</p></div></div>
    <article className="weekly-card"><img src={article.imageUrl || images.news} alt={article.title} loading="lazy" onError={e=>{if(e.currentTarget.getAttribute('src')!==images.news)e.currentTarget.src=images.news;}} />
      <div className="weekly-body"><span>Du {formatWeek(article.weekStart)} au {formatWeek(article.weekEnd)}</span><h3>{article.title}</h3><p>{excerpt.slice(0,220)}{excerpt.length>220?'…':''}</p><Link className="lvlup-news-link" to={`/news/${article._id}`}>Lire le résumé complet →</Link><ArticleDate value={article.createdAt}/></div>
    </article>
  </section>;
}
