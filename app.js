const TOPICS=['Заметки','Истории','Наука','Культура','Технологии','Разное'];
const KEY='paper_articles_v1';const THEME_KEY='paper_theme';let articles=[],topic='all',onlyDrafts=false,desc=true;
const $=s=>document.querySelector(s);
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&','<':'<','>':'>','"':'"',"'":'&#39;'}[c]));
function load(){try{const saved=JSON.parse(localStorage.getItem(KEY));if(!Array.isArray(saved))return [];return saved}catch(e){return []}}
function save(){localStorage.setItem(KEY,JSON.stringify(articles))}
function render(){
 const list=articles.filter(a=>onlyDrafts?a.status==='draft':a.status!=='draft').filter(a=>topic==='all'||a.topic===topic).filter(a=>{
  const q=$('#query').value.trim().toLowerCase();
  if(!q)return true;
  return [a.title,a.excerpt,a.body,(a.tags||[]).join(' ')].join(' ').toLowerCase().includes(q);
 }).sort((a,b)=>desc?(b.id>a.id?1:-1):(a.id>b.id?1:-1));
 $('#grid').innerHTML=list.map((a,i)=>{
  const colors=['','feature','lav','peach','blue','darkcard'];
  const cls=colors[i%colors.length];
  return `<article class="card ${cls}" data-id="${esc(a.id)}"><div class="card-top"><span class="card-topic">${esc(a.topic)}</span><span class="number">P. ${String(i+1).padStart(2,'0')}</span></div><h3>${esc(a.title)}</h3><p>${esc(a.excerpt||'')}</p><div class="card-bottom"><div class="tags">${(a.tags||[]).slice(0,3).map(t=>`<span class="tag">#${esc(t)}</span>`).join('')}</div><span class="arrow">↗</span></div>${a.status==='draft'?'<span class="draft">ЧЕРНОВИК</span>':''}</article>`;
 }).join('');
 $('#empty').hidden=list.length>0;
 $('#all-count').textContent=articles.filter(a=>a.status!=='draft').length;
 $('#draft-count').textContent=articles.filter(a=>a.status==='draft').length;
 $('#total').textContent=list.length+' МАТЕРИАЛОВ';
 $('#heading').textContent=onlyDrafts?'Черновики ↘':topic==='all'?'Все материалы ↘':topic+' ↘';
 document.querySelectorAll('.card').forEach(c=>c.onclick=()=>openReader(c.dataset.id));
}
function openReader(id){
 const a=articles.find(x=>x.id===id);if(!a)return;
 let body=(a.body||'').replace(/\[\[img:(\d+)\]\]/g,(_,i)=>a.images&&a.images[i]?`<figure class="article-inline-image"><img src="${esc(a.images[i])}" alt=""></figure>`:'');
 body=body.replace(/^### (.+)$/gm,'<h3>$1</h3>').replace(/^## (.+)$/gm,'<h2>$1</h2>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\n\n/g,'</p><p>').replace(/\n/g,'<br>');
 $('#reader-content').innerHTML=`<div class="reader-meta">${esc(a.topic)} · ${esc(a.status)}</div><h1>${esc(a.title)}</h1><p class="reader-excerpt">${esc(a.excerpt||'')}</p><div class="reader-tags">${(a.tags||[]).map(t=>`<span class="tag">#${esc(t)}</span>`).join('')}</div><div class="reader-body"><p>${body}</p></div>${a.source?`<a class="reader-source" href="${esc(a.source)}" target="_blank" rel="noopener">Источник ↗</a>`:''}<div class="form-actions" style="margin-top:24px"><button type="button" class="dark" id="edit-from-reader">Редактировать</button></div>`;
 $('#reader').hidden=false;document.body.style.overflow='hidden';
 $('#edit-from-reader').onclick=()=>{closeReader();editor(id)};
}
function closeReader(){$('#reader').hidden=true;document.body.style.overflow=''}
function editor(id){
 const a=id?articles.find(x=>x.id===id):null;
 $('#form-title').textContent=a?'Редактировать':'Новая статья';
 $('#id').value=a?.id||'';$('#title').value=a?.title||'';$('#excerpt').value=a?.excerpt||'';$('#topic').value=a?.topic||TOPICS[0];$('#status').value=a?.status||'published';$('#tags').value=(a?.tags||[]).join(', ');$('#body').value=a?.body||'';$('#source').value=a?.source||'';
 $('#delete').hidden=!a;$('#modal').hidden=false;document.body.style.overflow='hidden';
}
function closeEditor(){$('#modal').hidden=true;document.body.style.overflow=''}
$('#add').onclick=()=>editor();$('#empty-add').onclick=()=>editor();$('#close').onclick=$('#cancel').onclick=closeEditor;$('#reader-close').onclick=closeReader;
$('#form').onsubmit=e=>{
 e.preventDefault();const id=$('#id').value||'p-'+Date.now().toString(36);
 const item={id,title:$('#title').value.trim(),excerpt:$('#excerpt').value.trim(),topic:$('#topic').value,status:$('#status').value,tags:$('#tags').value.split(',').map(x=>x.trim()).filter(Boolean),body:$('#body').value,source:$('#source').value.trim()};
 const i=articles.findIndex(a=>a.id===id);if(i<0)articles.unshift(item);else articles[i]=item;save();closeEditor();render();
};
$('#delete').onclick=()=>{if(confirm('Удалить материал?')){articles=articles.filter(a=>a.id!==$('#id').value);save();closeEditor();render()}};
$('#drafts').onclick=()=>{onlyDrafts=!onlyDrafts;topic='all';render()};
$('[data-topic=all]').onclick=()=>{topic='all';onlyDrafts=false;render()};
$('#query').oninput=render;$('#search-toggle').onclick=()=>$('#query').focus();
$('#sort').onclick=()=>{desc=!desc;$('#sort').textContent=desc?'СНАЧАЛА НОВЫЕ ↓':'СНАЧАЛА СТАРЫЕ ↑';render()};
$('#export').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(articles,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='paper-articles.json';a.click();URL.revokeObjectURL(u)};
$('#import').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d))throw Error();articles=d;save();render()}catch(err){alert('Неверный JSON-файл')}e.target.value=''};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeEditor();closeReader()}});
$('#modal').onclick=e=>{if(e.target===$('#modal'))closeEditor()};$('#reader').onclick=e=>{if(e.target===$('#reader'))closeReader()};
// topics
const topicsNav=$('#topics');TOPICS.forEach(t=>{const b=document.createElement('button');b.className='nav';b.textContent='· '+t;b.onclick=()=>{topic=t;onlyDrafts=false;render()};topicsNav.appendChild(b)});
const topicSelect=$('#topic');TOPICS.forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=t;topicSelect.appendChild(o)});
articles=load();render();
function setTheme(theme){document.documentElement.dataset.theme=theme;localStorage.setItem(THEME_KEY,theme);const dark=theme==='dark';$('#theme-toggle').textContent=dark?'☀':'☾';$('#theme-toggle').title=dark?'Светлая тема':'Тёмная тема';$('#theme-toggle').setAttribute('aria-label',dark?'Включить светлую тему':'Включить тёмную тему');document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#161815':'#f6f3ec')}
setTheme(localStorage.getItem(THEME_KEY)||'light');
$('#theme-toggle').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
