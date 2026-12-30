const cabinet = document.querySelector('.signal-console');

if (cabinet) {
  const size = 16;
  const maxRounds = 8;
  const start = cabinet.querySelector('.signal-start');
  const board = cabinet.querySelector('.signal-board');
  const score = cabinet.querySelector('#signal-score');
  const status = cabinet.querySelector('#signal-status');
  const tiles = Array.from({ length: size }, (_, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'signal-tile';
    tile.textContent = String(index + 1).padStart(2, '0');
    tile.setAttribute('aria-label', 'Tile ' + (index + 1));
    board.append(tile);
    return tile;
  });

  let sequence = [];
  let position = 0;
  let round = 1;
  let phase = 'idle';
  let timer;

  function setPhase(next) {
    phase = next;
    cabinet.dataset.phase = next;
    for (const tile of tiles) {
      tile.setAttribute('aria-disabled', String(next !== 'input'));
      tile.tabIndex = next === 'input' ? 0 : -1;
    }
  }

  function showStep(index) {
    const previousTile = board.querySelector('.signal-tile.is-lit');
    previousTile?.classList.remove('is-lit');
    if (index === sequence.length) {
      status.textContent = 'Your turn. Repeat the sequence.';
      setPhase('input');
      if (document.activeElement === start || board.contains(document.activeElement)) {
        tiles[0].focus();
      }
      return;
    }
    const tileIndex = sequence[index];
    tiles[tileIndex].classList.add('is-lit');
    status.textContent = 'Watch: tile ' + (tileIndex + 1) + '.';
    timer = setTimeout(() => {
      tiles[tileIndex].classList.remove('is-lit');
      timer = setTimeout(() => showStep(index + 1), 230);
    }, 750);
  }

  function playRound() {
    clearTimeout(timer);
    position = 0;
    for (const tile of tiles) tile.classList.remove('is-lit', 'is-matched', 'is-missed');
    score.textContent = 'Round ' + String(round).padStart(2, '0');
    start.textContent = 'Restart ↻';
    status.textContent = 'Watch the tiles.';
    setPhase('watch');
    timer = setTimeout(() => showStep(0), 500);
  }

  function addTile() {
    const previous = sequence.at(-1);
    let next = Math.floor(Math.random() * (previous === undefined ? size : size - 1));
    if (previous !== undefined && next >= previous) next++;
    sequence.push(next);
  }

  function finish(message) {
    setPhase('idle');
    status.textContent = message;
    start.textContent = 'Play again ↻';
    if (board.contains(document.activeElement)) start.focus();
  }

  start.addEventListener('click', () => {
    sequence = [];
    round = 1;
    addTile();
    addTile();
    playRound();
  });

  tiles.forEach((tile, index) => {
    tile.addEventListener('click', () => {
      if (phase !== 'input') return;
      if (sequence[position] !== index) {
        tile.classList.add('is-missed');
        finish('Signal lost. You reached round ' + round + '.');
        return;
      }
      position++;
      tile.classList.add('is-matched');
      if (position < sequence.length) {
        status.textContent = 'Matched ' + position + ' of ' + sequence.length + ' tiles.';
        return;
      }
      if (round === maxRounds) {
        finish('Signal restored. You cleared all ' + maxRounds + ' rounds!');
        return;
      }
      setPhase('watch');
      status.textContent = 'Round ' + round + ' cleared.';
      round++;
      addTile();
      timer = setTimeout(playRound, 850);
    });
  });

  setPhase('idle');
  board.hidden = false;
  score.hidden = false;
  start.hidden = false;
}
