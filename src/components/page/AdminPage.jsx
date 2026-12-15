import { useState, useEffect } from 'react';
import '../../style/AdminPage.css';
import { useNavigate } from 'react-router-dom';
import RichTextEditor from '../layout/RichTextEditor';

const AdminPage = () => {
  const navigate = useNavigate();

  const [authorized,setAuthorized]=useState(false);
  const [error,setError]=useState('');
  useEffect(()=>{fetch('/api/admin/session',{cache:'no-store'}).then(r=>{if(r.ok)setAuthorized(true);else navigate('/admin-login');}).catch(()=>navigate('/admin-login'));},[navigate]);

  const [editingId, setEditingId] = useState(null);
  const [editorVersion, setEditorVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('all');
  const [articles, setArticles] = useState([]);
  const [formData, setFormData] = useState({
    type: 'news', weekStart: '', weekEnd: '',
    title: '',
    content: '',
    imageUrl: '',
    redirectUrl: '',
  });



  const fetchArticles = async () => {
    try {
      const res = await fetch('/api/articles/admin', {cache:'no-store'});
      const data = await res.json();
      if (!res.ok || !Array.isArray(data)) throw new Error("Impossible de charger les articles");
      setArticles(data);
    } catch (err) {
      console.error('Erreur lors de la récupération :', err);
    }
  };

  useEffect(() => {
    if (authorized) fetchArticles();
  }, [authorized]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ type:'news', weekStart:'', weekEnd:'', title: '', content: '', imageUrl: '', redirectUrl: '' });
    setEditorVersion(v => v + 1);
  };
  const handleEdit = (article) => {
    setError(''); setSuccess('');
    setEditingId(article._id);
    setFormData({ type:article.type || 'news', weekStart:article.weekStart || '', weekEnd:article.weekEnd || '', title: article.title || '', content: article.content || '', imageUrl: article.imageUrl || '', redirectUrl: article.redirectUrl || '' });
    setEditorVersion(v => v + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError(''); setSuccess('');
    try {
      const res = await fetch(editingId ? `/api/articles/${editingId}` : '/api/articles', {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (res.status === 401) { navigate('/admin-login'); return; }
      if (!res.ok) {
        throw new Error((await res.json().catch(() => ({}))).message || 'Échec de l’enregistrement');
      }

      const newArticle = await res.json();
      setArticles(prev => editingId ? prev.map(a => a._id === editingId ? newArticle : a) : [newArticle, ...prev]);
      setSuccess(editingId ? 'Article modifié.' : 'Article publié.');
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  };

  const handleDelete = async (id) => {
    if (busy) return;
    if (!window.confirm("Confirmer la suppression de cet article ?")) return;
    setBusy(true); setError(''); setSuccess('');
    try {
      const res = await fetch(`/api/articles/${id}`, {
        method: 'DELETE',
        headers: {
        },
      });

      if (res.status === 401) { navigate('/admin-login'); return; }
      if (!res.ok) {
        throw new Error('Échec de la suppression de l’article');
      }

      setArticles(prev => prev.filter(article => article._id !== id));
      if (editingId === id) resetForm();
      setSuccess("Article supprimé.");
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  };

  const handleLogout = async () => {
    try {const res=await fetch('/api/admin/logout',{method:'POST'});if(!res.ok)throw new Error('Déconnexion impossible');navigate('/admin-login');}catch(err){setError(err.message);}
  };
  if (!authorized) return <p>Vérification de la session...</p>;

  return (
    <div className="admin-page">
      <h1>🔧 Administration LVLUP</h1>
      {error && <p role="alert">{error}</p>}
      {success && <p role="status">{success}</p>}
      <button className="logout-btn" onClick={handleLogout}>🚪 Se déconnecter</button>

      <form className="article-form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Modifier l’article" : "Créer un article"}</h2>
        <fieldset disabled={busy} className="article-fields">
        <label>Type de publication <select name="type" value={formData.type} onChange={handleChange}><option value="news">LVLUP News</option><option value="weekly">Résumé de la semaine</option></select></label>
        {formData.type === 'weekly' && <><label>Début (lundi) <input type="date" name="weekStart" value={formData.weekStart} onChange={handleChange} required /></label><label>Fin (dimanche) <input type="date" name="weekEnd" value={formData.weekEnd} onChange={handleChange} required /></label></>}
        <input type="text" name="title" placeholder="Titre" value={formData.title} onChange={handleChange} required />
        <RichTextEditor
          key={editorVersion}
          content={formData.content}
          onChange={(html) =>
            setFormData((prev) => ({ ...prev, content: html }))
          }
        />
        <input type="text" name="imageUrl" placeholder="URL de l'image" value={formData.imageUrl} onChange={handleChange} />
        <input type="text" name="redirectUrl" placeholder="Lien de redirection" value={formData.redirectUrl} onChange={handleChange} />
        <div className="article-actions"><button type="submit">{busy ? "Enregistrement…" : editingId ? "Enregistrer les modifications" : "Créer l’article"}</button>
        {editingId && <button type="button" onClick={resetForm}>Annuler</button>}</div>
        </fieldset>
      </form>

      <h2>Publications existantes</h2>
      <label>Filtrer <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Toutes</option><option value="news">Articles</option><option value="weekly">Résumés</option></select></label>
      <ul className="article-list">
        {articles.filter(a=>filter==='all' || (a.type || 'news')===filter).map(article => (
          article && article.content && (
            <li key={article._id}>
              <div className="article-item">
                <div>
                  <strong>{article.title}</strong>{article.type === 'weekly' && <span> · Résumé ({article.weekStart} — {article.weekEnd})</span>} – {article.content.slice(0, 50)}...
                </div>
                <div className="article-actions">
                <button className="edit-btn" disabled={busy} onClick={() => handleEdit(article)}>Modifier</button>
                <button className="delete-btn" disabled={busy} onClick={() => handleDelete(article._id)}>🗑️ Supprimer</button>
                </div>
              </div>
            </li>
          )
        ))}
      </ul>
    </div>
  );
};

export default AdminPage;