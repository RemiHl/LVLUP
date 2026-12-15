import ArticleDate from "../news/ArticleDate";
import SafeHtml from '../layout/SafeHtml';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../../style/LvlupNewsPage.css';

const LvlupNewsPage = () => {
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await fetch('/api/articles');
        const data = await response.json();
        if (!response.ok || !Array.isArray(data)) throw new Error("Réponse articles invalide");
        setArticles(data);
      } catch (error) {
        console.error('Erreur lors de la récupération des articles :', error);
      }
    };

    fetchArticles();
  }, []);

  return (
    <div className="lvlup-news-page">
      <header className="editorial-page-heading">
        <span className="editorial-page-kicker">La rédaction · Contenu original</span>
        <h1 className="lvlup-news-title">LVLUP News</h1>
        <p>Retrouvez les articles rédigés par notre rédaction.</p>
      </header>
      <div className="lvlup-news-list">
        {articles.map(article => (
          <div className="lvlup-news-card" key={article._id}>
            {article.imageUrl && (
              <img
                src={article.imageUrl}
                alt={article.title}
                className="lvlup-news-image"
              />
            )}
            <h2 className="lvlup-news-card-title">{article.title}</h2>
            <div
              className="lvlup-news-card-content"
              ><SafeHtml html={`${article.content.slice(0, 150)}...`} /></div>
            <Link
              to={`/news/${article._id}`}
              className="lvlup-news-card-link"
            >
              Lire l'article complet
            </Link>
            <ArticleDate value={article.createdAt} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default LvlupNewsPage;