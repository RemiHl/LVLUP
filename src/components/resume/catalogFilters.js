export const filters = {
  platforms: [['4','PC'],['187','PlayStation 5'],['18','PlayStation 4'],['186','Xbox Series'],['1','Xbox One'],['7','Nintendo Switch'],['3','iOS'],['21','Android']],
  genres: [['4','Action'],['3','Aventure'],['5','RPG'],['10','Stratégie'],['14','Simulation'],['1','Course'],['2','Shooter'],['51','Indépendant'],['15','Sport']],
  metacritic: [['75,100','75–100'],['90,100','90–100'],['50,74','50–74'],['0,49','0–49']],
  ordering: [['-added','Popularité'],['-released','Sorties récentes'],['released','Sorties anciennes'],['-metacritic','Metacritic'],['name','Nom A–Z'],['-name','Nom Z–A']],
};
export function readFilters(params) {
  const result = { search: (params.get('search') || '').slice(0,200), page: 1, year: '' };
  for (const [key, options] of Object.entries(filters)) {
    const value = params.get(key);
    result[key] = options.some(([id]) => id === value) ? value : '';
  }
  const year = params.get('year') || '';
  if (/^(19|20)\d{2}$/.test(year)) result.year = year;
  const page = params.get('page') || '';
  if (/^[1-9]\d{0,3}$/.test(page)) result.page = Number(page);
  return result;
}
export function apiParams(state) {
  const params = new URLSearchParams({page_size:'20',page:String(state.page)});
  for (const key of ['search','platforms','genres','metacritic','ordering']) if (state[key]) params.set(key,state[key]);
  if (!state.ordering && !state.search) params.set('ordering','-added');
  if (state.year) params.set('dates',`${state.year}-01-01,${state.year}-12-31`);
  return params;
}
