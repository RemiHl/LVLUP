import ArticleDate from "./ArticleDate";
import SafeHtml from '../layout/SafeHtml';
import { Link } from 'react-router-dom';
import '../../style/LvlupNewsCard.css';

const LvlupNewsCard = ({ article, small }) => {
  return (
    <div className={`lvlup-news-card ${small ? 'small-card' : ''}`}>
      {article.imageUrl && (
        <img
          src={article.imageUrl}
          alt={article.title}
          className={`lvlup-news-image ${small ? 'small-image' : ''}`}
        />
      )}
      <div className="lvlup-news-content">
        <h3 className="lvlup-news-title">{article.title}</h3>
        <div
          className="lvlup-news-snippet"
          ><SafeHtml html={`${article.content.slice(0, 120)}...`} /></div>
        <Link to={`/news/${article._id}`} className="lvlup-news-link">
          Lire l'article complet
        </Link>
            <ArticleDate value={article.createdAt} />
      </div>
    </div>
  );
};

export default LvlupNewsCard;