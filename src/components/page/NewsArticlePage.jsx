import { articleSeo } from '../../seo/pages';
import { applySeo } from '../../seo/metadata';
import { formatWeek } from '../news/WeeklySummary';
import ArticleDate from "../news/ArticleDate";
import SafeHtml from '../layout/SafeHtml';
import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import RelatedArticleCard from '../news/RelatedArticleCard';
import { fetchNews } from '../services/NewsService';
import '../../style/NewsArticlePage.css';

const NewsArticlePage = () => {
  const { id } = useParams();
  const [failed,setFailed] = useState(false);
  const [article, setArticle] = useState(null);
  const [otherArticles, setOtherArticles] = useState([]);
  const [externalArticles, setExternalArticles] = useState([]);

  useEffect(() => {
    let active = true;
    setArticle(null); setFailed(false);
    // Article principal
    const fetchArticle = async () => {
      try {
        const res = await fetch(`/api/articles/${id}`);
        if (!res.ok) throw new Error("Article indisponible");
        const data = await res.json();
        if (active) {
          setArticle(data);
          const doc = new DOMParser().parseFromString(data.content || '', 'text/html');
          doc.querySelectorAll('script,style,iframe,object,svg,math,template').forEach(n=>n.remove());
          applySeo(articleSeo(`/news/${id}`, data, (doc.body.textContent || '').replace(/\s+/g,' ').trim()));
        }
      } catch (err) {
        if (active) setFailed(true);
        console.error("Erreur chargement article :", err);
      }
    };

    // Articles internes (LVLUP)
    const fetchInternalArticles = async () => {
      try {
        const res = await fetch('/api/articles');
        const data = await res.json();
        const others = data.filter(a => a._id !== id).slice(0, 3);
        setOtherArticles(others);
      } catch (err) {
        console.error("Erreur chargement suggestions internes :", err);
      }
    };

    // Articles externes (Jeuxvideo.com)
    const fetchExternalArticles = async () => {
      try {
        const data = await fetchNews();
        const topExternal = data.slice(0, 3);
        setExternalArticles(topExternal);
      } catch (err) {
        console.error("Erreur chargement articles externes :", err);
      }
    };

    fetchArticle();
    fetchInternalArticles();
    fetchExternalArticles();
    return ()=>{active=false;};
  }, [id]);

  if (failed) return <p>Article indisponible.</p>;
  if (!article) return <p>Chargement...</p>;

  return (
    <div className="news-article-page">
      <h1>{article.title}</h1>
      {article.type === 'weekly' && <p>Du {formatWeek(article.weekStart)} au {formatWeek(article.weekEnd)}</p>}
      {article.imageUrl && <img src={article.imageUrl} alt={article.title} />}
      <div><SafeHtml html={article.content} /></div>

      {article.redirectUrl && (
        <a href={article.redirectUrl} target="_blank" rel="noopener noreferrer">
          Pour plus d'infos, cliquez ici
        </a>
      )}

      <ArticleDate value={article.createdAt} />
      {/* Section à lire aussi */}
      <div className="read-more-section">
        <h2>À lire aussi</h2>

        <div className="read-more-cards">
          {otherArticles.map(a => (
            <RelatedArticleCard key={`internal-${a._id}`} article={a} />
          ))}
          {externalArticles.map(a => (
            <RelatedArticleCard key={`external-${a.id}`} article={a} external />
          ))}
        </div>
      </div>
    </div>
  );
};

export default NewsArticlePage;
