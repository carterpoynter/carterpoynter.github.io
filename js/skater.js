// Skater page: GP, goals, assists, points and penalty minutes.

import { showPlayerPage, total } from './player-common.js';

showPlayerPage({
  list: 'skaters',
  otherList: 'goalies',
  otherPage: 'goalie.html',
  position: (row) => row.position,
  seasonCells: (row) => [row.gp, row.g, row.a, row.g + row.a, row.pim],
  careerCells: (rows) => [
    total(rows, 'gp'),
    total(rows, 'g'),
    total(rows, 'a'),
    total(rows, 'g') + total(rows, 'a'),
    total(rows, 'pim'),
  ],
});