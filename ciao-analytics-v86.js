/* Ciao analytical tools: read-only local scenarios and club comparison. */
(()=>{
'use strict';
const root=document.getElementById('ciao-miniapp-root'),main=document.getElementById('ciao-main');
if(!root||!main||root.dataset.cw86ToolsLoaded)return;root.dataset.cw86ToolsLoaded='1';
const simulatorEnabled=window.__ciao86Features?.simulator===true;root.dataset.cw86SimulatorEnabled=simulatorEnabled?'1':'0';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=document.createElement('style');css.textContent=
'#ciao-miniapp-root .cw86-tools{position:relative;display:block;width:100%;min-width:0;background:transparent;color:#f4f7ff}'+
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
let overlay=null,screen='menu',data=null,loading=false,error='',scores=new Map(),round=null,first=null,second=null,requestId=0,playerRows=[],playerA='',playerB='',playerError='',picker=null,playerCoverage=null;
function snapshot(){return window.__ciao86ReadTools?.()||{rows:[],fixtures:[]}}
function open(){
 if(overlay?.isConnected)return;
 requestId++;picker=null;screen='menu';data=snapshot();error='';loading=false;
 overlay=document.createElement('section');overlay.className='cw86-tools cw866-inline';overlay.setAttribute('aria-label','Аналитика Ciao Web');
 main.replaceChildren(overlay);main.scrollTop=0;draw();
}
function close(){leavePicker();if(!overlay)return;requestId++;overlay.remove();overlay=null;loading=false;}
window.__ciao866AnalyticsRender=open;window.__ciao866AnalyticsLeave=close;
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

function icon(name){
 const d={analytics:'<path d="M3 20h18M5 16v-3m5 3V9m5 7v-4m5 4V5M4 8l5-4 5 3 6-5"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',shield:'<path d="m12 3 8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6z"/>',swap:'<path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4"/>',back:'<path d="M19 12H5m7-7-7 7 7 7"/>',arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',table:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M3 14h18M9 9v11"/>',reset:'<path d="M3 12a9 9 0 1 1 2.6 6.4M3 5v7h7"/>',compare:'<path d="M4 20V10m5 10V4m6 16v-7m5 7V7"/>',player:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14m-7-7v14"/>'};
 return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(d[name]||d.compare)+'</svg>'
}
function toolCard(key,title,desc){return '<button type="button" class="cw86-option cw863-tool-card" data-t-open="'+key+'"><span class="cw863-mode-icon">'+icon(key==='sim'?'table':key==='players'?'player':'compare')+'</span><span><b>'+title+'</b><small>'+desc+'</small></span><i>'+icon('arrow')+'</i></button>'}
function tableHtml(){
 const p=projected(),remaining=data.fixtures.filter(f=>f.status!=='finished').length,pct=remaining?Math.round(p.applied/remaining*100):100;
 const orig=new Map(data.rows.map(r=>[rowId(r),r.position]));
 return '<div class="cw863-sim-progress"><div><small>Сценарий сезона</small><b>'+p.applied+' <em>/ '+remaining+' матчей</em></b></div><strong>'+pct+'%</strong></div><div class="cw863-sim-track"><i style="width:'+pct+'%"></i></div><div class="cw863-standing"><div class="cw86-t-row cw86-t-head"><span>#</span><span>Клуб</span><span>И</span><span>РМ</span><span>О</span></div>'+p.rows.map((r,i)=>{
  const change=p.applied&&Number.isInteger(orig.get(rowId(r)))?orig.get(rowId(r))-(i+1):0;
  return '<div class="cw86-t-row cw863-standing-row"><span>'+String(i+1).padStart(2,'0')+'</span><b>'+esc(r.name)+(change?'<small class="cw863-change '+(change>0?'up':'down')+'">'+(change>0?'↑':'↓')+Math.abs(change)+'</small>':'')+'</b><span>'+r.played+'</span><span>'+(r.gf-r.ga)+'</span><span class="cw863-points"><b>'+r.points+'</b></span></div>'
 }).join('')+'</div><p class="cw863-note">Незаданные матчи не учитываются. При равенстве очков используется упрощённая сортировка по разнице и забитым голам.</p>'
}
function simulator(){
 const issue=checkCalendar(data);
 const hero='<section class="cw863-sim-hero"><div class="cw863-kicker"><i></i> SCENARIO LAB</div><h2>Симулятор<br>Серии А</h2><p>Создайте собственный сценарий чемпионата. Официальные прогнозы не изменятся.</p><div class="cw863-tricolor"><i></i><i></i><i></i></div></section>';
 if(loading)return hero+'<div class="cw86-panel cw863-loading"><span>Загружаем официальный календарь…</span><div class="cw863-sim-track"></div></div>';
 if(issue||error)return hero+'<div class="cw86-panel"><h3>Данные пока недоступны</h3><p>'+esc(error||issue)+'</p><button class="cw86-primary" data-t-retry>Повторить загрузку</button></div>';
 const fixtures=data.fixtures.filter(f=>f.status!=='finished'),rounds=[...new Set(fixtures.map(f=>f.round))].sort((a,b)=>a-b);
 if(!rounds.includes(round))round=rounds[0]??null;
 const names=new Map(data.rows.map(r=>[rowId(r),r.name])),selected=fixtures.filter(f=>f.round===round);
 return hero+'<section class="cw863-section"><div class="cw863-heading"><h3>Матчи тура</h3><span>'+selected.length+' МАТЧЕЙ</span></div>'+
 (rounds.length?'<div class="cw86-actions cw863-round-controls"><label>Тур <select aria-label="Выбрать тур" data-t-round>'+rounds.map(n=>'<option value="'+n+'" '+(n===round?'selected':'')+'>'+n+'</option>').join('')+'</select></label><button class="cw86-option" data-t-reset>'+icon('reset')+' Сбросить</button></div>':'<p>Все матчи сезона завершены.</p>')+
 '<div class="cw863-fixture-list">'+selected.map(f=>{const s=scores.get(f.id)||{h:'',a:''};return '<div class="cw86-fixture cw863-fixture"><span class="cw863-team-name">'+esc(names.get(f.h))+'</span><div class="cw863-score-pair"><input aria-label="'+esc(names.get(f.h))+' — голы" data-t-score="'+esc(f.id)+'" data-side="h" type="number" inputmode="numeric" min="0" max="20" placeholder="–" value="'+esc(s.h)+'"><i>:</i><input aria-label="'+esc(names.get(f.a))+' — голы" data-t-score="'+esc(f.id)+'" data-side="a" type="number" inputmode="numeric" min="0" max="20" placeholder="–" value="'+esc(s.a)+'"></div><span class="cw863-team-name">'+esc(names.get(f.a))+'</span></div>'}).join('')+'</div></section>'+
 '<section class="cw863-section"><div class="cw863-heading"><h3>Предварительная таблица</h3><span>СЦЕНАРИЙ</span></div><div data-t-table>'+tableHtml()+'</div><p class="cw863-note">Очные встречи и специальные стыковые матчи не моделируются; равенство очков не означает официальное место.</p></section>'
}

function crest(row,kind='club'){
 const urls=(Array.isArray(row?.crests)?row.crests:[]).filter(u=>typeof u==='string'&&/^https:\/\//i.test(u)).slice(0,3);
 const fallback='<span class="cw864-crest-fallback">'+icon(kind==='player'?'player':'shield')+'</span>';
 return '<span class="cw864-crest">'+(urls.length?'<img src="'+esc(urls[0])+'" alt="" width="42" height="42" decoding="async" data-t-crest data-next="'+esc(urls[1]||'')+'" data-last="'+esc(urls[2]||'')+'">':'')+fallback+'</span>';
}
function compLogo(k){return window.__ciao86CompetitionLogo?.(k)||icon('table')}
function normalize(v){return String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').trim()}
function matchesSearch(row,q){const terms=normalize(q).split(' ').filter(Boolean),hay=normalize([row.name,row.team,row.original,row.originalTeam,row.aliases].filter(Boolean).join(' '));return terms.every(t=>hay.includes(t))}
function pickerList(){
 if(!picker)return '';
 const rows=picker.kind==='club'?data.rows:playerRows,other=picker.kind==='club'?(picker.slot===0?second:first):(picker.slot===0?playerB:playerA);
 const hits=rows.filter(r=>rowId(r)!==other&&matchesSearch(r,picker.query)).slice().sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 return '<div class="cw864-search-count">'+hits.length+' '+(picker.kind==='club'?'КЛУБОВ':'ФУТБОЛИСТОВ')+'</div>'+(hits.length?hits.map(r=>'<button type="button" class="cw864-search-row" data-t-pick-id="'+esc(rowId(r))+'">'+crest(r,picker.kind)+'<span><b>'+esc(r.name)+'</b><small>'+esc(picker.kind==='club'?(r.position?r.position+'-е место · '+r.points+' оч.':'Серия А'):(r.team||'Клуб не указан'))+'</small></span><i>'+icon('arrow')+'</i></button>').join(''):'<div class="cw864-empty-search">'+icon('search')+'<b>Ничего не найдено</b><small>Попробуйте другое написание.</small></div>');
}
function pickerHtml(){
 const kind=picker.kind==='club'?'клуб':'футболиста';
 return '<div class="cw864-screen-title cw867-picker-title"><h2>Выберите '+kind+'</h2><p>Участник '+(picker.slot+1)+' · поиск по названию или имени</p></div><div class="cw864-search-field">'+icon('search')+'<input type="search" data-t-search autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Поиск" placeholder="'+(picker.kind==='club'?'Название клуба':'Имя футболиста или клуб')+'" value="'+esc(picker.query)+'"></div><div class="cw864-search-results" data-t-results>'+pickerList()+'</div>';
}
function slot(row,kind,n){
 return '<button type="button" class="cw864-compare-slot '+(row?'chosen':'')+'" data-t-pick="'+kind+':'+n+'" aria-label="'+(row?'Изменить':'Выбрать')+' '+(kind==='club'?'клуб':'футболиста')+' '+(n+1)+'"><span class="cw864-slot-label">'+(kind==='club'?'КЛУБ':'ИГРОК')+' 0'+(n+1)+'</span>'+(row?crest(row,kind):'<span class="cw864-crest cw864-crest-empty">'+icon('search')+'</span>')+'<b>'+esc(row?.name||(kind==='club'?'Найти клуб':'Найти игрока'))+'</b><small>'+esc(row?(kind==='player'?(row.team||'Клуб не указан'):'Изменить выбор'):'Поиск')+'</small><span class="cw864-slot-search">'+icon('search')+'</span></button>';
}
function pair(a,b,kind){return '<div class="cw864-pair">'+slot(a,kind,0)+'<span class="cw864-versus" aria-hidden="true">VS</span>'+slot(b,kind,1)+'</div>'}
function metricRows(metrics){return '<div class="cw864-metric-panel">'+metrics.map(([n,x,y])=>{
 const nx=Number(x),ny=Number(y),numeric=x!=null&&y!=null&&x!==''&&y!==''&&Number.isFinite(nx)&&Number.isFinite(ny),scale=numeric?Math.max(Math.abs(nx),Math.abs(ny),1):1;
 return '<div class="cw864-stat-row"><div class="cw864-stat-values"><b>'+esc(x??'—')+'</b><span>'+esc(n)+'</span><b>'+esc(y??'—')+'</b></div>'+(numeric?'<div class="cw864-stat-bars" aria-hidden="true"><div><i style="width:'+Math.abs(nx)/scale*100+'%"></i></div><div><i style="width:'+Math.abs(ny)/scale*100+'%"></i></div></div>':'')+'</div>'
 }).join('')+'</div>'}
function sectionTitle(title,desc,k){return '<div class="cw864-screen-title"><div class="cw864-screen-mark">'+(k?compLogo(k):icon('analytics'))+'</div><div><h2>'+title+'</h2><p>'+desc+'</p></div></div>'}
function comparison(){
 const header=sectionTitle('Сравнение клубов','Серия А · текущий сезон','serie_a');
 if(loading)return header+'<p class="cw86-status">Загружаем таблицу…</p>';
 if(!validRows(data.rows))return header+'<div class="cw86-panel"><p>Полная таблица пока недоступна.</p><button class="cw86-primary" data-t-retry>Обновить</button></div>';
 const rows=data.rows,ids=rows.map(rowId);
 if(!ids.includes(first))first=null;if(!ids.includes(second)||second===first)second=null;
 const a=rows.find(r=>rowId(r)===first),b=rows.find(r=>rowId(r)===second);
 const top=header+pair(a,b,'club');
 if(!a||!b)return top+'<p class="cw864-pair-hint">Найдите два клуба, чтобы сравнить статистику.</p>';
 const avg=(n,d)=>d>0?(n/d).toFixed(2):null;
 const metrics=[['Место',a.position,b.position],['Очки',a.points,b.points],['Матчи',a.played,b.played],['Забито',a.gf,b.gf],['Пропущено',a.ga,b.ga],['Разница',a.gf-a.ga,b.gf-b.ga],['Очки за матч',avg(a.points,a.played),avg(b.points,b.played)],['Голы за матч',avg(a.gf,a.played),avg(b.gf,b.played)]];
 return top+'<div class="cw863-heading"><h3>Статистика сезона</h3></div>'+metricRows(metrics)+'<p class="cw863-note">Официальная таблица без LIVE-результатов.</p>'
}
async function load(force=false){
 const id=++requestId;loading=true;error='';draw();
 try{await window.__ciao86LoadTools?.(force);if(id!==requestId||!overlay)return;data=snapshot()}
 catch(_){if(id!==requestId||!overlay)return;error='Не удалось обновить данные.'}
 finally{if(id===requestId&&overlay){loading=false;draw()}}
}

function playerCompare(){
 const header=sectionTitle('Сравнение футболистов','Серия А · текущий сезон','serie_a');
 if(loading)return header+'<p class="cw86-status">Загружаем составы клубов Серии А…</p>';
 if(playerRows.length<2)return header+'<div class="cw86-panel"><p>'+esc(playerError||'Недостаточно данных для сравнения.')+'</p><button class="cw86-primary" data-t-player-retry>Повторить</button></div>';
 const coverage=playerCoverage?.kind==='rosters'?'Составы: '+playerCoverage.loaded+' из '+(playerCoverage.total||20)+' клубов · '+playerRows.length+' игроков. Статистика: '+(playerCoverage.statsLoaded??0)+' из '+(playerCoverage.total||20)+' клубов'+(playerCoverage.updatedAt?' · '+new Date(playerCoverage.updatedAt).toLocaleDateString('ru-RU'):''):'Статистика Серии А недоступна';
 const coverageHtml='<div class="cw86-status">'+esc(coverage)+(playerCoverage?.kind==='rosters'&&!playerCoverage.complete?' <button type="button" class="cw86-option" data-t-player-retry>Повторить загрузку</button>':'')+'</div>';
 const ids=playerRows.map(rowId);if(!ids.includes(playerA))playerA='';if(!ids.includes(playerB)||playerB===playerA)playerB='';
 const a=playerRows.find(r=>r.id===playerA),b=playerRows.find(r=>r.id===playerB),top=header+coverageHtml+pair(a,b,'player');
 if(!a||!b)return top+'<p class="cw864-pair-hint">Найдите двух футболистов для сравнения.</p>';
 const per=(r,k)=>r[k]!=null&&r.minutes>0?(90*r[k]/r.minutes).toFixed(2):null;
 const sum=r=>r.goals!=null&&r.assists!=null?r.goals+r.assists:null;
 const values=[['Голы',a.goals,b.goals],['Передачи',a.assists,b.assists],['Гол + пас',sum(a),sum(b)],['Матчи',a.played,b.played],['Минуты',a.minutes,b.minutes],['Голы / 90',per(a,'goals'),per(b,'goals')],['xG',a.xg,b.xg],['xA',a.xa,b.xa]];
 return top+'<div class="cw863-heading"><h3>Статистика сезона</h3></div>'+metricRows(values)+'<p class="cw863-note">«—» означает отсутствие данных. Данные только Серии А. При отсутствии подтверждённой статистики или неполном покрытии матчей показывается прочерк. Показатели относятся к указанному клубу.</p>';
}
async function loadPlayers(force=false){
 const id=++requestId;loading=true;playerRows=[];playerError='';playerCoverage=null;draw();
 try{const result=await window.__ciao86ReadPlayers?.('serie_a',force);if(id!==requestId||!overlay)return;playerRows=Array.isArray(result)?result:Array.isArray(result?.rows)?result.rows:[];playerCoverage=result?.coverage||null}
 catch(_){if(id!==requestId||!overlay)return;playerError='Не удалось загрузить статистику.'}
 finally{if(id===requestId&&overlay){loading=false;draw()}}
}
/* Keep the floating dock out of the keyboard's resized viewport.
   Focus hides it immediately; the visual viewport restores it after dismissal. */
let searchBase=0,searchWidth=0,searchSession=false,keyboardShrunk=false,focusPending=false,keyboardFrame=0,blurTimer=0;
function searchViewport(){
 const v=window.visualViewport;
 const heights=[v?.height,window.innerHeight,document.documentElement.clientHeight].filter(x=>Number.isFinite(x)&&x>=100);
 return {h:Math.min(...heights),w:window.innerWidth||document.documentElement.clientWidth};
}
function syncSearchDock(){
 keyboardFrame=0;
 if(!searchSession||!picker||!overlay?.isConnected||root.dataset.cwScreen!=='analytics'){resetSearchDock();return;}
 const {h,w}=searchViewport();
 if(!Number.isFinite(h))return;
 if(Math.abs(w-searchWidth)>40){searchWidth=w;searchBase=h;keyboardShrunk=false;}
 const focused=!!(picker&&overlay?.contains(document.activeElement)&&document.activeElement?.matches('[data-t-search]'));
 const reduced=searchBase-h>Math.max(100,searchBase*.17);
 if(reduced){keyboardShrunk=true;focusPending=false;}
 else if(keyboardShrunk){keyboardShrunk=false;focusPending=false;}
 if(!focused&&!reduced&&!focusPending){searchSession=false;root.classList.remove('cw867-keyboard');return;}
 root.classList.toggle('cw867-keyboard',reduced||focusPending);
}
function queueSearchDock(){if(!keyboardFrame)keyboardFrame=requestAnimationFrame(syncSearchDock)}
function startSearchDock(){
 clearTimeout(blurTimer);
 const {h,w}=searchViewport();
 if(!searchSession){searchBase=h;searchWidth=w;keyboardShrunk=false;}
 searchSession=true;focusPending=true;root.classList.add('cw867-keyboard');queueSearchDock();
}
function resetSearchDock(){
 clearTimeout(blurTimer);searchSession=false;keyboardShrunk=false;focusPending=false;
 root.classList.remove('cw867-keyboard');if(!picker)root.classList.remove('cw867-picker');
}
function leavePicker(){
 if(overlay?.contains(document.activeElement)&&document.activeElement?.matches('[data-t-search]'))document.activeElement.blur();
 picker=null;resetSearchDock();
}
root.addEventListener('focusin',e=>{if(picker&&overlay?.contains(e.target)&&e.target.matches('[data-t-search]'))startSearchDock()});
root.addEventListener('focusout',e=>{if(!e.target.matches?.('[data-t-search]'))return;clearTimeout(blurTimer);blurTimer=setTimeout(()=>{if(!document.activeElement?.matches('[data-t-search]'))focusPending=false;queueSearchDock()},80)});
root.addEventListener('click',e=>{if(e.target.closest?.('.nav button[data-tab]'))resetSearchDock()},true);
new MutationObserver(()=>{if(root.dataset.cwScreen!=='analytics')resetSearchDock()}).observe(root,{attributes:true,attributeFilter:['data-cw-screen']});
window.visualViewport?.addEventListener('resize',queueSearchDock,{passive:true});
window.addEventListener('resize',queueSearchDock,{passive:true});
try{window.Telegram?.WebApp?.onEvent?.('viewportChanged',queueSearchDock)}catch(_){}
function draw(){
 if(!overlay)return;root.classList.toggle('cw867-picker',!!picker);const body=picker?pickerHtml():screen==='sim'&&simulatorEnabled?simulator():screen==='compare'?comparison():screen==='players'?playerCompare():'<section class="cw863-sim-hero"><div class="cw863-kicker"><i></i> CIAO · ANALYTICS</div><div class="cw864-hero-icon">'+icon('analytics')+'</div><h2>Кальчо<br>в цифрах</h2><p>Сравнивайте клубы и футболистов по статистике Серии А текущего сезона.</p><div class="cw863-tricolor"><i></i><i></i><i></i></div></section><div class="cw863-heading"><h3>Инструменты</h3></div>'+toolCard('compare','Сравнение клубов','Таблица и результативность сезона')+toolCard('players','Сравнение футболистов','Голы, передачи и другие показатели')+(simulatorEnabled?toolCard('sim','Симулятор Серии А','Счета матчей и предварительная таблица'):'');
 const back=picker||screen!=='menu'?'<button type="button" class="cw866-back" data-t-close aria-label="Назад">'+icon('back')+'<span>Назад</span></button>':'';
 overlay.innerHTML=(screen==='menu'&&!picker?'<div class="cw81-screen-head cw811-clean-title"><h2>Аналитика</h2></div>':back)+body;
}
root.addEventListener('click',e=>{const b=e.target.closest?.('[data-t-close],[data-t-open],[data-t-retry],[data-t-reset],[data-t-player-retry],[data-t-pick],[data-t-pick-id]');if(!b||!overlay?.contains(b))return;e.preventDefault();
 if(b.hasAttribute('data-t-close')){main.scrollTop=0;if(picker){leavePicker();draw();return}if(screen!=='menu'){requestId++;loading=false;screen='menu';draw()}}
 else if(b.hasAttribute('data-t-open')){if(!['sim','compare','players'].includes(b.dataset.tOpen)||(b.dataset.tOpen==='sim'&&!simulatorEnabled))return;screen=b.dataset.tOpen;data=snapshot();main.scrollTop=0;draw();if(screen==='sim'&&checkCalendar(data))load();else if(screen==='players')loadPlayers();else if(screen==='compare'&&!validRows(data.rows))load()}
 else if(b.hasAttribute('data-t-pick')){const [kind,idx]=b.dataset.tPick.split(':');if(!['club','player'].includes(kind)||!['0','1'].includes(idx))return;picker={kind,slot:Number(idx),query:''};main.scrollTop=0;draw();overlay.querySelector('[data-t-search]')?.focus({preventScroll:true})}
 else if(b.hasAttribute('data-t-pick-id')&&picker){const id=b.dataset.tPickId,rows=picker.kind==='club'?data.rows:playerRows;if(!rows.some(r=>rowId(r)===id))return;if(picker.kind==='club'){if(picker.slot===0&&id!==second)first=id;else if(picker.slot===1&&id!==first)second=id}else{if(picker.slot===0&&id!==playerB)playerA=id;else if(picker.slot===1&&id!==playerA)playerB=id}leavePicker();main.scrollTop=0;draw()}
 else if(b.hasAttribute('data-t-player-retry'))loadPlayers(true);else if(b.hasAttribute('data-t-retry'))load(true);else if(b.hasAttribute('data-t-reset')){scores.clear();draw()}});
root.addEventListener('change',e=>{if(!overlay||!overlay.contains(e.target))return;const t=e.target;if(t.hasAttribute('data-t-round')){round=Number(t.value);draw()}else if(t.hasAttribute('data-t-first')){first=t.value;draw()}else if(t.hasAttribute('data-t-second')){second=t.value;draw()}else if(t.hasAttribute('data-t-player-a')){playerA=t.value;draw()}else if(t.hasAttribute('data-t-player-b')){playerB=t.value;draw()}});
root.addEventListener('input',e=>{const t=e.target;if(!overlay||!overlay.contains(t))return;if(t.hasAttribute('data-t-search')&&picker){picker.query=t.value;const list=overlay.querySelector('[data-t-results]');if(list)list.innerHTML=pickerList();return}if(!t.hasAttribute('data-t-score'))return;const v=t.value;if(v!==''&&(!Number.isInteger(Number(v))||Number(v)<0||Number(v)>20)){t.value='';}const id=t.dataset.tScore,s=scores.get(id)||{h:'',a:''};s[t.dataset.side]=t.value;scores.set(id,s);const node=overlay.querySelector('[data-t-table]');if(node)node.innerHTML=tableHtml()});
root.addEventListener('keydown',e=>{if(!overlay?.isConnected||e.key!=='Escape'||(!picker&&screen==='menu'))return;e.preventDefault();main.scrollTop=0;if(picker)leavePicker();else{requestId++;loading=false;screen='menu'}draw()});
root.addEventListener('error',e=>{const img=e.target;if(!img?.hasAttribute?.('data-t-crest'))return;if(img.dataset.next){img.src=img.dataset.next;img.dataset.next=img.dataset.last||'';img.dataset.last=''}else{img.remove();}},true);
})();
