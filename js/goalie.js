// Goalie page: GP, wins, losses, goals against average and shutouts.

import { showPlayerPage, total, average } from './player-common.js';

showPlayerPage({
  list: 'goalies',
  otherList: 'skaters',
  otherPage: 'skater.html',
  position: () => 'G',
  seasonCells: (row) => [row.gp, row.w, row.l, average(row.ga, row.gp), row.so],
  // The career average is total goals against over total games, not an average of averages.
  careerCells: (rows) => [
    total(rows, 'gp'),
    total(rows, 'w'),
    total(rows, 'l'),
    average(total(rows, 'ga'), total(rows, 'gp')),
    total(rows, 'so'),
  ],
});