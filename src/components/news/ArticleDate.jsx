import '../../style/ArticleDate.css';

export default function ArticleDate({ value }) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return <time className="article-publication-date" dateTime={date.toISOString()} title="Date de publication">{new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Paris' }).format(date)}</time>;
}
