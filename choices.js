(() => {
  'use strict';
  const bar = document.querySelector('.trip-bar');
  if (!bar) return;
  const selects = [...bar.querySelectorAll('select')];
  if (!selects.length) return;
  const pane = document.createElement('section');
  pane.className = 'choice-pane';
  pane.id = 'trip-choices';
  pane.hidden = true;
  const title = document.createElement('h3');
  title.id = 'trip-choices-title';
  const list = document.createElement('div');
  list.className = 'choice-list';
  list.setAttribute('role','group');
  list.setAttribute('aria-labelledby', title.id);
  pane.append(title,list);
  bar.after(pane);
  let current = null;
  const close = (restore) => {
    if (!current) return;
    const ref = current.button;
    ref.setAttribute('aria-expanded','false');
    current = null;
    pane.hidden = true;
    if (restore) ref.focus({preventScroll:true});
  };
  const make = (select) => {
    const labelNode = select.labels?.[0];
    const label = labelNode?.textContent.trim() || select.id;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice-trigger';
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-controls',pane.id);
    const value = document.createElement('span');
    const sync = () => {
      const shown = select.options[select.selectedIndex]?.textContent.trim() || label;
      value.textContent = shown;
      button.setAttribute('aria-label', shown === label ? label : label + ': ' + shown);
    };
    button.append(value);
    function open() {
      if (current?.button === button) { close(true); return; }
      close(false);
      current = {button, select};
      title.textContent = label;
      list.replaceChildren();
      for (const [i,opt] of [...select.options].entries()) {
        if (opt.disabled) continue;
        const choice = document.createElement('button');
        choice.type = 'button';
        choice.className = 'choice-option';
        choice.textContent = opt.value ? opt.textContent : 'Пока не выбраны';
        choice.setAttribute('aria-pressed',String(i===select.selectedIndex));
        choice.addEventListener('click',() => {
          select.selectedIndex = i;
          select.dispatchEvent(new Event('change',{bubbles:true}));
          close(true);
        });
        list.append(choice);
      }
      button.setAttribute('aria-expanded','true');
      pane.hidden = false;
      const active = list.querySelector('[aria-pressed="true"]') || list.firstElementChild;
      if (active) active.focus({preventScroll:true});
      const box = pane.getBoundingClientRect();
      if (box.bottom > document.documentElement.clientHeight - 15) {
        pane.scrollIntoView({block:'nearest',behavior:'auto'});
      }
    }
    button.addEventListener('click', open);
    button.addEventListener('keydown', e => { if(e.key==='ArrowDown'){e.preventDefault();if(!current || current.button!==button)open();} });
    select.addEventListener('change',sync);
    select.after(button);
    select.hidden=true;
    if(labelNode) labelNode.hidden=true;
    sync();
    return button;
  };
  const triggers = selects.map(make);
  document.querySelector('#start')?.addEventListener('click',() => triggers[0]?.focus({preventScroll:true}));
  document.addEventListener('click', e => {
    if(current && !pane.contains(e.target) && !bar.contains(e.target))close(false);
  });
  document.addEventListener('keydown',e => {
    if(!current)return;
    if(e.key==='Escape'){e.preventDefault();close(true);return;}
    if(!list.contains(document.activeElement))return;
    if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    const items=[...list.querySelectorAll('button')];
    let i=items.indexOf(document.activeElement);
    if(e.key==='Home')i=0;
    else if(e.key==='End')i=items.length-1;
    else i=(i+items.length+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1))%items.length;
    e.preventDefault();items[i]?.focus();
  });
})();
