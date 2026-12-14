import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LvlupNewsCard from '../news/LvlupNewsCard';
import '../../style/LvlupLatestNews.css';

const LvlupLatestNews = () => {
  const [latestArticles, setLatestArticles] = useState([]);

  useEffect(() => {
    const fetchLatestArticles = async () => {
      try {
        const response = await fetch('/api/articles');
        const data = await response.json();
        if (!response.ok || !Array.isArray(data)) throw new Error("Réponse articles invalide");
        const latest = data.slice(0, 3);
        setLatestArticles(latest);
      } catch (error) {
        console.error("Erreur lors de la récupération des derniers articles :", error);
      }
    };

    fetchLatestArticles();
  }, []);

  return (
    <section className="latest-lvlup-news" aria-labelledby="home-editorial-title">
      <div className="editorial-heading">
        <div>
          <span className="home-section-kicker">La rédaction · Contenu original</span>
          <h2 className="section-title" id="home-editorial-title">LVLUP News</h2>
          <p className="home-section-intro">Retrouvez les articles de notre rédaction, publiés sur LvlUp Eight.</p>
        </div>
        <Link to="/lvlup-news">Tous nos articles →</Link>
      </div>
      <div className="cards-container">
        {latestArticles.map(article => (
          <LvlupNewsCard key={article._id} article={article} />
        ))}
      </div>
    </section>
  );
};

export default LvlupLatestNews;