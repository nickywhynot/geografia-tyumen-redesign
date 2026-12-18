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
  const flow = document.querySelector('#river-flow');
  const svgNS = 'http://www.w3.org/2000/svg';
  // Paths follow the engraving. The shared alpha mask covers only the blue water.
  const paths = [
    'M520 14 C677 26 714 61 509 106 S184 182 302 277 C337 306 419 311 424 370 C437 439 500 437 563 470 C624 503 655 533 662 589 C669 627 724 651 796 662',
    'M755 690 C836 717 945 696 1021 751 C1072 789 1056 804 1133 825 C1226 851 1218 791 1326 838 S1411 888 1586 929'
  ];
  for (const [section, path] of paths.entries()) {
    for (let i = 0; i < 10; i++) {
      const current = document.createElementNS(svgNS, 'path');
      current.setAttribute('d', path);
      current.setAttribute('class', 'flow-line');
      current.setAttribute('transform', 'translate(' + ((i-4) * (section ? 15 : -10)) + ' ' + ((i-4) * (section ? 25 : 17)) + ')');
      flow.append(current);
    }
  }
  document.querySelector('#map').classList.add('map-ready');
})();
