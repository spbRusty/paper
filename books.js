const TOC=[
["Часть I · Осознание ума",1,36,["Моя травма","Трудности","Как стать врачом","Отпусти банан","Что такое осознанность?","Осознание позиции жертвы","Чем тревога не является","Тревога — не чувство","Моя поездка на ЛСД","Сознательное и бессознательное","Неподвижность: состояние оцепенения","Проблемы в наших тканях","Эго","Склонность замечать угрозы","Навязчивая потребность думать","Тревоги-ниндзя","Сила осознанности","Где ты находишься?","Запрограммированы на беспокойство","Превращая неопределённость в определённость","Ты сильнее, чем думаешь","Цикл чувства и мысли","Осознанность даёт выбор","Семья и лжец","Проблема убеждений или проблема веры?","Цикл тревоги и тревожного возбуждения","Ты — не твои мысли","Сила убеждения","Осознанность вместо автопилота","В режиме выживания мы теряем способность мыслить","В твоей лодке пробоина","Тело сильнее разума","О тревожном возбуждении в теле","Намерение и его сила","Нельзя выбраться из проблемы чувств одними мыслями","Когда телу небезопасно, мы уходим в разум"]],
["Часть II · Осознание тела",37,72,["Источник боли: пробуждение тигра","Два вида тревожного возбуждения","Источник фонового тревожного возбуждения","Как фоновое возбуждение укореняется в теле","Самолёт падает или можно перекусить?","Заделай пробоину в лодке","Тревожное возбуждение — новая тревога","Леди с тунцом","Когда объяснения не помогают","Фоновое и ситуативное возбуждение","Вегетативная нервная система: двигатель бессознательного возбуждения","Сафари: как работает система тревоги в жизни","Потенциация: углубление колеи","Морское чудовище","Сначала сердце, потом мозг","Назначение тревожного возбуждения","Тёмная ночь души","Почувствуй, чтобы исцелиться","Тело помнит всё","Что вызывает тревогу: A.L.A.R.M.S.","Послание не виновато","Об интеграции","Ассоциация с диссоциацией","Эффект диссоциации","Озарения, полученные благодаря МДМА","Когда небезопасно чувствовать себя в безопасности","Ожидание неприятностей","Безопасно ли мне в эту минуту?","Найди своё фоновое возбуждение","Как ощущается «тревога» в теле","Нельзя изменить то, чего не видишь: следи за крючком","Ощущение без объяснения","Изменение восприятия боли","А что, если ты сам от себя убегаешь?","Создание безопасного места","Тревога блокирует связь"]],
["Часть III · Осознание себя",73,108,["Выживание или связь","ABCDE","Осознанность даёт выбор","Тело и дыхание разрывают порочный круг","Твои мысли — сирены","Связь и сострадание вытесняют страх","Дисциплина вместо отвлечения","Давай потренируем нашу азбуку","Осознанность эго","Эго и злоупотребление властью","Невинность","Связь со своим внутренним ребёнком","Уловки эго, которые разрывают связь (JABS)","Уловка эго: самоосуждение","Уловка эго: отказ от себя","Уловка эго: самообвинение и стыд","Уловка эго: позиция жертвы","Уловка эго: защитное отчуждение","Уловка эго: неспособность принимать","Измени фокус внимания","Уловка эго: сопротивление и регресс","Уловка эго: навязчивое мышление","Тело, застывшее в прошлом","Новая настройка по умолчанию","Вернись в тело настоящего момента","Система социального взаимодействия","Как включить систему социального взаимодействия","Привет! Это я, которого ты ищешь?","Используй или потеряешь: сострадание к себе","Главное препятствие на пути к ABCDE","И мне это нравится! Прими своего дракона","Кнут и пряник","Мысли приносят больше вреда, чем пользы","Убеждения","Вера","Благодарность — конец и начало"]]
];
const $=s=>document.querySelector(s);
const chapters=TOC.flatMap(([part,start,end,titles])=>titles.map((title,i)=>({id:start+i,title,part})));
const translated=new Map();
function renderToc(filter=""){
 const nav=$("#book-toc"), q=filter.trim().toLocaleLowerCase("ru");
 nav.innerHTML=TOC.map(([part,start,end,titles])=>{
  const rows=titles.map((title,i)=>({id:start+i,title})).filter(x=>!q||x.title.toLocaleLowerCase("ru").includes(q)||String(x.id).includes(q));
  if(!rows.length)return "";
  return '<div class="toc-part">'+part+'</div>'+rows.map(x=>'<button class="toc-item" data-id="'+x.id+'"><span class="toc-num">'+x.id+'</span><span>'+x.title+'</span>'+(translated.has(x.id)?'<span class="toc-status">✓</span>':'')+'</button>').join("");
 }).join("");
 nav.querySelectorAll("button").forEach(b=>b.onclick=()=>{const id=Number(b.dataset.id);openChapter(id);if(matchMedia("(max-width: 850px)").matches){const panel=$("#toc-panel");if(panel)panel.open=false;requestAnimationFrame(()=>document.getElementById("chapter-"+id)?.scrollIntoView({behavior:"smooth",block:"start"}));}});
}
function updateProgress(){ $("#progress-label").textContent=translated.size+" из 108"; $("#progress-bar").style.width=(translated.size/108*100)+"%"; }
async function loadTranslations(){
 try{const r=await fetch("./books/translations.json");if(!r.ok)throw new Error("Не удалось загрузить переводы");const data=await r.json();const list=Array.isArray(data.chapters)?data.chapters:Object.values(data.chapters||{});for(const ch of list){if(ch&&ch.id!=null)translated.set(Number(ch.id),ch.translation);}renderToc($("#chapter-search").value);updateProgress();const id=Number(location.hash.match(/chapter-(\d+)/)?.[1]);if(id)openChapter(id);}catch(e){console.error(e)}
}
function openChapter(id){
 const ch=chapters.find(x=>x.id===id);if(!ch)return;
 const item=translated.get(id);
 const next=chapters.find(x=>x.id===id+1);
 $("#book-content").innerHTML='<article class="book-chapter" id="chapter-'+id+'"><div class="chapter-kicker">'+ch.part.toUpperCase()+' / ГЛАВА '+id+'</div><h2>'+ch.title+'</h2><div class="chapter-text">'+(item||'<p>Перевод этой главы ещё не добавлен.</p>')+'</div><div class="chapter-end"><span>ГЛАВА '+id+' / 108</span>'+(next?'<button class="next-chapter" type="button" data-next="'+next.id+'"><span>Следующая глава</span><b>'+next.title+'</b><i>→</i></button>':'<button class="next-chapter" type="button" data-next="1"><span>Вернуться к началу</span><b>Глава 1</b><i>↗</i></button>')+'</div></article>';
 $("#book-content .next-chapter").onclick= e=>{openChapter(Number(e.currentTarget.dataset.next));window.scrollTo({top:0,behavior:"smooth"});};
 $("#book-location").textContent='ANXIETY RX / ГЛАВА '+id;
 document.querySelectorAll(".toc-item").forEach(b=>b.classList.toggle("active",Number(b.dataset.id)===id));
 history.replaceState(null,"","#chapter-"+id);
}
$("#chapter-search").addEventListener("input",e=>renderToc(e.target.value));
renderToc();
const initial=Number(location.hash.match(/chapter-(\d+)/)?.[1]);
if(initial)openChapter(initial);
updateProgress();
loadTranslations();

const THEME_KEY = 'paper-theme';
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_KEY, theme);
  const dark = theme === 'dark';
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.textContent = dark ? '☀' : '☾';
    btn.title = dark ? 'Светлая тема' : 'Тёмная тема';
    btn.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#161815' : '#f6f3ec');
}
setTheme(localStorage.getItem(THEME_KEY) || 'light');
document.getElementById('theme-toggle')?.addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

let fontSize = 16.5;
const applyFont = () => {
  const el = document.querySelector('.chapter-text');
  if (el) el.style.fontSize = fontSize + 'px';
};
document.getElementById('font-up').onclick = () => {
  fontSize = Math.min(22, fontSize + 1.5);
  applyFont();
};
document.getElementById('font-down').onclick = () => {
  fontSize = Math.max(13, fontSize - 1.5);
  applyFont();
};
