(() => {
  const scope = document.querySelector('#brief');
  const control = {
    style: scope.querySelector('#style'),
    dates: scope.querySelector('#dates'),
    city: scope.querySelector('#city')
  };
  const button = scope.querySelector('#trip-open');
  const result = scope.querySelector('#trip-result');
  const announce = scope.querySelector('#trip-announce');
  const targets = {
    style: scope.querySelector('#out-style'),
    dates: scope.querySelector('#out-dates'),
    city: scope.querySelector('#out-city')
  };
  const reveal = () => {
    targets.style.textContent = control.style.value;
    targets.dates.textContent = control.dates.value || 'Пока не выбраны';
    targets.city.textContent = control.city.value;
    result.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    announce.textContent = 'Черновик поездки: ' + [targets.style, targets.dates, targets.city].map(output => output.textContent).join('. ');
  };
  for (const select of Object.values(control)) select.addEventListener('change', reveal);
  button.addEventListener('click', reveal);
  scope.querySelector('#trip-close').addEventListener('click', () => {
    result.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    button.focus({preventScroll:true});
  });
  document.querySelector('#start').addEventListener('click', () => control.style.focus({preventScroll:true}));
  document.querySelector('#map').classList.add('map-ready');
})();
