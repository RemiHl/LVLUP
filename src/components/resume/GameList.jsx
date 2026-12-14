import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { browseGames } from '../services/GameService';
import { images } from '../../config/images';
import { filters, readFilters, apiParams } from './catalogFilters';
import '../../style/GameList.css';

const years = Array.from({length: new Date().getFullYear()-1970+3}, (_,i) => String(new Date().getFullYear()+2-i));
const labels = {platforms:'Plateforme',genres:'Genre',year:'Année',metacritic:'Metacritic',ordering:'Trier par'};
const options = {...filters,year:years.map(y=>[y,y])};

export default function GameList() {
  const [params,setParams] = useSearchParams();
  const state = readFilters(params);
  const [draft,setDraft] = useState(state.search);
  const [result,setResult] = useState({results:[]});
  const [status,setStatus] = useState('loading');
  const [retry,setRetry] = useState(0);
  const request = apiParams(state).toString();
  useEffect(()=>{setDraft(state.search);},[state.search]);
  useEffect(()=>{
    const term = draft.trim();
    if(term===state.search) return;
    const timer=setTimeout(()=>setParams(previous=>{const next=new URLSearchParams(previous); if(term) next.set('search',term); else next.delete('search'); next.delete('page'); return next;},{replace:true}),450);
    return ()=>clearTimeout(timer);
  },[draft,state.search,setParams]);
  useEffect(()=>{
    const controller=new AbortController();
    setStatus('loading');
    browseGames(request,controller.signal).then(data=>{if(!controller.signal.aborted){setResult(data);setStatus('ready');}}).catch(()=>{if(!controller.signal.aborted)setStatus('error');});
    return ()=>controller.abort();
  },[request,retry]);
  function update(key,value){
    const next=new URLSearchParams(params);
    if(value && !(key==='page' && value===1)) next.set(key,String(value)); else next.delete(key);
    if(key!=='page')next.delete('page');
    setParams(next);
  }
  return <section className="game-list-container catalog">
    <h1>🔎 Explorer les jeux</h1><p className="catalog-intro">Découvrez votre prochain jeu vidéo.</p>
    <form className="catalog-search" onSubmit={e=>{e.preventDefault();update('search',draft.trim());}}>
      <input type="text" maxLength={200} value={draft} onChange={e=>setDraft(e.target.value)} aria-label="Nom du jeu" placeholder="Rechercher un jeu…" />
      <button type="submit">Rechercher</button>
    </form>
    <div className="catalog-filters">{Object.entries(labels).map(([key,label])=><label key={key}>{label}<select value={state[key]} onChange={e=>update(key,e.target.value)}><option value="">{key==='ordering'?'Par défaut':'Tous'}</option>{options[key].map(([value,name])=><option key={value} value={value}>{name}</option>)}</select></label>)}<button type="button" onClick={()=>{setDraft('');setParams({});}}>Réinitialiser</button></div>
    {status==='loading' && <><p role="status">Chargement des jeux…</p><div className="game-grid" aria-hidden="true">{Array.from({length:8},(_,i)=><div key={i} className="catalog-skeleton" />)}</div></>}
    {status==='error' && <p role="alert">Les jeux sont temporairement indisponibles. <button onClick={()=>setRetry(n=>n+1)}>Réessayer</button></p>}
    {status==='ready' && <><p role="status">{Number.isFinite(result.count)?`${result.count.toLocaleString('fr-FR')} jeux · `:''}Page {state.page}</p>
      {!result.results.length && <p>Aucun jeu trouvé. Essayez de modifier les filtres.</p>}
      <div className="game-grid">{result.results.map(game=>{const score=game.metacritic; const platforms=(game.platforms||[]).map(p=>p.platform?.name).filter(Boolean);return <Link key={game.id} to={`/resume/${game.id}`} state={{catalogSearch:params.toString()}} className="game-card">
        <img loading="lazy" src={game.background_image||images.fallback} alt="" />
        <div className="catalog-card-body"><div className="catalog-meta"><span>{game.released?.slice(0,4)||'Année inconnue'}</span><span className={`catalog-score ${score==null?'unknown':score>=75?'good':score>=50?'average':'bad'}`}>Metacritic : {score??'N/A'}</span></div><h3>{game.name}</h3><p>{(game.genres||[]).map(g=>g.name).join(' · ')}</p><p className="catalog-platforms">{platforms.join(' · ')||'Plateformes non renseignées'}</p><span className="catalog-link">Découvrir le jeu →</span></div>
      </Link>;})}</div>
      <nav className="catalog-pagination" aria-label="Pagination"><button disabled={state.page<=1} onClick={()=>update('page',state.page-1)}>Précédent</button><span>Page {state.page}</span><button disabled={result.hasNext!==true||state.page>=9999} onClick={()=>update('page',state.page+1)}>Suivant</button></nav>
    </>}
  </section>;
}
