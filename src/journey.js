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
      box.append(node('p', done ? 'Reto cumplido. ' + summary(today) : 'Completa una tarea o suma 10 min de Focus. Hoy llevas ' + summary(today) + '.'));
      const row = node('div', '', 'j-actions');
      for (const [view,label] of [['focus','Ir a Focus'],['tasks','Ver tareas'],['insights','Mi racha']]) {
        const b = action(label, () => document.querySelector('.nav-item[data-view="'+view+'"]')?.click());
        row.append(b);
      }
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
        hero.classList.toggle('j-sun', done);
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
