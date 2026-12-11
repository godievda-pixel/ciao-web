/* Ciao Quiz v86.0: local daily and training modes; no prediction score changes. */
(()=>{'use strict';
const root=document.getElementById('ciao-miniapp-root'), main=document.getElementById('ciao-main');
if(!root||!main||root.dataset.cw86QuizLoaded==='1')return;
let enabled=false;root.dataset.cw86QuizEnabled='0';
const style=document.createElement('style');style.textContent="\n#ciao-miniapp-root .cw86-launch{width:100%;display:flex;align-items:center;text-align:left;gap:12px;padding:12px;margin:0 0 12px;border:1px solid #4567bd70;border-radius:20px;background:linear-gradient(125deg,#203a86,#14244e 75%);color:#fff;font-family:inherit;cursor:pointer}\n#ciao-miniapp-root .cw86-launch b{display:block;font:800 13px/1.35 Unbounded,sans-serif}\n#ciao-miniapp-root .cw86-launch small{display:block;margin-top:5px;color:#c1ceee;font-size:11px}\n#ciao-miniapp-root .cw86-mark{display:grid;place-items:center;flex:0 0 42px;height:42px;border-radius:13px;background:#385edf;font:850 23px/1 Unbounded,sans-serif}\n#ciao-miniapp-root .cw86-arrow{margin-left:auto;font-size:24px;color:#b8cbff}\n#ciao-miniapp-root.cw86-quiz-open > .nav{visibility:hidden!important;pointer-events:none!important}\n#ciao-miniapp-root .cw86-quiz{position:absolute;inset:0;z-index:10000;display:flex;flex-direction:column;overflow:hidden;background:radial-gradient(ellipse at 85% 0%,#203a80,#070d20 58%);color:#f4f7ff;font-family:var(--ds-body,Arial,sans-serif)}\n#ciao-miniapp-root .cw86-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;flex:none;border-bottom:1px solid #ffffff19}\n#ciao-miniapp-root .cw86-head strong{font:800 15px/1.3 Unbounded,sans-serif}\n#ciao-miniapp-root .cw86-head span{font-size:10px;letter-spacing:1px;color:#a9bcff}\n#ciao-miniapp-root .cw86-head button{width:40px;height:40px;border-radius:13px;color:#fff;background:#1a2c5a;border:1px solid #526ba4;font-size:24px}\n#ciao-miniapp-root .cw86-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:16px 14px calc(24px + max(env(safe-area-inset-bottom,0px),var(--ciao-safe-bottom,0px)));width:min(100%,650px);margin:0 auto;box-sizing:border-box}\n#ciao-miniapp-root .cw86-hero,#ciao-miniapp-root .cw86-panel{padding:18px;border:1px solid #ffffff1f;border-radius:20px;background:#122044;margin-bottom:12px}\n#ciao-miniapp-root .cw86-hero span{font-size:10px;letter-spacing:1.5px;color:#a9bcff}\n#ciao-miniapp-root .cw86-quiz h2{font:800 21px/1.45 Unbounded,sans-serif;margin:12px 0}\n#ciao-miniapp-root .cw86-quiz h3{font:700 14px/1.4 Unbounded,sans-serif;margin:0 0 12px}\n#ciao-miniapp-root .cw86-quiz p{font-size:13px;line-height:1.6;margin:8px 0;color:#b7c5e7}\n#ciao-miniapp-root .cw86-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-bottom:12px}\n#ciao-miniapp-root .cw86-metrics div{padding:12px 6px;background:#132347;border:1px solid #ffffff15;border-radius:14px;text-align:center}\n#ciao-miniapp-root .cw86-metrics strong{display:block;font:800 19px/1.3 Unbounded,sans-serif}\n#ciao-miniapp-root .cw86-metrics small{font-size:10px;color:#b7c5e7}\n#ciao-miniapp-root .cw86-option,#ciao-miniapp-root .cw86-answer,#ciao-miniapp-root .cw86-primary{width:100%;border-radius:16px;border:1px solid #6481cd55;background:#172b59;color:#fff;padding:15px;text-align:left;margin-bottom:9px;font:700 14px/1.4 var(--ds-body,Arial,sans-serif);cursor:pointer}\n#ciao-miniapp-root .cw86-option small{display:block;font-size:11px;color:#b7c5e7;margin-top:5px}\n#ciao-miniapp-root .cw86-primary{background:linear-gradient(135deg,#446df2,#2847ba);text-align:center}\n#ciao-miniapp-root .cw86-answer:disabled{opacity:1;cursor:default}\n#ciao-miniapp-root .cw86-answer.right{background:#154c40;border-color:#4bc69b}\n#ciao-miniapp-root .cw86-answer.wrong{background:#642d48;border-color:#e47b93}\n#ciao-miniapp-root .cw86-progress{display:flex;justify-content:space-between;color:#c3d0f0;font-size:12px}\n#ciao-miniapp-root .cw86-quiz progress{width:100%;height:7px;accent-color:#6889ff;margin:8px 0 12px}\n#ciao-miniapp-root .cw86-result{font:850 40px/1.3 Unbounded,sans-serif;color:#c0d0ff}\n#ciao-miniapp-root .cw86-quiz .cw86-foot{font-size:11px;color:#9badcf}\n";document.head.append(style);

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let overlay=null,game=null;
function draw(){if(!overlay?.isConnected)return;if(betaPage==='home')drawHome();else drawBeta()}
const glyphs={daily:'<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4m8-4v4M4 10h16m-12 5 2 2 4-4"/>',training:'<path d="M13 2 4 14h7l-1 8 10-13h-7z"/>',truth:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',club:'<path d="m12 3 8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',player:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',lineup:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 9h4v6H3m18-6h-4v6h4"/><circle cx="12" cy="12" r="3"/>',award:'<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>',back:'<path d="M19 12H5m7-7-7 7 7 7"/>',arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',check:'<path d="m5 12 4 4L19 6"/>',cross:'<path d="m6 6 12 12M18 6 6 18"/>'};
function ico(name){return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(glyphs[name]||glyphs.award)+'</svg>'}
/* Private package studio: access is granted only by the signed Telegram request. */
const betaTypes={single:'Один правильный ответ',multi:'Несколько правильных ответов',boolean:'Правда или миф',text:'Текстовый ответ',number:'Числовой ответ',order:'Расположить по порядку',match:'Сопоставить пары'};
let betaPage='home',betaDraft=null,betaQuestion=null,betaGame=null,betaPackages=[],betaRevision=0,betaMessage='',betaBusy=false,betaDelete='',verifyFlight=false,verifyAfter=0,monthly=null,ranked=null,timerInterval=0,rankBusy=false,monthlyLoading=false;
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const clone=v=>JSON.parse(JSON.stringify(v));
function quizHaptic(ok){try{window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred(ok?'success':'error')}catch(_){}}
async function betaApi(action,extra={}){
 const ctx=window.__ciaoQuizBetaContext?.();if(!ctx?.allowed||!ctx.initData)throw Error('Доступ только администратору');
 const r=await fetch('https://dkefzepiiudehhzbbrjn.supabase.co/functions/v1/ciao-club-profile-fast',{method:'POST',headers:{'content-type':'application/json','x-telegram-init-data':ctx.initData},body:JSON.stringify({action,...extra}),cache:'no-store'});
 const d=await r.json();if(!r.ok||!d.ok){if(r.status===403){enabled=false;queue()}throw Error(d.error||'Ошибка загрузки')}return d;
}
function applyPackages(d){betaPackages=Array.isArray(d.packages)?d.packages:[];betaRevision=Number(d.revision)||0}
async function verifyBeta(){
 const ctx=window.__ciaoQuizBetaContext?.();
 if(!ctx?.allowed||!ctx.initData){enabled=false;return}
 if(enabled||verifyFlight||Date.now()<verifyAfter)return;
 verifyFlight=true;try{applyPackages(await betaApi('quiz_beta_list'));enabled=true}catch(_){verifyAfter=Date.now()+15000}finally{verifyFlight=false;queue()}
}
function betaHomeCard(){return '<section class="cw87-studio-entry"><div class="cw863-kicker"><i></i> PRIVATE BETA · @danx95</div><h3>Мастерская квизов</h3><p>Создавай свои пакеты и тестируй разные механики.</p><button class="cw86-primary" data-b-act="list">Открыть админку '+ico('arrow')+'</button></section>'}
function bBtn(action,label,cls='cw87-button',id=''){return '<button type="button" class="'+cls+'" data-b-act="'+action+'" data-b-id="'+esc(id)+'">'+label+'</button>'}
function bField(label,key,value,kind='text',extra=''){
 const val=esc(value??'');return '<label class="cw87-field"><span>'+label+'</span>'+(kind==='textarea'?'<textarea rows="3" data-b-field="'+key+'" '+extra+'>'+val+'</textarea>':'<input type="'+kind+'" data-b-field="'+key+'" value="'+val+'" '+extra+'>')+'</label>';
}
function bHeader(label,content){overlay.innerHTML='<div class="cw81-screen-head cw811-clean-title"><h2>Ciao, Quiz!</h2></div><div class="cw88-subhead">'+(betaPage==='home'?'':'<button type="button" class="cw866-back" data-b-act="back">'+ico('back')+' Назад</button>')+'<small>'+esc(label)+'</small></div>'+(betaMessage?'<div role="status" class="cw87-message">'+esc(betaMessage)+'</div>':'')+content}
function betaList(){
 return '<div class="cw863-heading"><h3>Мои пакеты</h3><span>'+betaPackages.length+' / 30</span></div>'+bBtn('new-package','+ Создать пакет с нуля','cw86-primary')+(betaPackages.length?betaPackages.map(p=>'<section class="cw87-pack"><div><h3>'+esc(p.title)+'</h3><p>'+esc(p.description||'Без описания')+'</p><small>'+esc(p.month||'Месяц не задан')+' · '+p.questions.length+'/20 · '+(p.published?'Опубликован':'Черновик')+'</small></div><div class="cw87-actions">'+bBtn('edit-package','Редактировать','cw87-button',p.id)+bBtn('play-package','Тестировать','cw87-button',p.id)+bBtn('delete-package','Удалить','cw87-danger',p.id)+'</div>'+(betaDelete===p.id?'<div class="cw87-confirm">Удалить весь пакет? '+bBtn('confirm-package','Да, удалить','cw87-danger',p.id)+bBtn('cancel-delete','Отмена')+'</div>':'')+'</section>').join(''):'<section class="cw87-pack"><h3>Здесь появятся твои пакеты</h3><p>Создай первый пакет, добавь вопросы и сохрани его на сервере.</p></section>')+bBtn('reload','Обновить список');
}
function betaPackageHtml(){const p=betaDraft;return bField('Название пакета','title',p.title)+bField('Описание','description',p.description,'textarea')+bField('Месяц квиза','month',p.month||currentMonth(),'month')+'<div class="cw88-status">'+(p.published?'Опубликован':'Черновик')+' · '+p.questions.length+'/20</div>'+'<div class="cw863-heading"><h3>Вопросы</h3><span>'+p.questions.length+' / 20</span></div>'+p.questions.map((q,i)=>'<section class="cw87-pack cw87-question-row"><small>'+String(i+1).padStart(2,'0')+' · '+esc(betaTypes[q.type])+'</small><b>'+esc(q.prompt)+'</b><div class="cw87-actions">'+bBtn('edit-question','Изменить','cw87-button',q.id)+bBtn('move-up','↑','cw87-button',q.id)+bBtn('move-down','↓','cw87-button',q.id)+bBtn('delete-question','Удалить','cw87-danger',q.id)+'</div>'+(betaDelete===q.id?'<div class="cw87-confirm">Удалить вопрос? '+bBtn('confirm-question','Да','cw87-danger',q.id)+bBtn('cancel-delete','Нет')+'</div>':'')+'</section>').join('')+bBtn('new-question','+ Добавить вопрос','cw86-primary')+bBtn('preview-package','Предпросмотр пакета')+bBtn('save-package',betaBusy?'Сохраняем…':'Сохранить черновик','cw86-primary')+bBtn('publish-package','Опубликовать квиз','cw86-primary');
}
function questionDraft(q){return q?{...clone(q),choices:(q.options||[]).map(v=>({label:v,correct:(q.answers||[]).includes(v)})),answerText:(q.answers||[]).join('\n'),numeric:q.answers?.[0]??'',bool:q.answers?.[0]==='Миф'?'Миф':'Правда',orderText:(q.options||[]).join('\n'),pairsText:(q.pairs||[]).map(p=>p.left+' | '+p.right).join('\n')}:{id:uid(),type:'single',prompt:'',note:'',image:'',choices:[{label:'',correct:true},{label:'',correct:false},{label:'',correct:false},{label:'',correct:false}],answerText:'',numeric:'',bool:'Правда',orderText:'',pairsText:'',tolerance:0,seconds:30}}
function betaQuestionHtml(){const q=betaQuestion;let fields='';
 if(q.type==='single'||q.type==='multi'){fields='<p>Отметь правильные варианты.</p>'+q.choices.map((o,i)=>'<div class="cw87-choice"><input type="'+(q.type==='single'?'radio':'checkbox')+'" name="qcorrect" data-b-correct="'+i+'" '+(o.correct?'checked':'')+' aria-label="Правильный вариант '+(i+1)+'"><input data-b-choice="'+i+'" value="'+esc(o.label)+'" placeholder="Вариант '+(i+1)+'">'+bBtn('remove-choice','×','cw87-danger',String(i))+'</div>').join('')+bBtn('add-choice','+ Вариант')}
 if(q.type==='boolean')fields='<label class="cw87-field"><span>Правильный ответ</span><select data-b-field="bool"><option '+(q.bool==='Правда'?'selected':'')+'>Правда</option><option '+(q.bool==='Миф'?'selected':'')+'>Миф</option></select></label>';
 if(q.type==='text')fields=bField('Допустимые ответы — каждый с новой строки','answerText',q.answerText,'textarea','placeholder="Милан"');
 if(q.type==='number')fields=bField('Правильное число','numeric',q.numeric,'text','inputmode="decimal"')+bField('Допустимая погрешность','tolerance',q.tolerance,'number','min="0" step="any"');
 if(q.type==='order')fields=bField('Элементы в правильном порядке — по одному на строку','orderText',q.orderText,'textarea');
 if(q.type==='match')fields=bField('Пары: левая часть | правая часть — по одной паре на строку','pairsText',q.pairsText,'textarea','placeholder="Милан | Италия"');
 return '<label class="cw87-field"><span>Тип вопроса</span><select data-b-field="type">'+Object.entries(betaTypes).map(([k,v])=>'<option value="'+k+'" '+(q.type===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+bField('Текст вопроса','prompt',q.prompt,'textarea')+bField('Изображение (необязательно, HTTPS-ссылка)','image',q.image,'url')+bField('Время ответа, секунд (5–300)','seconds',q.seconds??30,'number','min="5" max="300" step="1"')+fields+bField('Пояснение после ответа','note',q.note,'textarea')+bBtn('save-question','Сохранить вопрос','cw86-primary')+bBtn('cancel-question','Отмена');
}
const lineValues=s=>String(s??'').split('\n').map(s=>s.trim()).filter(Boolean);
const norm=s=>String(s??'').normalize('NFKC').trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ');
const uniq=a=>new Set(a).size===a.length;
function buildQuestion(q){
 const p={id:q.id,type:q.type,prompt:q.prompt.trim(),note:q.note.trim(),image:q.image.trim(),options:[],answers:[],pairs:[],tolerance:0,seconds:Number(q.seconds??30)};
 if(!Number.isInteger(p.seconds)||p.seconds<5||p.seconds>300)throw Error('Укажи время от 5 до 300 секунд');
 if(!p.prompt)throw Error('Введи текст вопроса');
 if(p.image&&!/^https:\/\/[^ \s]+$/i.test(p.image))throw Error('Для изображения нужна HTTPS-ссылка');
 if(q.type==='single'||q.type==='multi'){const opts=q.choices.filter(o=>o.label.trim());p.options=opts.map(o=>o.label.trim());p.answers=opts.filter(o=>o.correct).map(o=>o.label.trim());if(p.options.length<2||p.options.length>12||!uniq(p.options)||(q.type==='single'?p.answers.length!==1:p.answers.length<2))throw Error('Заполни варианты и отметь правильные ответы')}
 if(q.type==='boolean'){p.options=['Правда','Миф'];p.answers=[q.bool]}
 if(q.type==='text'){p.answers=lineValues(q.answerText);if(!p.answers.length)throw Error('Укажи хотя бы один допустимый ответ')}
 if(q.type==='number'){const n=q.numeric.trim().replace(',','.');p.tolerance=Number(q.tolerance);if(!n||!Number.isFinite(Number(n))||!Number.isFinite(p.tolerance)||p.tolerance<0)throw Error('Проверь число и погрешность');p.answers=[n]}
 if(q.type==='order'){p.options=lineValues(q.orderText);if(p.options.length<2||p.options.length>12||!uniq(p.options))throw Error('Нужно от 2 до 12 разных элементов');p.answers=p.options.slice()}
 if(q.type==='match'){p.pairs=lineValues(q.pairsText).map(s=>{const a=s.split('|').map(v=>v.trim());return {left:a.length===2?a[0]:'',right:a.length===2?a[1]:''}});if(p.pairs.length<2||p.pairs.length>10||p.pairs.some(x=>!x.left||!x.right)||!uniq(p.pairs.map(x=>x.left))||!uniq(p.pairs.map(x=>x.right)))throw Error('Нужно от 2 до 10 уникальных пар в формате А | Б')}
 return p;
}
function gradeQuestion(q,value){
 if(q.type==='single'||q.type==='multi'||q.type==='boolean')return Array.isArray(value)&&value.length===q.answers.length&&uniq(value)&&q.answers.every(a=>value.includes(a));
 if(q.type==='text')return !!norm(value)&&q.answers.some(a=>norm(a)===norm(value));
 if(q.type==='number'){const text=String(value??'').trim().replace(',','.');return !!text&&Number.isFinite(Number(text))&&Math.abs(Number(text)-Number(q.answers[0]))<=q.tolerance+1e-10}
 if(q.type==='order')return Array.isArray(value)&&value.length===q.answers.length&&value.every((a,i)=>a===q.answers[i]);
 if(q.type==='match')return q.pairs.every((p,i)=>value?.[i]===p.right);
 return false;
}
function prepareBetaQuestion(){const g=betaGame,q=g.pack.questions[g.index];g.selected=[];g.text='';g.matches={};g.judged=null;g.expired=false;g.deadline=Date.now()+(q.seconds??30)*1000;g.options=shuffle(q.options||[],Math.random);g.rights=shuffle((q.pairs||[]).map(p=>p.right),Math.random)}
function startBeta(p,returnPage){if(!p.questions.length)throw Error('Добавь хотя бы один вопрос');betaGame={pack:clone(p),index:0,score:0,done:false,returnPage,ranked:false};prepareBetaQuestion();betaPage='play';betaMessage='';draw()}
function betaPlayHtml(){const g=betaGame;if(g.done)return '<section class="cw863-result-card"><div class="cw863-kicker"><i></i> ТЕСТ ПАКЕТА</div><h2>'+esc(g.pack.title)+'</h2><div class="cw863-result-ring" style="--score:'+Math.round(g.score/g.pack.questions.length*100)+'%"><div><strong>'+g.score+'</strong><span>ИЗ '+g.pack.questions.length+'</span></div></div><p>'+(g.ranked?'Результат сохранён в рейтинге месяца.':'Предпросмотр не влияет на рейтинг.')+'</p>'+(g.ranked&&ranked?.feedback?'<div class="cw863-feedback '+(ranked.feedback.correct?'correct':'incorrect')+'"><span>'+ico(ranked.feedback.correct?'check':'cross')+'</span><div><b>'+(ranked.feedback.correct?'Последний ответ правильный!':ranked.feedback.expired?'Время вышло':'Последний ответ неверный')+'</b></div></div>':'')+'</section>'+bBtn('finish-play',g.ranked?'К квизу месяца':'Вернуться к пакету','cw86-primary');
 const q=g.pack.questions[g.index],done=g.judged!==null,disabled=done||rankBusy?'disabled':'';
 let answers='';
 if(['single','multi','boolean','order'].includes(q.type)){if(q.type==='order')answers='<div class="cw87-order">'+(g.selected.length?g.selected.map((s,i)=>'<div>'+String(i+1)+'. '+esc(s)+'</div>').join(''):'Выбирай элементы в правильном порядке')+'</div>'+(!done?bBtn('undo-order','Отменить последний'): '');
 answers+=g.options.map((o,i)=>{const picked=g.selected.includes(o),klass=done&&q.type!=='order'?((q.answers||[]).includes(o)?'right':picked?'wrong':''):picked?'cw87-picked':'';return '<button type="button" class="cw86-answer '+klass+'" data-b-act="pick" data-b-id="'+i+'" '+disabled+' '+(q.type==='order'&&picked?'disabled':'')+'><span class="cw863-answer-letter">'+(picked?ico('check'):String.fromCharCode(65+i))+'</span><b>'+esc(o)+'</b></button>'}).join('')}
 if(q.type==='text'||q.type==='number')answers='<label class="cw87-field"><span>Твой ответ</span><input data-b-field="play-text" value="'+esc(g.text)+'" '+(q.type==='number'?'inputmode="decimal"':'')+' '+disabled+' placeholder="Введи ответ"></label>';
 if(q.type==='match')answers=q.pairs.map((p,i)=>'<label class="cw87-field"><span>'+esc(p.left)+'</span><select data-b-match="'+i+'" '+disabled+'><option value="">Выбери соответствие</option>'+g.rights.map(v=>'<option value="'+esc(v)+'" '+(g.matches[i]===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>').join('');
 const right=done?(q.type==='match'?q.pairs.map(p=>p.left+' — '+p.right).join('; '):(q.answers||[]).join(q.type==='order'?' → ':' / ')):'';
 return '<div class="cw86-progress"><span>'+esc(g.pack.title)+'</span><b>'+(g.index+1)+' / '+g.pack.questions.length+'</b></div>'+(!done?timerHtml(q.seconds??30):'')+'<progress value="'+(g.index+(done?1:0))+'" max="'+g.pack.questions.length+'"></progress><section class="cw863-question-card"><small>'+esc(betaTypes[q.type].toUpperCase())+'</small><h2>'+esc(q.prompt)+'</h2>'+(q.image?'<img class="cw87-question-image" src="'+esc(q.image)+'" alt="Изображение к вопросу" loading="lazy" referrerpolicy="no-referrer">':'')+'</section>'+answers+(done?'<div class="cw863-feedback '+(g.judged?'correct':'incorrect')+'" role="status"><span>'+ico(g.judged?'check':'cross')+'</span><div><b>'+(g.judged?'Правильно!':(g.expired?'Время вышло. ':'Неверно. ')+'Правильный ответ: '+esc(right))+'</b><p>'+esc(q.note||'')+'</p></div></div>'+bBtn('next-beta',g.index+1===g.pack.questions.length?'Результат':'Следующий вопрос','cw86-primary'):g.timeoutError?bBtn('retry-timeout','Повторить отправку','cw86-primary'):bBtn('submit-beta','Ответить','cw86-primary'));
}
function drawBeta(){if(!overlay)return;const y=main.scrollTop||0;if(betaPage==='list')bHeader('Админка · пакеты',betaList());else if(betaPage==='package')bHeader('Редактор пакета',betaPackageHtml());else if(betaPage==='question')bHeader('Редактор вопроса',betaQuestionHtml());else if(betaPage==='play')bHeader(betaGame?.ranked?'Квиз месяца':'Предпросмотр пакета',betaPlayHtml());else if(betaPage==='ranking')bHeader('Рейтинг месяца',rankHtml());main.scrollTop=y;syncTimer()}
async function saveBetaPackages(items){if(betaBusy)return;betaBusy=true;betaMessage='';draw();try{applyPackages(await betaApi('quiz_beta_save',{revision:betaRevision,packages:items}));betaPage='list';betaDraft=null;betaDelete='';betaMessage='Изменения сохранены на сервере'}catch(e){betaMessage=e.message}finally{betaBusy=false;draw()}}
async function betaAction(act,id){if(!enabled||!overlay||betaBusy||rankBusy)return;betaMessage='';try{
 const pack=betaPackages.find(p=>p.id===id),q=betaDraft?.questions.find(q=>q.id===id);
 if(act==='list'||act==='reload'){betaPage='list';betaDelete='';betaBusy=true;draw();try{applyPackages(await betaApi('quiz_beta_list'))}finally{betaBusy=false}}
 else if(act==='new-package'){if(betaPackages.length>=30)throw Error('Максимум 30 пакетов');betaDraft={id:uid(),title:'',description:'',questions:[],month:currentMonth(),published:false};betaPage='package'}
 else if(act==='edit-package'&&pack){betaDraft=clone(pack);betaPage='package'}
 else if(act==='new-question'){if(betaDraft.questions.length>=20)throw Error('Максимум 20 вопросов');betaQuestion=questionDraft();betaPage='question'}
 else if(act==='edit-question'&&q){betaQuestion=questionDraft(q);betaPage='question'}
 else if(act==='add-choice'){if(betaQuestion.choices.length<12)betaQuestion.choices.push({label:'',correct:false})}
 else if(act==='remove-choice'){if(betaQuestion.choices.length>2)betaQuestion.choices.splice(Number(id),1)}
 else if(act==='save-question'){const row=buildQuestion(betaQuestion),i=betaDraft.questions.findIndex(q=>q.id===row.id);if(i<0)betaDraft.questions.push(row);else betaDraft.questions[i]=row;betaQuestion=null;betaPage='package'}
 else if(act==='cancel-question'){betaQuestion=null;betaPage='package'}
 else if(act==='move-up'||act==='move-down'){const i=betaDraft.questions.findIndex(q=>q.id===id),j=i+(act==='move-up'?-1:1);if(i>=0&&j>=0&&j<betaDraft.questions.length)[betaDraft.questions[i],betaDraft.questions[j]]=[betaDraft.questions[j],betaDraft.questions[i]]}
 else if(act==='delete-package'||act==='delete-question')betaDelete=id;
 else if(act==='cancel-delete')betaDelete='';
 else if(act==='confirm-question'&&betaDelete===id){betaDraft.questions=betaDraft.questions.filter(q=>q.id!==id);betaDelete=''}
 else if(act==='confirm-package'&&betaDelete===id){await saveBetaPackages(betaPackages.filter(p=>p.id!==id));return}
 else if(act==='save-package'||act==='publish-package'){if(!betaDraft.title.trim())throw Error('Введи название пакета');if(!betaDraft.month)throw Error('Укажи месяц');if(act==='publish-package'&&betaDraft.questions.length!==20)throw Error('Для публикации нужно ровно 20 вопросов');betaDraft.published=act==='publish-package';const items=betaPackages.some(p=>p.id===betaDraft.id)?betaPackages.map(p=>p.id===betaDraft.id?betaDraft:p):[...betaPackages,betaDraft];await saveBetaPackages(items);return}
 else if(act==='preview-package'){startBeta(betaDraft,'package');return}
 else if(act==='play-package'&&pack){startBeta(pack,'list');return}
 else if(act==='ranking'){betaPage='ranking';draw();await refreshMonthly();return}
 else if(act==='monthly-start'){await monthlyAction('quiz_monthly_start');return}
 else if(act==='retry-timeout'){await monthlyAction('quiz_monthly_answer',{id:ranked.id,index:ranked.index,answer:null});return}
 else if(act==='pick'&&betaGame?.judged===null){const g=betaGame,q=g.pack.questions[g.index],v=g.options[Number(id)];if(v===undefined)return;if(q.type==='order'){if(!g.selected.includes(v))g.selected.push(v)}else if(q.type==='multi'){g.selected=g.selected.includes(v)?g.selected.filter(x=>x!==v):[...g.selected,v]}else g.selected=[v]}
 else if(act==='undo-order'&&betaGame?.judged===null)betaGame.selected.pop();
 else if(act==='submit-beta'&&betaGame?.judged===null){const g=betaGame,q=g.pack.questions[g.index],v=['text','number'].includes(q.type)?g.text:q.type==='match'?g.matches:g.selected;if(q.type==='match'&&q.pairs.some((p,i)=>!g.matches[i])||q.type==='order'&&g.selected.length!==q.options.length||['text','number'].includes(q.type)&&!String(v).trim()||['single','multi','boolean'].includes(q.type)&&!g.selected.length)throw Error('Сначала введи или выбери ответ');if(g.ranked){await monthlyAction('quiz_monthly_answer',{id:ranked.id,index:ranked.index,answer:v});return}g.expired=Date.now()>=g.deadline;g.judged=!g.expired&&gradeQuestion(q,v);if(g.judged)g.score++;quizHaptic(g.judged)}
 else if(act==='next-beta'&&betaGame?.judged!==null){if(betaGame.ranked){await monthlyAction('quiz_monthly_next',{id:ranked.id,index:ranked.index});return}if(betaGame.index+1===betaGame.pack.questions.length)betaGame.done=true;else{betaGame.index++;prepareBetaQuestion()}}
 else if(act==='finish-play'){betaPage=betaGame.returnPage;betaGame=null;stopTimer();if(betaPage==='home'){await refreshMonthly();return}}
 else if(act==='back'){if(betaPage==='question'){betaQuestion=null;betaPage='package'}else if(betaPage==='play'){betaPage=betaGame.returnPage;betaGame=null;stopTimer();if(betaPage==='home'){await refreshMonthly();return}}else if(betaPage==='package'){betaDraft=null;betaPage='list'}else{betaPage='home';game=null;await refreshMonthly();return}betaDelete=''}
 }catch(e){betaMessage=e.message||'Ошибка'}draw()}
root.addEventListener('click',e=>{const b=e.target.closest?.('[data-b-act]');if(!b||!overlay?.contains(b))return;e.preventDefault();betaAction(b.dataset.bAct,b.dataset.bId||'')});
root.addEventListener('input',e=>{const t=e.target;if(!overlay?.contains(t))return;const k=t.dataset.bField;if(k==='play-text'&&betaGame){betaGame.text=t.value;return}if(t.dataset.bChoice!==undefined&&betaQuestion){betaQuestion.choices[Number(t.dataset.bChoice)].label=t.value;return}if(!k||k==='type'||k==='bool')return;if(betaPage==='question'&&betaQuestion)betaQuestion[k]=t.value;else if(betaPage==='package'&&betaDraft)betaDraft[k]=t.value});
root.addEventListener('change',e=>{const t=e.target;if(!overlay?.contains(t))return;const k=t.dataset.bField;if(t.dataset.bMatch!==undefined&&betaGame){betaGame.matches[Number(t.dataset.bMatch)]=t.value;return}if(t.dataset.bCorrect!==undefined&&betaQuestion){const i=Number(t.dataset.bCorrect);if(betaQuestion.type==='single')betaQuestion.choices.forEach((v,n)=>v.correct=n===i);else betaQuestion.choices[i].correct=t.checked;return}if(k==='type'&&betaQuestion){betaQuestion.type=t.value;if(t.value==='single'){let found=false;betaQuestion.choices.forEach(o=>{if(o.correct&&!found)found=true;else o.correct=false})}draw()}else if(k==='bool'&&betaQuestion)betaQuestion.bool=t.value});


function currentMonth(){return monthly?.month||new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit'}).format(new Date())}
function monthLabel(m){const d=new Date(m+'-01T12:00:00Z');return Number.isNaN(+d)?m:d.toLocaleDateString('ru-RU',{month:'long',year:'numeric',timeZone:'Europe/Rome'})}
async function refreshMonthly(){
 if(monthlyLoading)return;monthlyLoading=true;
 try{monthly=await betaApi('quiz_monthly_status');ranked=monthly.attempt;betaMessage=''}catch(e){betaMessage=e.message}
 finally{monthlyLoading=false;draw()}
}
function drawHome(){
 const a=monthly?.attempt,ready=monthly?.available||a;
 const text=a?.done?'Квиз пройден · '+a.score+'/20':a?'Продолжить прохождение':ready?'Начать квиз':'Квиз ещё не опубликован';
 const hero='<section class="cw863-quiz-hero"><div class="cw863-kicker"><i></i> ЕЖЕМЕСЯЧНЫЙ КВИЗ</div><div class="cw863-hero-title">'+esc(monthLabel(currentMonth()))+'</div><p>'+esc(monthly?.title||a?.title||'Новый пакет вопросов об итальянском футболе')+'</p><div class="cw863-tricolor"><i></i><i></i><i></i></div><div class="cw88-meta"><span>20 вопросов</span><span>Таймер на вопрос</span></div></section>';
 bHeader('Квиз месяца',hero+'<section class="cw87-pack"><h3>'+esc(text)+'</h3><p>'+(a?.done?'Результат учтён в рейтинге.':ready?'Одна зачётная попытка. Время ответа ограничено.':'Создай и опубликуй пакет из 20 вопросов в админке.')+'</p>'+(ready&&!a?.done?bBtn('monthly-start',text,'cw86-primary'):'')+'</section>'+bBtn('ranking','Рейтинг месяца '+ico('arrow'),'cw86-primary')+bBtn('list','Админка · пакеты '+ico('arrow'),'cw87-button'));
 stopTimer();
}
function rankHtml(){
 const rows=(monthly?.ranking||[]).slice().sort((a,b)=>b.score-a.score||a.elapsedMs-b.elapsedMs);
 return '<section class="cw87-pack"><h3>'+esc(monthLabel(currentMonth()))+'</h3><p>Сначала правильные ответы, затем суммарное время ответа.</p>'+(rows.length?rows.map((r,i)=>'<div class="cw88-rank"><strong>'+String(i+1).padStart(2,'0')+'</strong><b>'+esc(r.name)+'</b><span>'+r.score+'/20</span><small>'+Math.round(r.elapsedMs/1000)+' сек.</small></div>').join(''):'<p>Пока нет завершённых попыток.</p>')+'</section><p class="cw86-foot">Закрытая бета · в рейтинге пока только администратор.</p>';
}
function applyAttempt(a){
 if(!a)return;ranked=a;
 const offset=Number(a.serverNow||Date.now())-Date.now(),q=a.question||{},questions=Array.from({length:a.count},()=>({}));if(a.question)questions[a.index]={...q,answers:q.answers||[],pairs:q.pairs||[]};
 const g={ranked:true,pack:{title:a.title,questions},index:a.index,score:a.score,done:a.done,returnPage:'home',judged:a.feedback?a.feedback.correct:null,expired:!!a.feedback?.expired,deadline:a.deadline-offset,selected:[],text:'',matches:{},options:shuffle(q.options||[],Math.random),rights:shuffle(q.rights||[],Math.random)};
 betaGame=g;betaPage='play';betaMessage='';main.scrollTop=0;draw();
}
async function monthlyAction(action,extra={}){
 if(rankBusy)return;rankBusy=true;
 try{const data=await betaApi(action,extra);if(!overlay?.isConnected)return;applyAttempt(data.attempt);if(action==='quiz_monthly_answer'&&data.attempt?.feedback)quizHaptic(data.attempt.feedback.correct)}
 catch(e){betaMessage=e.message;if(betaGame&&action==='quiz_monthly_answer'&&Date.now()>=betaGame.deadline)betaGame.timeoutError=true}
 finally{rankBusy=false;if(overlay?.isConnected)draw()}
}
function timerHtml(seconds){return '<div class="cw88-timer"><div><small>Осталось времени</small><strong data-b-seconds>'+seconds+' с</strong></div><div class="cw88-timer-track"><i data-b-timerbar style="width:100%"></i></div></div>'}
function stopTimer(){if(timerInterval)clearInterval(timerInterval);timerInterval=0}
function syncTimer(){
 stopTimer();const g=betaGame;
 if(betaPage!=='play'||!g||g.done||g.judged!==null||g.timeoutError||!overlay?.isConnected)return;
 const tick=()=>{if(betaGame!==g||!overlay?.isConnected||betaPage!=='play'){stopTimer();return}
 const left=Math.max(0,g.deadline-Date.now()),q=g.pack.questions[g.index],max=(q.seconds??30)*1000;
 const t=overlay.querySelector('[data-b-seconds]'),bar=overlay.querySelector('[data-b-timerbar]');if(t)t.textContent=Math.ceil(left/1000)+' с';if(bar)bar.style.width=(100*Math.min(1,left/max))+'%';if(t)t.closest('.cw88-timer')?.classList.toggle('urgent',left<=5000);
 if(left<=0&&!rankBusy){stopTimer();if(g.ranked){monthlyAction('quiz_monthly_answer',{id:ranked.id,index:ranked.index,answer:null})}else{g.expired=true;g.judged=false;quizHaptic(false);draw()}}
 };
 timerInterval=setInterval(tick,200);tick();
}
window.__ciaoQuizRouteRender=function(){
 if(!enabled||!window.__ciaoQuizBetaContext?.().allowed)return false;
 if(overlay?.isConnected)return true;
 betaPage='home';betaDraft=null;betaQuestion=null;betaGame=null;betaMessage='';
 overlay=document.createElement('section');overlay.className='cw86-quiz cw88-inline';
 main.replaceChildren(overlay);main.scrollTop=0;draw();refreshMonthly();return true;
};
window.__ciaoQuizRouteLeave=function(){stopTimer();overlay=null;betaPage='home';betaDraft=null;betaQuestion=null;betaGame=null};
window.__ciaoQuizRouteBack=function(){if(betaPage==='home')return false;betaAction('back','');return true};
function mount(){
 const old=main.querySelector('[data-q-beta-launch]'),ctx=window.__ciaoQuizBetaContext?.();
 if(!ctx?.allowed){enabled=false;old?.remove();return}
 if(!enabled){verifyBeta();old?.remove();return}
 if(root.dataset.cwScreen!=='predict'||root.matches('.match-center-open,.club-profile-open,.subscription-locked')){old?.remove();return}
 if(old||!main.children.length||main.querySelector('.cw38-skeleton-screen,.cw73-deliberate-loading'))return;
 const b=document.createElement('button');b.type='button';b.className='cw86-launch';b.dataset.qBetaLaunch='1';b.innerHTML='<span class="cw86-mark">'+ico('training')+'</span><span><b>Ciao, Quiz!</b><small>Ежемесячный квиз · закрытая бета</small></span><span class="cw86-arrow" aria-hidden="true">'+ico('arrow')+'</span>';
 const target=main.querySelector('.cw-home-user-card,.cw211-favorite-panel,.hero');if(target&&target.parentElement===main)target.after(b);else main.prepend(b);
}
root.addEventListener('click',e=>{if(e.target.closest?.('[data-q-beta-launch]')&&enabled){e.preventDefault();window.__ciaoQuizOpenRoute?.()}});
let pending=false;function queue(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;mount()})}
const obs=new MutationObserver(queue);obs.observe(main,{childList:true});obs.observe(root,{attributes:true,attributeFilter:['data-cw-screen','class']});root.dataset.cw86QuizLoaded='1';queue();
})();
