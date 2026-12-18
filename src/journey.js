// Rebuild from the active profile so imports, corrections and undo stay consistent.
function journeyStats(profile, today, dateKey, move) {
  const days = new Map();
  function add(stamp, tasks, seconds) {
    if (!stamp || !Number.isFinite(Date.parse(stamp))) return;
    const key = dateKey(new Date(stamp));
    if (key > today) return;
    const day = days.get(key) || { tasks: 0, seconds: 0 };
    day.tasks += tasks;
    day.seconds += seconds;
    days.set(key, day);
  }
  for (const task of profile.tasks || [])
    if (task.status === 'done') add(task.completedAt, 1, 0);
  for (const session of profile.focusSessions || [])
    if (session.durationSeconds > 0) add(session.endedAt, 0, Number(session.durationSeconds));
  const wins = new Set([...days.keys()].sort().filter(key => {
    const d = days.get(key);
    return d.tasks || d.seconds >= 600;
  }));
  let best = 0, run = 0, last;
  for (const key of wins) {
    run = last === move(key, -1) ? run + 1 : 1;
    best = Math.max(best, run);
    last = key;
  }
  return { days, wins, best, current: last === today || last === move(today,-1) ? run : 0 };
}

if (typeof module !== 'undefined') module.exports = journeyStats;
else (() => {
  const node = (tag, text, cls = '') => {
    const e = document.createElement(tag);
    e.className = cls;
    e.textContent = text;
    return e;
  };
  function action(label, fn) {
    const b = node('button', label);
    b.type = 'button';
    b.onclick = fn;
    return b;
  }
  function panel(main, full) {
    const nav = document.querySelector('.workspace-navigation');
    if (nav && !nav.dataset.journey) {
      const groups = [...nav.querySelectorAll('.navigation-group-items')];
      const find = id => nav.querySelector('.nav-item[data-view="'+id+'"]');
      const daily = find('today')?.parentElement;
      const library = find('planner')?.parentElement;
      if (daily && library && daily !== library && groups.includes(daily)) {
        for (const id of ['today','focus','insights','goals']) if (find(id)) daily.append(find(id));
        for (const id of ['calendar','tasks','activities','planner']) if (find(id)) library.append(find(id));
        daily.previousElementSibling.textContent = 'MI RITMO';
        library.previousElementSibling.textContent = 'ORGANIZAR';
        nav.dataset.journey = 'true';
      }
    }
    const today = localDate();
    const { days, wins, best, current } = journeyStats(state.profile, today, localDate, shiftDate);
    const done = wins.has(today);
    const box = node('section', '', 'journey');
    const title = node('div', '', 'j-head');
    const lead = node('div', '');
    lead.append(node('small', full ? 'HISTORIAL PERSONAL' : 'RETO DIARIO'),
      node('h2', full ? 'Tu constancia' : done ? '¡Ruta completada!' : 'Camino al lago'));
    title.append(lead, node('strong', current + (current === 1 ? ' día de racha' : ' días de racha')));
    box.append(title);
    const summary = key => {
      const d = days.get(key);
      return (d?.tasks || 0) + ' tareas · ' + Math.floor((d?.seconds || 0)/60) + ' min de Focus';
    };
    if (!full) {
      const missions=[
        ['Doble salto',2,15],['Sprint de lectura',1,10],['Tres cumbres',3,25],
        ['Cruza el bosque',2,20],['Pausa digital',1,15],['Ruta larga',3,30],
        ['Último tramo',2,10],['Expedición',3,20],['Un paso pequeño',1,5]
      ];
      const [mission,target,minutes]=missions[Math.floor(Date.parse(today)/86400000)%missions.length];
      const d=days.get(today)||{tasks:0,seconds:0};
      const bonus=d.tasks>=target||d.seconds>=minutes*60;
      const score=Math.min(100,Math.floor(100*Math.max(d.tasks/target,d.seconds/(60*minutes))));
      lead.lastChild.textContent=(bonus?'★ ':'')+mission+' · '+score+'%';
      box.append(node('p',bonus?'¡Insignia del día! '+summary(today):
        'Consigue la estrella con '+target+(target===1?' tarea':' tareas')+' o '+minutes+' min de Focus. '+summary(today)));
      box.append(node('small',done?'✓ Racha protegida hoy':'Racha · 1 tarea o 10 min de Focus'));
      const row = node('div', '', 'j-actions');
      for (const [view,label] of [['focus','Ir a Focus'],['tasks','Ver tareas'],['insights','Mi racha']]) {
        const b = action(label, () => document.querySelector('.nav-item[data-view="'+view+'"]')?.click());
        row.append(b);
      }
      row.append(action('Memoria diaria',()=>{
        const dialog=node('dialog','','crew');
        const grid=node('div','','memory-grid');
        const message=node('p','Encuentra las parejas con el menor número de intentos.');
        const seed=Math.floor(Date.parse(today)/86400000);
        const icons=Array.from(['🍃🌱🌵🌴🌾🌻','🐳🐙🐠🐚🦀🐬','🌙⭐☁🌎☀⚡'][seed%3]);
        let random=seed,first=null,busy=false,pairs=0,tries=0;
        const deck=icons.concat(icons);
        for(let i=deck.length-1;i>0;i--){
          random=(random*16807)%2147483647;
          const j=random%(i+1);
          [deck[i],deck[j]]=[deck[j],deck[i]];
        }
        for(const [i,symbol] of deck.entries()){
          const card=action('?',()=>{
            if(busy||card===first||card.disabled)return;
            card.textContent=symbol;
            if(!first){first=card;return;}
            tries++;
            if(first.textContent===symbol){
              first.disabled=card.disabled=true;first=null;pairs++;
            }else{
              busy=true;setTimeout(()=>{first.textContent=card.textContent='?';first=null;busy=false;},700);
            }
            message.textContent=(pairs===6?'¡Completado! ':pairs+'/6 parejas · ')+tries+' intentos';
          });
          card.title='Carta '+(i+1);grid.append(card);
        }
        dialog.append(node('h2','Memoria diaria'),message,grid,action('Cerrar',()=>dialog.close()));
        dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
      }));
      // Each completed day reveals one segment of the panorama.
      const trail = node('div','','j-trail');
      const monday = shiftDate(today,-((new Date().getDay()+6)%7));
      if (Math.floor(Date.parse(monday) / 604800000) % 2) trail.classList.add('j-valley');
      for (let i=0;i<7;i++) {
        const key = shiftDate(monday,i);
        const segment = node('span','LMXJVSD'[i]+' '+Number(key.slice(-2)),wins.has(key)?'won':'');
        segment.title = key+' · '+summary(key);
        if (key===today) segment.setAttribute('aria-current','date');
        segment.setAttribute('aria-label',segment.title+(wins.has(key)?' · Cumplido':''));
        trail.append(segment);
      }
      box.append(trail,node('small','Cada día cumplido revela una parte del paisaje de esta semana.'),row);
      const hero = main.querySelector('.welcome-card');
      if (hero) {
        hero.classList.add('j-lake');
        hero.classList.toggle('j-sun', bonus);
        const pair = node('div','','j-pair'); hero.before(pair); pair.append(hero,box);
      } else main.prepend(box);
    } else {
      const monthBar = node('div','','j-head');
      const grid = node('div','','j-grid');
      const detail = node('p','');
      detail.setAttribute('aria-live','polite');
      let month = today.slice(0,7)+'-01';
      const label = node('b','');
      const prev = action('‹',()=>draw(shiftDate(month,-1).slice(0,7)+'-01'));
      const next = action('›',()=>draw(shiftDate(month,31).slice(0,7)+'-01'));
      prev.setAttribute('aria-label','Mes anterior');
      next.setAttribute('aria-label','Mes siguiente');
      monthBar.append(prev,label,next);
      function draw(first) {
        month = first;
        next.disabled = first.slice(0,7) === today.slice(0,7);
        const start = new Date(first+'T12:00:00');
        label.textContent = start.toLocaleDateString('es-MX',{month:'long',year:'numeric'});
        grid.replaceChildren(...Array.from('LMXJVSD', x=>node('small',x)));
        let count = 0;
        for(let k=first; k.slice(0,7)===first.slice(0,7); k=shiftDate(k,1)) {
          const hit = wins.has(k);
          if(hit) count++;
          const status = k>today ? 'Próximo' : hit ? 'Cumplido' : k===today ? 'En curso' : 'Sin reto completado';
          const line = k+' · '+status+' · '+summary(k);
          const cell = action(String(Number(k.slice(-2))),()=>{
            grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
            cell.setAttribute('aria-pressed','true');
            detail.textContent = line;
          });
          cell.title = line;
          cell.setAttribute('aria-label',line);
          if (hit) cell.className='j-hit';
          if (k===today) cell.setAttribute('aria-current','date');
          if (k===first) cell.style.gridColumnStart = (start.getDay()+6)%7+1;
          cell.disabled = k>today;
          grid.append(cell);
        }
        detail.textContent = count+' días cumplidos este mes. Selecciona una fecha para ver el detalle.';
      }
      draw(month);
      box.append(node('p','Mejor racha · '+best+' días     /     Total · '+wins.size+' días cumplidos'),monthBar,grid,detail,
        node('small','Verde = 1 tarea o 10 min de Focus. Gris = sin completar. Hoy tienes hasta medianoche.'));
      main.prepend(box);
    }
  }
  const home = renderToday, stats = renderInsights;
  renderToday = function(main) { home(main); panel(main,false); };
  renderInsights = function(main) { stats(main); panel(main,true); };
})();

