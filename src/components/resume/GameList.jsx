import { useEffect, useState } from "react";
import { searchGames } from "../services/GameService";
import { images } from "../../config/images";
import { Link } from "react-router-dom";
import "../../style/GameList.css"; 

const GameList = () => {
  const [games, setGames] = useState([]);
  const [status, setStatus] = useState("loading");
  const [searchTerm, setSearchTerm] = useState(""); 

  useEffect(() => {
    let active = true;
    const fetchGames = async () => {
      setStatus("loading");
      try {
        const results = await searchGames(searchTerm);
        if (!Array.isArray(results)) throw new Error("Réponse invalide");
        if (active) { setGames(results); setStatus("ready"); }
      } catch (error) {
        if (active) setStatus("error");
        console.error("Erreur lors du chargement des jeux :", error);
      }
    };

    fetchGames();
    return () => { active = false; };
  }, [searchTerm]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const term = e.target.elements.search.value;
    if (term.trim() !== "") setSearchTerm(term);
  };

  return (
    <div className="game-list-container">
      <h2>Rechercher un jeu</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" name="search" aria-label="Nom du jeu" placeholder="Nom du jeu..." />
        <button type="submit">Rechercher</button>
      </form>

      {status === "loading" && <p role="status">Chargement des jeux…</p>}
      {status === "error" && <p role="alert">Les jeux sont temporairement indisponibles.</p>}
      {status === "ready" && !games.length && <p>Aucun jeu trouvé.</p>}
      <div className="game-grid">
        {games.map((game) => (
          <Link to={`/resume/${game.id}`} key={game.id} className="game-card">
            <img loading="lazy" src={game.background_image || images.fallback} alt={game.name} />
            <h3>{game.name}</h3>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default GameList;