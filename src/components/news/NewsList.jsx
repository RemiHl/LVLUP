import { useState, useEffect } from 'react';
import { fetchNews } from '../services/NewsService';
import NewsCard from './NewsCard';
import '../../style/NewsList.css';
import '../../style/LoadMoreButton.css';

const NewsList = () => {
  const [news, setNews] = useState([]);
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(9);

  useEffect(() => {
    const loadNews = async () => {
      setLoading(true);
      const articles = await fetchNews(selectedPlatform);
      setNews(articles);
      setVisibleCount(6);
      setLoading(false);
    };

    loadNews();
  }, [selectedPlatform]);

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 9);
  };

  return (
    <div className="news-list-container">
      <div className="news-list-header">
        <span className="home-section-kicker">Revue de presse · Source externe</span>
        <h2 id="home-press-title">Dernières actualités Jeuxvideo.com</h2>
        <p className="home-section-intro">Le fil d’actualité de Jeuxvideo.com. Les articles s’ouvrent sur le site source.</p>
      </div>

      {loading ? (
        <p>Chargement des articles...</p>
      ) : news.length > 0 ? (
        <>
          <div className="news-grid">
            {news.slice(0, visibleCount).map((article) => (
              <NewsCard key={article.id} article={article} readMoreLabel="Lire sur Jeuxvideo.com ↗" />
            ))}
          </div>
          {visibleCount < news.length && (
            <div className="load-more-container">
              <button className="load-more-btn" onClick={handleLoadMore}>
                Voir plus
              </button>
            </div>
          )}
        </>
      ) : (
        <p>Aucun article trouvé.</p>
      )}
    </div>
  );
};

export default NewsList;