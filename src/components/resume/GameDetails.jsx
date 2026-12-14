import SafeHtml from '../layout/SafeHtml';
import { useParams, useLocation, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { browseGames, getGameDetails, getGameScreenshots } from '../services/GameService';
import { images } from '../../config/images';
import { asList, names, pcRequirements, formatRelease, similarGames } from './gameDetailsData';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import '../../style/GameDetails.css';

function Score({ value }) {
  const valid = typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
  return <span className={`catalog-score ${!valid?'unknown':value>=75?'good':value>=50?'average':'bad'}`}>{valid ? `${value}/100` : 'N/A'}</span>;
}
function Picture({src, alt='', ...props}) {
  return <img {...props} src={src || images.fallback} alt={alt} onError={e=>{if(e.currentTarget.getAttribute('src')!==images.fallback)e.currentTarget.src=images.fallback;}} />;
}
function DetailContent({id, catalogSearch}) {
  const [game,setGame]=useState(null);
  const [status,setStatus]=useState('loading');
  const [gallery,setGallery]=useState({status:'loading',items:[]});
  const [related,setRelated]=useState({status:'loading',items:[]});
  const [retry,setRetry]=useState(0);
  const [open,setOpen]=useState(false);
  const [index,setIndex]=useState(0);
  useEffect(()=>{
    const controller=new AbortController(); const {signal}=controller;
    setStatus('loading');setGallery({status:'loading',items:[]});setRelated({status:'loading',items:[]});setOpen(false);
    getGameDetails(id,signal).then(data=>{
      if(signal.aborted)return;
      if(!data || typeof data.name!=='string')throw new Error('Fiche invalide');
      setGame(data);setStatus('ready');
      const genre=asList(data.genres).find(g=>Number.isInteger(g?.id)&&g.id>0);
      if(!genre){setRelated({status:'ready',items:[]});return;}
      browseGames(new URLSearchParams({genres:String(genre.id),ordering:'-added',page_size:'20'}),signal)
        .then(result=>{if(!signal.aborted)setRelated({status:'ready',items:similarGames(result.results,id)});})
        .catch(()=>{if(!signal.aborted)setRelated({status:'error',items:[]});});
    }).catch(()=>{if(!signal.aborted)setStatus('error');});
    getGameScreenshots(id,signal).then(items=>{if(!signal.aborted)setGallery({status:'ready',items:items.filter(s=>typeof s?.image==='string'&&s.image)});})
      .catch(()=>{if(!signal.aborted)setGallery({status:'error',items:[]});});
    return ()=>controller.abort();
  },[id,retry]);
  const back=<Link className="gd-back" to={`/resume${catalogSearch?`?${catalogSearch}`:''}`}>← Retour à Explorer les jeux</Link>;
  if(status!=='ready')return <main className="game-details gd-page">{back}<div className="gd-panel" role={status==='error'?'alert':'status'}>{status==='error'?<>Impossible de charger ce jeu. <button className="gd-button" onClick={()=>setRetry(n=>n+1)}>Réessayer</button></>:'Chargement de la fiche…'}</div></main>;
  const platforms=names(asList(game.platforms).map(p=>p?.platform));
  const genres=names(game.genres), tags=names(game.tags).slice(0,12);
  const requirements=pcRequirements(game.platforms);
  const hasPC=asList(game.platforms).some(p=>p?.platform?.id===4||p?.platform?.slug==='pc');
  const sections=[['presentation','Présentation'],['galerie','Galerie'],...(hasPC?[['configuration','Configuration PC']]:[]),['similaires','Jeux similaires']];
  return <main className="game-details gd-page">
    {back}
    <header className="gd-hero"><Picture src={game.background_image} className="gd-cover"/><div className="gd-hero-content"><span className="gd-kicker">Explorer les jeux</span><h1>{game.name}</h1><p>{names(game.developers).join(' · ') || 'Développeur non renseigné'} · {game.released?.slice(0,4)||'Année inconnue'}</p><div className="gd-tags">{genres.map((name,i)=><span key={i}>{name}</span>)}</div></div></header>
    <div className="gd-facts"><div className="gd-panel"><span>Metacritic</span><Score value={game.metacritic}/></div><div className="gd-panel"><span>Date de sortie</span><strong>{formatRelease(game.released)}</strong></div><div className="gd-panel"><span>Plateformes</span><strong>{platforms.join(' · ')||'Non renseignées'}</strong></div></div>
    <nav className="gd-nav" aria-label="Sections de la fiche">{sections.map(([key,label])=><button type="button" key={key} onClick={()=>document.getElementById(`gd-${key}`)?.scrollIntoView({block:'start'})}>{label}</button>)}</nav>
    <section id="gd-presentation" className="gd-section gd-panel"><h2>À propos du jeu</h2><div className="gd-overview"><div className="gd-description">{game.description?<SafeHtml html={game.description}/>:<p>{game.description_raw||'Description non disponible.'}</p>}</div><dl className="gd-metadata"><dt>Développeurs</dt><dd>{names(game.developers).join(', ')||'Non renseignés'}</dd><dt>Éditeurs</dt><dd>{names(game.publishers).join(', ')||'Non renseignés'}</dd><dt>Genres</dt><dd>{genres.join(', ')||'Non renseignés'}</dd>{tags.length>0&&<><dt>Tags RAWG</dt><dd className="gd-tags">{tags.map((tag,i)=><span key={i}>{tag}</span>)}</dd></>}</dl></div></section>
    <section id="gd-galerie" className="gd-section"><h2>Galerie de captures</h2>{gallery.status==='loading'?<p role="status">Chargement des captures…</p>:gallery.status==='error'?<p role="status">Galerie temporairement indisponible.</p>:!gallery.items.length?<p>Aucune capture disponible.</p>:<div className="gd-gallery">{gallery.items.map((shot,i)=><button type="button" key={shot.id??i} aria-label={`Agrandir la capture ${i+1}`} onClick={()=>{setIndex(i);setOpen(true);}}><Picture src={shot.image} alt={`${game.name} — capture ${i+1}`} loading="lazy"/></button>)}</div>}</section>
    {hasPC&&<section id="gd-configuration" className="gd-section"><h2>Configuration PC</h2>{requirements.minimum||requirements.recommended?<div className="gd-requirements">{[['minimum','Minimale'],['recommended','Recommandée']].map(([key,label])=><div className="gd-panel" key={key}><h3>{label}</h3>{requirements[key]?<div className="gd-spec"><SafeHtml html={requirements[key]}/></div>:<p>Non renseignée par RAWG.</p>}</div>)}</div>:<p>Configurations PC non renseignées par RAWG.</p>}</section>}
    <section id="gd-similaires" className="gd-section"><h2>Vous pourriez aussi aimer</h2>{related.status==='loading'?<p role="status">Chargement des suggestions…</p>:related.status==='error'?<p>Suggestions temporairement indisponibles.</p>:!related.items.length?<p>Aucune suggestion disponible.</p>:<div className="gd-related">{related.items.map(item=><Link className="gd-related-card" key={item.id} to={`/resume/${item.id}`} state={{catalogSearch}}><Picture src={item.background_image} loading="lazy"/><div><h3>{item.name}</h3><div className="gd-related-meta"><span>{item.released?.slice(0,4)||'Année inconnue'}</span><Score value={item.metacritic}/></div><p>{names(asList(item.platforms).map(p=>p?.platform)).join(' · ')||'Plateformes non renseignées'}</p></div></Link>)}</div>}</section>
    <Lightbox open={open} close={()=>setOpen(false)} index={index} slides={gallery.items.map(shot=>({src:shot.image}))}/>
  </main>;
}
export default function GameDetails(){const {id}=useParams();const {state}=useLocation();return <DetailContent key={id} id={id} catalogSearch={state?.catalogSearch}/>;}
