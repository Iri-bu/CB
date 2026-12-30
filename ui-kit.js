/* Native HTML counterparts of CampBox library components, shared by every screen. */
'use strict';
const UI = (() => {
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const files = {time:'2e91d4df95d57bf3.svg',info:'726ab3df612de774.svg',warning:'27782a89a0c58d30.svg',success:'f1e69275176cf545.svg',copy:'30540a7c2765378c.svg',arrow:'b36bfd5410055856.svg',warningAlert:'3b7eebc50a39193e.svg',infoAlert:'0aea3a142d786858.svg',errorAlert:'error-alert.svg'};
  const icon = name => `<img class="icon" src="assets/${files[name]}" width="20" height="20" alt="">`;
  const button = (label, action, style='', attrs='') => `<button type="button" class="button ${style}" data-action="${action}" data-component="CampBox/Button" ${attrs}>${label}</button>`;
  const link = (label, href, style='', attrs='') => `<a class="button ${style}" href="${href}" data-component="CampBox/Button" ${attrs}>${label}</a>`;
  const card = (body, style='') => `<section class="card ${style}">${body}</section>`;
  const badge = (text, state='') => `<span class="badge ${state}">${escape(text)}</span>`;
  const tabs = (items, active) => `<nav class="tabs" aria-label="Разделы">${items.map(([id,label,href,notice])=>`<a href="${href}" class="tab ${id===active?'active':''}" data-component="CampBox/Tab" ${id===active?'aria-current="page"':''}>${label}${notice?`<span class="tab-error-indicator" role="img" aria-label="${escape(notice)}" title="${escape(notice)}"><svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 1a1 1 0 0 1 1 1v.15A4 4 0 0 1 12 6v3l1.2 1.6a.6.6 0 0 1-.48.96H3.28a.6.6 0 0 1-.48-.96L4 9V6a4 4 0 0 1 3-3.85V2a1 1 0 0 1 1-1Zm-1.6 12h3.2a1.6 1.6 0 0 1-3.2 0Z"/></svg></span>`:''}</a>`).join('')}</nav>`;
  const alert = (title, text, action='', state='') => `<section class="alert ${state}" data-component="CampBox/Alert">${icon(state==='warning'?'warningAlert':state==='error'?'errorAlert':'info')}<div class="alert-content"><div class="alert-text">${title?`<strong>${title}</strong>`:''}${text?`<p>${text}</p>`:''}</div>${action?`<div>${action}</div>`:''}</div></section>`;
  const field = (name,label,value='', type='text',required=false,attrs='') => `<label class="field" data-component="CampBox/Text field">${label}<input class="form-control" name="${name}" type="${type}" value="${escape(value)}" ${required?'required':''} aria-describedby="profile-error-${name}" ${attrs}><span class="error-text" id="profile-error-${name}" data-error="${name}" aria-live="polite"></span></label>`;
  const select = (name,label,options,value) => `<label class="field" data-component="CampBox/Text field">${label}<span class="select-wrap"><select class="form-control" name="${name}">${options.map(s=>`<option ${s===value?'selected':''}>${escape(s)}</option>`).join('')}</select>${icon('arrow')}</span></label>`;
  const switchControl = checked => `<label class="switch"><input type="checkbox" id="hide-inactive" ${checked?'checked':''} role="switch"><span>Скрыть неактивные поездки</span></label>`;
  return {escape,icon,button,link,card,badge,tabs,alert,field,select,switchControl};
})();
