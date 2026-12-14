import { images } from '../../config/images';
import { useEffect, useState } from "react";
import { getUpcomingGames } from "../services/GameService";
import NewsCard from "../news/NewsCard";
import "../../style/ReleasesPage.css";

const ReleasesPage = () => {
  const [games, setGames] = useState([]);

  useEffect(() => {
    const fetchUpcoming = async () => {
      try {
        const data = await getUpcomingGames();
        setGames(data);
      } catch (error) {
        console.error("Erreur lors du chargement des sorties à venir:", error);
      }
    };

    fetchUpcoming();
  }, []);

  return (
    <div className="releases-page">
      <header className="editorial-page-heading">
        <span className="editorial-page-kicker">Calendrier gaming</span>
        <h1>Les sorties à venir</h1>
        <p>Découvrez les prochains jeux vidéo et leurs plateformes.</p>
      </header>
      <div className="releases-grid">
        {games.length === 0 ? (
          <p>Aucune sortie prévue trouvée.</p>
        ) : (
          games.map((game) => {
            const article = {
              title: game.name,
              image: game.background_image || images.fallback,
              link: `/resume/${game.id}`,
              publishDate: game.released || new Date(),
              contentSnippet: `Plateformes : ${game.platforms?.map(p => p.platform.name).join(", ") || "Inconnue"}`,
              platform: "rawg"
            };
            return <NewsCard key={game.id} article={article} readMoreLabel="Découvrir le jeu" />;
          })
        )}
      </div>
    </div>
  );
};

export default ReleasesPage;