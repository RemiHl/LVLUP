const BASE_URL = "/api/rawg";

export const searchGames = async (query) => {
  const response = await fetch(`${BASE_URL}/games?search=${encodeURIComponent(query)}`);
  if (!response.ok) throw new Error("Erreur lors de la recherche de jeux.");
  const data = await response.json();
  return data.results;
};

export async function browseGames(params, signal) {
  const response = await fetch(`${BASE_URL}/games?${params}`, { signal });
  if (!response.ok) throw new Error("Catalogue indisponible");
  const data = await response.json();
  if (!Array.isArray(data.results)) throw new Error("Réponse invalide");
  return data;
}

export const getGameDetails = async (id, signal) => {
  const response = await fetch(`${BASE_URL}/games/${id}`, { signal });
  if (!response.ok) throw new Error("Erreur lors de la récupération des détails.");
  return await response.json();
};

export const getGameScreenshots = async (id, signal) => {
  const response = await fetch(`${BASE_URL}/games/${id}/screenshots`, { signal });
  if (!response.ok) throw new Error("Erreur lors de la récupération des screenshots.");
  const data = await response.json();
  if (!Array.isArray(data.results)) throw new Error("Galerie invalide");
  return data.results;
};

export async function getUpcomingGames() {
  const today = new Date().toISOString().split('T')[0];
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 10);
  const endDate = nextMonth.toISOString().split('T')[0];

  const url = `/api/rawg/games?dates=${today},${endDate}&ordering=released&page_size=20`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Erreur API RAWG");

    const data = await response.json();
    return data.results;
  } catch (error) {
    console.error("Erreur lors de la récupération des sorties à venir :", error);
    return [];
  }
}