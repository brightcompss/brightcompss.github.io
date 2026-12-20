(() => {
  'use strict';
  const grid = document.querySelector('.film-page .film-grid');
  const synopsis = document.getElementById('film-synopsis-section');
  const cast = document.getElementById('film-cast')?.closest('.film-panel');
  if (!grid || !synopsis || !cast) return;
  let row = document.getElementById('bricoss-story-cast-row');
  if (!row) {
    row = document.createElement('div');
    row.id = 'bricoss-story-cast-row';
    row.className = 'bricoss-story-cast-row';
    grid.insertAdjacentElement('afterend', row);
  }
  row.append(synopsis, cast);
})();
