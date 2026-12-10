/* Ciao analytical tools: read-only local scenarios and club comparison. */
(()=>{
'use strict';
const root=document.getElementById('ciao-miniapp-root'),main=document.getElementById('ciao-main');
if(!root||!main||root.dataset.cw86ToolsLoaded)return;root.dataset.cw86ToolsLoaded='1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=document.createElement('style');css.textContent=
'#ciao-miniapp-root .cw86-tools{position:absolute;inset:0;z-index:10001;display:flex;flex-direction:column;overflow:hidden;background:radial-gradient(ellipse at 85% 0%,#203a80,#070d20 58%);color:#f4f7ff}'+
'#ciao-miniapp-root.cw86-tools-open > .nav{visibility:hidden!important;pointer-events:none!important}'+
'#ciao-miniapp-root .cw86-tools .cw86-body{padding-top:12px}'+
'#ciao-miniapp-root .cw86-tools h2{font:800 19px/1.4 Unbounded,sans-serif;margin:8px 0 12px}'+
'#ciao-miniapp-root .cw86-tools h3{font:750 13px/1.4 Unbounded,sans-serif;margin:8px 0}'+
'#ciao-miniapp-root .cw86-tools p,#ciao-miniapp-root .cw86-tools small{color:#b7c5e7;font-size:12px;line-height:1.55}'+
'#ciao-miniapp-root .cw86-tools select,#ciao-miniapp-root .cw86-tools input{box-sizing:border-box;min-width:0;background:#142653;color:#fff;border:1px solid #536eaf;border-radius:10px;padding:8px;font:700 14px/1.3 sans-serif;max-width:100%}'+
'#ciao-miniapp-root .cw86-tools .cw86-t-row{display:grid;grid-template-columns:24px minmax(0,1fr) 32px 32px 40px;gap:4px;align-items:center;padding:8px 4px;border-bottom:1px solid #ffffff12;font-size:12px}'+
'#ciao-miniapp-root .cw86-tools .cw86-t-row b{min-width:0;overflow-wrap:anywhere}'+
'#ciao-miniapp-root .cw86-tools .cw86-t-row span:not(:nth-child(2)){text-align:right;font-variant-numeric:tabular-nums}'+
'#ciao-miniapp-root .cw86-tools .cw86-t-head{font-size:10px;color:#aabfff}'+
'#ciao-miniapp-root .cw86-tools .cw86-fixture{display:grid;grid-template-columns:minmax(0,1fr) 50px 50px minmax(0,1fr);align-items:center;gap:4px;padding:8px 0;border-bottom:1px solid #ffffff15;font-size:11px}'+
'#ciao-miniapp-root .cw86-tools .cw86-fixture span:last-child{text-align:right}'+
'#ciao-miniapp-root .cw86-tools .cw86-cmp{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}'+
'#ciao-miniapp-root .cw86-tools .cw86-cmp-row{display:grid;grid-template-columns:1fr 1.5fr 1fr;text-align:center;align-items:center;padding:10px 0;border-bottom:1px solid #ffffff15;font-size:13px}'+
'#ciao-miniapp-root .cw86-tools .cw86-cmp-row span{color:#aabfff;font-size:11px}'+
'#ciao-miniapp-root .cw86-tools .cw86-status{padding:9px 12px;background:#1a2c54;border-radius:12px;margin:10px 0}'+
'#ciao-miniapp-root .cw86-tools .cw86-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0}'+
'#ciao-miniapp-root .cw86-tools .cw86-actions button{flex:1;margin:0}';
document.head.append(css);
let overlay=null,locked=[],previousFocus=null,screen='menu',data=null,loading=false,error='',scores=new Map(),round=null,first=null,second=null,requestId=0,playerRows=[],playerA='',playerB='',comp='serie_a',playerError='';
function snapshot(){return window.__ciao86ReadTools?.()||{rows:[],fixtures:[]}}
function open(){
 if(overlay||root.classList.contains('cw86-quiz-open'))return;
 previousFocus=document.activeElement;screen='menu';data=snapshot();error='';loading=false;
 overlay=document.createElement('section');overlay.className='cw86-tools';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Аналитика Ciao Web');
 locked=[...root.children].filter(e=>e.matches('.app,.nav')).map(e=>[e,e.hasAttribute('inert')]);locked.forEach(([e])=>e.setAttribute('inert',''));
 root.append(overlay);root.classList.add('cw86-tools-open');draw();overlay.querySelector('[data-t-close]')?.focus()
}
function close(){if(!overlay)return;requestId++;overlay.remove();overlay=null;root.classList.remove('cw86-tools-open');locked.forEach(([e,was])=>{if(!was)e.removeAttribute('inert')});locked=[];(previousFocus?.isConnected?previousFocus:root.querySelector('[data-t-launch]'))?.focus()}
function rowId(x){return String(x.id)}
function validRows(rows){return Array.isArray(rows)&&rows.length===20&&new Set(rows.map(rowId)).size===20&&rows.every(r=>r.id&&r.name&&Number.isInteger(r.played)&&r.played>=0&&r.played<=38&&Number.isInteger(r.points)&&Number.isInteger(r.gf)&&Number.isInteger(r.ga)&&r.gf>=0&&r.ga>=0)}
function checkCalendar(d){
 if(!validRows(d.rows))return 'Нет полной официальной таблицы Серии А.';
 if(!Array.isArray(d.fixtures)||d.fixtures.length!==380||new Set(d.fixtures.map(x=>x.id)).size!==380)return 'Не получен полный календарь из 380 матчей.';
 const ids=new Set(d.rows.map(rowId)),counts=new Map(d.rows.map(r=>[rowId(r),{total:0,done:0}]));
 for(const f of d.fixtures){
  if(!f.id||!ids.has(f.h)||!ids.has(f.a)||f.h===f.a||!Number.isInteger(f.round)||f.round<1||f.round>38||!['finished','scheduled','postponed','live','halftime','extra_time','penalties'].includes(f.status))return 'Календарь содержит неполные или неподдерживаемые записи.';
  for(const id of [f.h,f.a]){const n=counts.get(id);n.total++;if(f.status==='finished')n.done++}
 }
 if(d.rows.some(r=>counts.get(rowId(r)).total!==38||counts.get(rowId(r)).done!==r.played))return 'Календарь и официальная таблица пока не синхронизированы. Повторите загрузку после обновления.';
 return '';
}
function projected(){
 const map=new Map(data.rows.map(r=>[rowId(r),{...r}]));
 let applied=0;
 for(const f of data.fixtures){if(f.status==='finished')continue;const s=scores.get(f.id);if(!s||s.h===''||s.a==='')continue;
 const h=Number(s.h),a=Number(s.a);if(!Number.isInteger(h)||!Number.isInteger(a)||h<0||a<0||h>20||a>20)continue;
 const home=map.get(f.h),away=map.get(f.a);if(!home||!away)continue;
 home.played++;away.played++;home.gf+=h;home.ga+=a;away.gf+=a;away.ga+=h;home.points+=h>a?3:h===a?1:0;away.points+=a>h?3:h===a?1:0;applied++;
 }
 const rows=[...map.values()].sort((a,b)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.position-b.position);
 return {rows,applied}
}
function tableHtml(){
 const p=projected(),remaining=data.fixtures.filter(f=>f.status!=='finished').length;
 return '<p>Задано '+p.applied+' из '+remaining+' оставшихся матчей. Незаданные матчи не учитываются.</p><div class="cw86-t-row cw86-t-head"><span>#</span><span>Клуб</span><span>И</span><span>РМ</span><span>О</span></div>'+p.rows.map((r,i)=>'<div class="cw86-t-row"><span>'+(i+1)+'</span><b>'+esc(r.name)+'</b><span>'+r.played+'</span><span>'+(r.gf-r.ga)+'</span><span><b>'+r.points+'</b></span></div>').join('')
}
function simulator(){
 const issue=checkCalendar(data);
 if(loading)return '<p class="cw86-status">Загружаем официальный календарь…</p>';
 if(issue||error)return '<div class="cw86-panel"><h3>Симулятор Серии А</h3><p>'+esc(error||issue)+'</p><button class="cw86-primary" data-t-retry>Повторить загрузку</button></div>';
 const fixtures=data.fixtures.filter(f=>f.status!=='finished'),rounds=[...new Set(fixtures.map(f=>f.round))].sort((a,b)=>a-b);
 if(!rounds.includes(round))round=rounds[0]??null;
 const names=new Map(data.rows.map(r=>[rowId(r),r.name]));
 return '<h2>Симулятор Серии А</h2><p>Введите предполагаемый итоговый счёт матчей. Официальные результаты и прогнозы не изменятся.</p>'+
 (rounds.length?'<div class="cw86-actions"><label>Тур <select aria-label="Выбрать тур" data-t-round>'+rounds.map(n=>'<option value="'+n+'" '+(n===round?'selected':'')+'>'+n+'</option>').join('')+'</select></label><button class="cw86-option" data-t-reset>Сбросить сценарий</button></div>':'<p>Все матчи сезона завершены.</p>')+
 fixtures.filter(f=>f.round===round).map(f=>{const s=scores.get(f.id)||{h:'',a:''};return '<div class="cw86-fixture"><span>'+esc(names.get(f.h))+'</span><input aria-label="'+esc(names.get(f.h))+' — голы" data-t-score="'+esc(f.id)+'" data-side="h" type="number" inputmode="numeric" min="0" max="20" placeholder="–" value="'+esc(s.h)+'"><input aria-label="'+esc(names.get(f.a))+' — голы" data-t-score="'+esc(f.id)+'" data-side="a" type="number" inputmode="numeric" min="0" max="20" placeholder="–" value="'+esc(s.a)+'"><span>'+esc(names.get(f.a))+'</span></div>'}).join('')+
 '<h3>Предварительная таблица</h3><div data-t-table>'+tableHtml()+'</div><p>Упрощённая сортировка: очки, разница, забитые голы. Очные встречи и специальные стыковые матчи не моделируются; равенство очков не означает официальное место.</p>'
}
function comparison(){
 if(!validRows(data.rows))return '<div class="cw86-panel"><h3>Сравнение клубов</h3><p>Полная таблица пока недоступна.</p><button class="cw86-primary" data-t-retry>Обновить</button></div>';
 const rows=data.rows,ids=rows.map(rowId);if(!ids.includes(first))first=ids[0];if(!ids.includes(second)||second===first)second=ids.find(x=>x!==first);
 const a=rows.find(r=>rowId(r)===first),b=rows.find(r=>rowId(r)===second);
 const select=(id,attr)=>'<select aria-label="Выбор клуба" '+attr+'>'+rows.map(r=>'<option value="'+esc(rowId(r))+'" '+(rowId(r)===id?'selected':'')+'>'+esc(r.name)+'</option>').join('')+'</select>';
 const avg=(n,d)=>d>0?(n/d).toFixed(2):'—';
 const metrics=[['Место',a.position,b.position],['Очки',a.points,b.points],['Матчи',a.played,b.played],['Забито',a.gf,b.gf],['Пропущено',a.ga,b.ga],['Разница',a.gf-a.ga,b.gf-b.ga],['Очки за матч',avg(a.points,a.played),avg(b.points,b.played)],['Голы за матч',avg(a.gf,a.played),avg(b.gf,b.played)]];
 return '<h2>Сравнение клубов</h2><p>Серия А · официальная таблица текущего сезона</p><div class="cw86-cmp">'+select(first,'data-t-first')+select(second,'data-t-second')+'</div><div class="cw86-panel">'+metrics.map(([n,x,y])=>'<div class="cw86-cmp-row"><b>'+esc(x)+'</b><span>'+n+'</span><b>'+esc(y)+'</b></div>').join('')+'</div><p>Показатели взяты из загруженной таблицы. LIVE-результаты не добавляются.</p>'
}
async function load(force=false){
 const id=++requestId;loading=true;error='';draw();
 try{await window.__ciao86LoadTools?.(force);if(id!==requestId||!overlay)return;data=snapshot()}
 catch(_){if(id!==requestId||!overlay)return;error='Не удалось обновить данные.'}
 finally{if(id===requestId&&overlay){loading=false;draw()}}
}
const comps=[['serie_a','Серия А'],['coppa_italia','Кубок Италии'],['ucl','Лига чемпионов'],['uel','Лига Европы'],['uecl','Лига конференций']];
function playerCompare(){
 const header='<h2>Сравнение футболистов</h2><p>Данные текущего сезона из списка лидеров выбранного турнира.</p><label>Турнир <select data-t-player-comp>'+comps.map(([k,n])=>'<option value="'+k+'" '+(comp===k?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
 if(loading)return header+'<p class="cw86-status">Загружаем статистику…</p>';
 if(playerRows.length<2)return header+'<div class="cw86-panel"><p>'+esc(playerError||'Недостаточно данных для сравнения.')+'</p><button class="cw86-primary" data-t-player-retry>Повторить</button></div>';
 const ids=playerRows.map(r=>r.id);
 if(!ids.includes(playerA))playerA=ids[0];if(!ids.includes(playerB)||playerB===playerA)playerB=ids.find(x=>x!==playerA);
 const a=playerRows.find(r=>r.id===playerA),b=playerRows.find(r=>r.id===playerB);
 const select=(id,attr)=>'<select '+attr+' aria-label="Выбрать футболиста">'+playerRows.map(r=>'<option value="'+esc(r.id)+'" '+(r.id===id?'selected':'')+'>'+esc(r.name+(r.team?' · '+r.team:''))+'</option>').join('')+'</select>';
 const per=(r,k)=>r[k]!=null&&r.minutes>0?(90*r[k]/r.minutes).toFixed(2):null;
 const sum=r=>r.goals!=null&&r.assists!=null?r.goals+r.assists:null;
 const values=[['Клуб',a.team,b.team],['Голы',a.goals,b.goals],['Передачи',a.assists,b.assists],['Гол + пас',sum(a),sum(b)],['Матчи',a.played,b.played],['Минуты',a.minutes,b.minutes],['Голы / 90',per(a,'goals'),per(b,'goals')],['xG',a.xg,b.xg],['xA',a.xa,b.xa]];
 return header+'<div class="cw86-cmp">'+select(playerA,'data-t-player-a')+select(playerB,'data-t-player-b')+'</div><div class="cw86-panel">'+values.map(([n,x,y])=>'<div class="cw86-cmp-row"><b>'+esc(x??'—')+'</b><span>'+n+'</span><b>'+esc(y??'—')+'</b></div>').join('')+'</div><p>«—» означает отсутствие данных, а не нулевое значение. Сравнение ограничено футболистами из доступного списка лидеров.</p>';
}
async function loadPlayers(force=false){
 const id=++requestId;loading=true;playerRows=[];playerError='';draw();
 try{const rows=await window.__ciao86ReadPlayers?.(comp,force);if(id!==requestId||!overlay)return;playerRows=Array.isArray(rows)?rows:[]}
 catch(_){if(id!==requestId||!overlay)return;playerError='Не удалось загрузить статистику.'}
 finally{if(id===requestId&&overlay){loading=false;draw()}}
}
function draw(){
 if(!overlay)return;const body=screen==='sim'?simulator():screen==='compare'?comparison():screen==='players'?playerCompare():'<div class="cw86-hero"><span>CIAO · ANALYTICS</span><h2>Футбольная аналитика</h2><p>Сравни клубы и создай свой сценарий чемпионата.</p></div><button class="cw86-option" data-t-open="sim"><b>Симулятор Серии А</b><small>Счета матчей и предварительная таблица</small></button><button class="cw86-option" data-t-open="compare"><b>Сравнение клубов</b><small>Очки, голы, результативность и форма сезона</small></button><button class="cw86-option" data-t-open="players"><b>Сравнение футболистов</b><small>Голы, передачи и другие доступные показатели</small></button>';
 overlay.innerHTML='<header class="cw86-head"><button type="button" aria-label="Назад" data-t-close>←</button><strong>Ciao, Analytics!</strong><span>DATA</span></header><div class="cw86-body">'+body+'</div>'
}
function mount(){
 const old=main.querySelector('[data-t-launch]'),home=root.dataset.cwScreen==='predict'&&!root.matches('.match-center-open,.club-profile-open,.subscription-locked');
 if(!home){old?.remove();return}if(old||!main.children.length||main.querySelector('.cw38-skeleton-screen,.cw73-deliberate-loading'))return;
 const b=document.createElement('button');b.type='button';b.className='cw86-launch';b.dataset.tLaunch='1';b.innerHTML='<span class="cw86-mark">A</span><span><b>Ciao, Analytics!</b><small>Симулятор и сравнение клубов</small></span><span class="cw86-arrow" aria-hidden="true">→</span>';
 const quiz=main.querySelector('[data-q-launch]');if(quiz)quiz.after(b);else main.prepend(b)
}
root.addEventListener('click',e=>{const b=e.target.closest?.('[data-t-launch],[data-t-close],[data-t-open],[data-t-retry],[data-t-reset],[data-t-player-retry]');if(!b)return;e.preventDefault();
 if(b.hasAttribute('data-t-launch'))open();else if(b.hasAttribute('data-t-close')){if(screen!=='menu'){requestId++;loading=false;screen='menu';draw()}else close()}
 else if(b.hasAttribute('data-t-open')){screen=b.dataset.tOpen;data=snapshot();draw();if(screen==='sim'&&checkCalendar(data))load();else if(screen==='players')loadPlayers()}
 else if(b.hasAttribute('data-t-player-retry'))loadPlayers(true);else if(b.hasAttribute('data-t-retry'))load(true);else if(b.hasAttribute('data-t-reset')){scores.clear();draw()}});
root.addEventListener('change',e=>{if(!overlay||!overlay.contains(e.target))return;const t=e.target;if(t.hasAttribute('data-t-round')){round=Number(t.value);draw()}else if(t.hasAttribute('data-t-first')){first=t.value;draw()}else if(t.hasAttribute('data-t-second')){second=t.value;draw()}else if(t.hasAttribute('data-t-player-comp')){comp=t.value;playerA=playerB='';loadPlayers()}else if(t.hasAttribute('data-t-player-a')){playerA=t.value;draw()}else if(t.hasAttribute('data-t-player-b')){playerB=t.value;draw()}});
root.addEventListener('input',e=>{const t=e.target;if(!overlay||!t.hasAttribute('data-t-score'))return;const v=t.value;if(v!==''&&(!Number.isInteger(Number(v))||Number(v)<0||Number(v)>20)){t.value='';}const id=t.dataset.tScore,s=scores.get(id)||{h:'',a:''};s[t.dataset.side]=t.value;scores.set(id,s);const node=overlay.querySelector('[data-t-table]');if(node)node.innerHTML=tableHtml()});
root.addEventListener('keydown',e=>{if(!overlay)return;if(e.key==='Escape'){e.preventDefault();close()}if(e.key==='Tab'){const items=[...overlay.querySelectorAll('button:not(:disabled),select,input')];if(!items.length)return;if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}}});
let pending=false;function queue(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;mount()})}
const obs=new MutationObserver(queue);obs.observe(main,{childList:true});obs.observe(root,{attributes:true,attributeFilter:['data-cw-screen','class']});queue();
})();
