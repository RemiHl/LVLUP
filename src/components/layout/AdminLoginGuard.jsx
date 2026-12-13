import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
export default function AdminLoginGuard({children}) {
  const [status,setStatus]=useState(null);
  useEffect(()=>{fetch('/api/admin/session',{cache:'no-store'}).then(r=>setStatus(r.ok)).catch(()=>setStatus(false));},[]);
  if(status===null)return <p>Vérification de la session...</p>;
  return status ? <Navigate to="/admin" replace /> : children;
}
