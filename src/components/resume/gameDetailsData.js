export const asList = value => Array.isArray(value) ? value : [];
export const names = value => asList(value).map(item => item?.name).filter(name => typeof name === 'string' && name.trim());
export function pcRequirements(platforms) {
  const pc = asList(platforms).find(item => item?.platform?.id === 4 || item?.platform?.slug === 'pc');
  const requirements = pc?.requirements;
  return Object.fromEntries(['minimum','recommended'].map(key => [key, typeof requirements?.[key] === 'string' ? requirements[key].trim() : '']));
}
export function formatRelease(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Non renseignée';
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0,10)!==value ? 'Non renseignée' : date.toLocaleDateString('fr-FR',{timeZone:'UTC'});
}
export function similarGames(results, id) {
  const seen = new Set([String(id)]);
  return asList(results).filter(game => {
    if (!game?.id || !game.name || seen.has(String(game.id))) return false;
    seen.add(String(game.id)); return true;
  }).slice(0,6);
}