if (typeof document !== 'undefined') (() => {
  const el=(tag,text='',cls='')=>{
    const n=document.createElement(tag);
    n.textContent=text;n.className=cls;return n;
  };
  const btn=(text,action)=>{
    const b=el('button',text);b.type='button';b.onclick=action;return b;
  };
  const people=()=>state.snapshot.profiles.map(p=>p.id===state.profile.id?state.profile:p);
  const go=id=>document.querySelector('.nav-item[data-view="'+id+'"]')?.click();
  const remaining=f=>getFocusRemainingSeconds(f);
  function clocks(root){
    root.replaceChildren();
    for(const p of people()){
      const f=p.activeFocus;
      if(!f)continue;
      const t=remaining(f);
      root.append(el('span',p.name+' · '+(f.pausedAt?'Pausa ':f.isBreak?'Descanso ':'')+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')));
    }
  }
  function room(mode){
    const dialog=el('dialog','','crew');
    const focus=mode==='focus';
    const title=el('input');title.maxLength=90;
    title.placeholder=focus?'Ej. Lectura en familia':'Ej. Preparar la cena';
    title.setAttribute('aria-label','Nombre');
    const when=el('input');when.type='date';when.value=state.selectedDate||localDate();
    when.setAttribute('aria-label','Día de la actividad');
    const minutes=el('select');
    minutes.setAttribute('aria-label','Duración');
    for(const m of [5,10,15,20,25,30,45,60,90])minutes.add(new Option(m+' minutos',m,false,m===25));
    const error=el('p');error.setAttribute('role','alert');
    const close=btn('Cerrar',()=>dialog.close());
    const list=el('div','','crew-list');
    const choices=people().map(p=>{
      const label=el('label'),check=el('input');check.type='checkbox';
      check.disabled=focus&&!!p.activeFocus;
      check.checked=!check.disabled&&p.id===state.profile.id;
      label.append(check,document.createTextNode(p.name+(check.disabled?' · Ocupado':'')));
      list.append(label);return [p.id,check];
    });
    const start=btn(focus?'Iniciar juntos':'Añadir a las agendas',async()=>{
      const ids=choices.filter(([,n])=>n.checked).map(([id])=>id);
      const name=title.value.trim()||(focus?'Focus en familia':'');
      if(!ids.length||!name||(!focus&&!when.value)){error.textContent='Completa los datos y elige al menos un perfil.';return;}
      const group=makeId('family'),now=new Date().toISOString();
      const before=people(),owner=state.profile.id;
      try{
        const proposed=before.map(p=>{
          if(!ids.includes(p.id))return p;
          const copy=structuredClone(p);
          if(focus){
            if(copy.activeFocus)throw Error('Ya hay una sesión en curso.');
            copy.activeFocus={startedAt:now,sessionStartedAt:now,pausedAt:null,elapsedBeforePause:0,
              durationSeconds:Number(minutes.value)*60,activityTitle:name,taskId:null,activityId:null};
          }else{
            const activity=createActivity({name,category:'Familia',durationMinutes:minutes.value});
            const task=createTask({title:name,scheduledDate:when.value,activityId:activity.id,estimatedMinutes:minutes.value});
            task.familyId=group;copy.tasks.push(task);copy.activities.push(activity);
          }
          copy.updatedAt=now;return copy;
        });
        start.disabled=true;dialog.inert=true;
        state.snapshot.profiles=proposed;state.profile=proposed.find(p=>p.id===owner);
        if(!await save()){
          state.snapshot.profiles=before;state.profile=before.find(p=>p.id===owner);
          throw Error('No se pudo guardar el cambio.');
        }
        dialog.close();updateShell();
        if(focus&&ids.includes(owner)){
          startFocusTicker();
          if(typeof syncFocusNotificationSchedule==='function')syncFocusNotificationSchedule();
        }
        showToast(name+' · '+ids.length+' participantes');
      }catch(e){error.textContent=e.message;dialog.inert=false;start.disabled=false;}
    });
    dialog.append(el('h2',focus?'Focus en familia':'Actividad compartida'),
      el('p',focus?'Elige quién empieza ahora. Cada perfil puede pausar o terminar por separado.':'Cada participante recibe la actividad y su propia tarea. El avance se consulta en Familia.'),title);
    if(!focus)dialog.append(when);
    dialog.append(minutes,list);
    if(choices.length===1)dialog.append(el('p','Para sumar participantes, crea otro perfil en Perfiles.'));
    dialog.append(error,start,close);
    document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();
  }

  // Inactive profiles keep their own elapsed time, including across restarts.
  let saving=false;
  setInterval(async()=>{
    if(!state.profile||!state.snapshot||saving)return;
    document.querySelectorAll('.crew-live').forEach(clocks);
    if(document.querySelector('dialog[open]')||state.focusFinishing)return;
    const finished=people().filter(p=>p!==state.profile&&p.activeFocus&&!p.activeFocus.pausedAt&&!remaining(p.activeFocus));
    if(!finished.length)return;
    saving=true;
    try{
      const undo=[];
      for(const p of finished){
        const f=p.activeFocus;
        const session=f.isBreak?null:createFocusSession(f,p.tasks.find(t=>t.id===f.taskId)?.title||'',new Date().toISOString());
        if(session)p.focusSessions.push(session);
        p.activeFocus=null;undo.push([p,f,session]);
      }
      if(!await save()){
        for(const [p,f,s] of undo){
          if(!p.activeFocus)p.activeFocus=f;
          if(s)p.focusSessions=p.focusSessions.filter(x=>x.id!==s.id);
        }
      }else showToast('Sesión terminada · '+finished.map(p=>p.name).join(', '));
    }finally{saving=false;}
  },1000);

  function team(main){
    const groups=new Map();
    for(const p of people())for(const t of p.tasks){
      if(!t.familyId)continue;
      if(!groups.has(t.familyId))groups.set(t.familyId,[]);
      groups.get(t.familyId).push([p.name,t]);
    }
    if(!groups.size)return;
    const detail=el('details','','team-log');
    detail.append(el('summary','Familia · '+groups.size+' actividades compartidas'));
    for(const rows of [...groups.values()].reverse()){
      const t=rows[0][1];
      detail.append(el('h4',t.title+' · '+t.scheduledDate),el('p',rows.map(([name,item])=>(item.status==='done'?'✓ ':'○ ')+name).join('   ·   ')));
    }
    main.querySelector('.vista')?.after(detail);
  }
  function vista(main,id,title,caption,links){
    if(main.querySelector('.ideas-canvas-viewport'))return;
    const head=el('section','','vista v-'+id);
    const info=el('div');info.append(el('small',title),el('h2',caption));
    const actions=el('div','','vista-actions');
    for(const [label,view] of links)actions.append(btn(label,()=>go(view)));
    if(['profiles','activities','tasks','calendar','focus'].includes(id)){
      actions.append(btn('Compartir actividad',()=>room('activity')),btn('Focus familiar',()=>room('focus')));
      const live=el('div','','crew-live');clocks(live);head.append(live);
    }
    head.prepend(info,actions);main.prepend(head);
    if(id==='focus'||id==='tasks'||id==='calendar'||id==='activities'||id==='profiles'){
      head.classList.add('compact-family');
      info.remove();
    }else if(id!=='planner')head.remove();
    if(id==='planner'){head.classList.add('compact-family');info.remove();}
    const tools=el('div','','fast-tools');
    const filter=main.querySelector('#task-filter');
    if(id==='tasks'&&filter){
      for(const option of filter.options){
        const tab=btn(option.textContent,()=>{
          filter.value=option.value;
          filter.dispatchEvent(new Event('change',{bubbles:true}));
        });
        const sync=()=>tab.setAttribute('aria-pressed',String(option.selected));
        filter.addEventListener('change',sync);sync();tools.append(tab);
      }
      filter.hidden=true;
    }
    if(id==='calendar'){
      const monday=shiftDate(localDate(),-((new Date().getDay()+6)%7));
      for(let i=0;i<7;i++){
        const day=shiftDate(monday,i);
        const b=btn(['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'][i]+' '+Number(day.slice(-2)),()=>{
          state.selectedDate=day;state.calendarDate=new Date(day+'T12:00:00');state.calendarMode='day';updateShell();
        });
        b.setAttribute('aria-pressed',String(day===state.selectedDate));tools.append(b);
      }
    }
    const duration=main.querySelector('#focus-duration');
    if(id==='focus'&&duration&&!state.profile.activeFocus){
      for(const m of [5,10,15,25,45,60]){
        if(duration.max&&m>Number(duration.max))continue;
        tools.append(btn(m+' min',()=>{
          duration.value=m;duration.dispatchEvent(new Event('input',{bubbles:true}));
          const clock=main.querySelector('#focus-clock');
          if(clock)clock.textContent=String(m).padStart(2,'0')+':00';
          duration.focus();
        }));
      }
    }
    if(id==='planner'){
      for(const b of main.querySelectorAll('.ideas-library-header-actions button'))actions.prepend(b);
    }
    if(tools.children.length){
      if(id==='focus')main.querySelector('.focus-panel')?.append(tools);
      else head.after(tools);
    }
    if(['profiles','activities','tasks','calendar'].includes(id))team(main);
  }
  function decorate(render,id,meta){
    return function(main,...args){
      const result=render(main,...args);
      vista(main,id,...meta(state.profile));
      return result;
    };
  }
  if(typeof renderTasks==='function')renderTasks=decorate(renderTasks,'tasks',p=>['BANDEJA',p.tasks.filter(t=>t.status==='pending').length+' pendientes',[['Agenda','calendar']]]);
  if(typeof renderCalendar==='function')renderCalendar=decorate(renderCalendar,'calendar',p=>['PLAN DEL DÍA',new Date(state.selectedDate+'T12:00:00').toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'}),[]]);
  if(typeof renderActivities==='function')renderActivities=decorate(renderActivities,'activities',p=>['BIBLIOTECA',p.activities.filter(a=>!a.archived).length+' actividades guardadas',[]]);
  if(typeof renderFocus==='function')renderFocus=decorate(renderFocus,'focus',p=>['SALA DE CONCENTRACIÓN',p.activeFocus?.activityTitle||'A tu ritmo',[]]);
  if(typeof renderPlanner==='function')renderPlanner=decorate(renderPlanner,'planner',p=>['TALLER DE IDEAS',(p.ideaBoards||[]).length+' pizarrones',[['Actividades','activities'],['Mis objetivos','goals']]]);
  if(typeof renderGoals==='function')renderGoals=decorate(renderGoals,'goals',p=>['HORIZONTE',p.goals.filter(g=>!g.archived).length+' objetivos activos',[['Pizarrones','planner'],['Mi avance','insights']]]);
  if(typeof renderProfiles==='function')renderProfiles=decorate(renderProfiles,'profiles',()=>['FAMILIA',people().length+' perfiles locales',[]]);
  if(typeof renderSettings==='function')renderSettings=decorate(renderSettings,'settings',p=>['PREFERENCIAS',p.name,[['Perfiles','profiles'],['Mi día','today']]]);
})();
