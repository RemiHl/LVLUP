import { createElement } from 'react';
const allowed = new Set(['p','br','h1','h2','h3','h4','h5','h6','strong','b','em','i','s','ul','ol','li','blockquote','pre','code','hr','div','span']);
const blocked = new Set(['script','style','iframe','object','svg','math','template']);
export default function SafeHtml({html}) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  function render(node, key) {
    if(node.nodeType===3)return node.textContent;
    if(node.nodeType!==1)return null;
    const tag=node.localName;
    if(blocked.has(tag))return null;
    const children=Array.from(node.childNodes).map(render);
    if(!allowed.has(tag))return createElement('span',{key},children);
    return createElement(tag,{key},['br','hr'].includes(tag)?undefined:children);
  }
  return <>{Array.from(doc.body.childNodes).map(render)}</>;
}
