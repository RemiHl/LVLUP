import SafeHtml from '../layout/SafeHtml';
import { useParams, useLocation, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getGameDetails, getGameScreenshots } from "../services/GameService";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import "../../style/GameDetails.css";

const GameDetails = () => {
  const { id } = useParams();
  const { state } = useLocation();
  const [game, setGame] = useState(null);
  const [screenshots, setScreenshots] = useState([]);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const data = await getGameDetails(id);
        setGame(data);
        const shots = await getGameScreenshots(id);
        setScreenshots(shots);
      } catch (error) {
        console.error("Erreur lors du chargement des détails du jeu :", error);
      }
    };

    fetchDetails();
  }, [id]);

  if (!game) return <p>Chargement des infos du jeu...</p>;

  const formatDate = (dateString) => {
    const options = { day: "2-digit", month: "2-digit", year: "numeric" };
    return new Date(dateString).toLocaleDateString("fr-FR", options);
  };

  return (
    <div className="game-details">
      <Link to={`/resume${state?.catalogSearch ? `?${state.catalogSearch}` : ""}`}>← Retour à Explorer les jeux</Link>
      <h1>{game.name}</h1>
      <img src={game.background_image} alt={game.name} className="main-image" />
      <div><SafeHtml html={game.description} /></div>

      <div className="game-info">
        <span className="badge release-date">📅 {formatDate(game.released)}</span>
        <span className="badge platforms">🎮 {game.platforms.map(p => p.platform.name).join(", ")}</span>
        {game.metacritic && (
          <span className={`badge metacritic ${getMetacriticClass(game.metacritic)}`}>
            ⭐ Metacritic: {game.metacritic}
          </span>
        )}
      </div>

      <h2>Screenshots</h2>
      <div className="screenshot-grid">
        {screenshots.map((shot, idx) => (
          <img
            key={shot.id}
            src={shot.image}
            alt="Screenshot"
            onClick={() => {
              setIndex(idx);
              setOpen(true);
            }}
            style={{ cursor: 'pointer' }}
          />
        ))}
      </div>

      <Lightbox
        open={open}
        close={() => setOpen(false)}
        index={index}
        slides={screenshots.map(shot => ({ src: shot.image }))}
      />
    </div>
  );
};

function getMetacriticClass(score) {
  if (score >= 75) return "good";
  if (score >= 50) return "average";
  return "bad";
}

export default GameDetails;
