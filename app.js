const TOPICS=['Заметки','Истории','Наука','Культура','Технологии','Разное'];
let SEED=[];

async function loadSeed(){
  try{
    const r=await fetch('./articles-seed.json',{cache:'no-store'});
    if(r.ok){
      const data=await r.json();
      if(Array.isArray(data)&&data.length){SEED=data;}
    }
  }catch(e){console.warn('seed load failed',e)}
}
const KEY='paper_articles_v1';const THEME_KEY='paper_theme';let articles=[],topic='all',onlyDrafts=false,desc=true;
const $=s=>document.querySelector(s);
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function load(){try{const saved=JSON.parse(localStorage.getItem(KEY));if(!Array.isArray(saved))return SEED.slice();const replaced=new Set(SEED.map(a=>a.id));const existing=saved.filter(a=>!replaced.has(a.id));const known=new Set(existing.map(a=>a.id));return [...SEED.filter(a=>!known.has(a.id)),...existing]}catch(e){return SEED.slice()}}
function save(){localStorage.setItem(KEY,JSON.stringify(articles))}
function render(){
 const drafts=articles.filter(a=>a.status==='draft');$('#all-count').textContent=articles.length;$('#draft-count').textContent=drafts.length;$('#total').textContent=articles.length+' МАТЕРИАЛОВ';
 const counts={};articles.forEach(a=>counts[a.topic]=(counts[a.topic]||0)+1);
 $('#topics').innerHTML=TOPICS.map(t=>'<button class="nav '+(topic===t?'active':'')+'" data-topic="'+esc(t)+'">◦ '+esc(t)+' <i>'+(counts[t]||0)+'</i></button>').join('');
 $('#topics').querySelectorAll('button').forEach(b=>b.onclick=()=>{topic=b.dataset.topic;onlyDrafts=false;render()});
 $('[data-topic=all]').classList.toggle('active',topic==='all'&&!onlyDrafts);$('#drafts').classList.toggle('active',onlyDrafts);
 $('#heading').textContent=(onlyDrafts?'Черновики':topic==='all'?'Все материалы':topic)+' ↘';
 const q=$('#query').value.toLowerCase().trim();
 const list=articles.filter(a=>(topic==='all'||a.topic===topic)&&(!onlyDrafts||a.status==='draft')&&(!q||[a.title,a.excerpt,a.body,a.topic,...a.tags].join(' ').toLowerCase().includes(q)));
 list.sort((a,b)=>desc?b.id.localeCompare(a.id):a.id.localeCompare(b.id));
 $('#filter').innerHTML=(q||onlyDrafts||topic!=='all'?'Фильтр активен':'')+' <button id="clear">Сбросить ×</button>';
 $('#clear').onclick=()=>{$('#query').value='';topic='all';onlyDrafts=false;render()};
 $('#grid').innerHTML=list.map((a,i)=>card(a,i)).join('');$('#grid').hidden=!list.length;$('#empty').hidden=!!list.length;
 $('#grid').querySelectorAll('.card').forEach(c=>c.onclick=()=>open(c.dataset.id));
}
function card(a,i){
 const tone=['feature','','lav','peach','blue','darkcard'][i%6];
 return '<article class="card '+tone+'" data-id="'+esc(a.id)+'"><div class="card-top"><span class="card-topic">'+esc(a.topic)+'</span><span class="number">P. '+String(i+1).padStart(2,'0')+'</span></div><h3>'+esc(a.title)+'</h3><p>'+esc(a.excerpt)+'</p><div class="card-bottom"><div class="tags">'+(a.tags||[]).map(t=>'<span class="tag">#'+esc(t)+'</span>').join('')+'</div><span class="arrow">↗</span></div>'+(a.status==='draft'?'<span class="draft">черновик</span>':'')+'</article>';
}
function open(id){const a=articles.find(x=>x.id===id);if(!a)return;const body=md(a.body||'');const imgs=(a.images||[]).map((src,i)=>'<figure class="article-inline-image"><img src="'+esc(src)+'" alt="" loading="lazy"></figure>').join('');$('#reader-content').innerHTML='<small class="reader-meta">'+esc(a.topic)+' · '+esc(a.id)+'</small><h1>'+esc(a.title)+'</h1><p class="reader-excerpt">'+esc(a.excerpt)+'</p><div class="reader-tags">'+(a.tags||[]).map(t=>'<span class="tag">#'+esc(t)+'</span>').join('')+'</div><div class="reader-body">'+body.replace(/\[\[img:(\d+)\]\]/g,(_,n)=>(a.images&&a.images[n]?'<figure class="article-inline-image"><img src="'+esc(a.images[n])+'" alt="" loading="lazy"></figure>':''))+'</div>'+(a.source?'<a class="reader-source" href="'+esc(a.source)+'" target="_blank" rel="noopener">Источник →</a>':'')+'<div style="margin-top:28px"><button class="dark" id="edit-open">Редактировать</button></div>';$('#reader').hidden=false;document.body.style.overflow='hidden';$('#edit-open').onclick=()=>{closeReader();editor(a.id)}};
function md(t){return t.replace(/^### (.*)$/gm,'<h3>$1</h3>').replace(/^## (.*)$/gm,'<h2>$1</h2>').replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/^> (.*)$/gm,'<blockquote>$1</blockquote>').replace(/\n\n/g,'</p><p>').replace(/\n/g,'<br>').replace(/^/,'<p>').replace(/$/,'</p>')}
function closeReader(){$('#reader').hidden=true;document.body.style.overflow=''}
function editor(id){
 const a=id?articles.find(x=>x.id===id):null;
 $('#form-title').textContent=a?'Редактировать':'Новая статья';
 $('#id').value=a?a.id:'';$('#title').value=a?a.title:'';$('#excerpt').value=a?a.excerpt:'';$('#topic').innerHTML=TOPICS.map(t=>'<option '+(a&&a.topic===t?'selected':'')+'>'+t+'</option>').join('');
 $('#status').value=a?a.status:'published';$('#tags').value=a?(a.tags||[]).join(', '):'';$('#body').value=a?a.body:'';$('#source').value=a?a.source||'':'';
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
loadSeed().finally(()=>{articles=load();render();});
function setTheme(theme){document.documentElement.dataset.theme=theme;localStorage.setItem(THEME_KEY,theme);const dark=theme==='dark';$('#theme-toggle').textContent=dark?'☀':'☾';$('#theme-toggle').title=dark?'Светлая тема':'Тёмная тема';$('#theme-toggle').setAttribute('aria-label',dark?'Включить светлую тему':'Включить тёмную тему');document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#161815':'#f6f3ec')}
setTheme(localStorage.getItem(THEME_KEY)||'light');
$('#theme-toggle').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
