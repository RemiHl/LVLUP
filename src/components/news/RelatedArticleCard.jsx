import { Link } from 'react-router-dom';
import ArticleDate from './ArticleDate';
import { images } from '../../config/images';

function excerpt(article, external) {
  if (external) return article.contentSnippet || '';
  const doc = new DOMParser().parseFromString(String(article.content || ''), 'text/html');
  doc.querySelectorAll('script, style, iframe, object, svg, math, template').forEach(node => node.remove());
  const text = (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  return text.length > 150 ? `${text.slice(0, 150).trimEnd()}…` : text;
}

export default function RelatedArticleCard({ article, external = false }) {
  return (
    <article className="related-article-card">
      <img className="related-article-image" src={(external ? article.image : article.imageUrl) || images.news}
        alt={article.title} loading="lazy" onError={event => {
          if (event.currentTarget.getAttribute('src') !== images.news) event.currentTarget.src = images.news;
        }} />
      <div className="related-article-body">
        <h3 className="related-article-title">{article.title}</h3>
        <p className="related-article-excerpt">{excerpt(article, external)}</p>
        <div className="related-article-footer">
          {external ? (
            <a href={article.link} target="_blank" rel="noopener noreferrer" className="related-article-link">Lire sur jeuxvideo.com</a>
          ) : (
            <Link to={`/news/${article._id}`} className="related-article-link">Lire l'article complet</Link>
          )}
          <div className="related-article-date">
            {!external && <ArticleDate value={article.createdAt} />}
          </div>
        </div>
      </div>
    </article>
  );
}
