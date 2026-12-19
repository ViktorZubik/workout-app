// The view depends only on TrainingPlanData. Keep program content in the data file.
(() => {
  const root = document.getElementById('trainingPlanRoot');
  if (!root) return;
  const data = window.TrainingPlanData;
  const selection = {period:0, week:0, day:0};
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const choices = (kind, labels, selected) => `<div class="tp-options" role="group" aria-label="${kind === 'period' ? 'Период' : kind === 'week' ? 'Неделя' : 'День'}">${labels.map((label,i)=>`<button type="button" class="tp-option${i===selected?' active':''}" data-choice="${kind}" data-index="${i}" aria-pressed="${i===selected}">${esc(label)}</button>`).join('')}</div>`;
  function exerciseCard(ex, week) {
    const prescription=ex.prescriptions?.[week] || '—';
    const alternatives=ex.alternatives || [];
    return `<article class="tp-card">
      <div class="tp-tag">${esc(ex.group)}</div>
      <h3>${esc(ex.name)}</h3>
      <div class="tp-dose">${esc(prescription)} <span>подходы × повторы</span></div>
      <p class="tp-description">${esc(ex.description)}</p>
      ${ex.video ? `<a class="tp-video" href="${esc(ex.video)}" target="_blank" rel="noopener noreferrer">▶ Видео упражнения</a>` : ''}
      ${alternatives.length ? `<details class="tp-alternatives"><summary>Альтернативы · ${alternatives.length}</summary><ul>${alternatives.map(name=>`<li><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(name+' техника выполнения')}" target="_blank" rel="noopener noreferrer">${esc(name)} ↗</a></li>`).join('')}</ul><small>Поиск техники на YouTube</small></details>` : ''}
    </article>`;
  }
  function render() {
    if (!data?.periods?.length) { root.textContent='План пока не загружен.'; return; }
    const period=data.periods[selection.period];
    const day=period.days[selection.day];
    root.innerHTML=`
      <section class="tp-controls">
        <div class="tp-label">Период программы</div>
        ${choices('period',data.periods.map(p=>p.label),selection.period)}
        <div class="tp-label">Неделя</div>
        ${choices('week',period.weeks,selection.week)}
        <div class="tp-label">Тренировка</div>
        ${choices('day',period.days.map(d=>d.label),selection.day)}
      </section>
      ${period.note ? `<p class="tp-note">${esc(period.note)}</p>` : ''}
      ${day ? `<section class="tp-day"><div class="tp-day-head"><h2>${esc(day.label)}</h2><span>${day.exercises.length} упражнений</span></div>${day.exercises.map(ex=>exerciseCard(ex,selection.week)).join('')}</section>` : ''}`;
  }
  root.addEventListener('click', event => {
    const button=event.target.closest('button[data-choice]');
    if(!button || !root.contains(button)) return;
    const kind=button.dataset.choice, index=Number(button.dataset.index);
    if(!['period','week','day'].includes(kind)) return;
    selection[kind]=index;
    if(kind==='period'){selection.week=0;selection.day=0;}
    render();
    root.querySelector(`button[data-choice="${kind}"][data-index="${index}"]`)?.focus({preventScroll:true});
  });
  render();
})();
