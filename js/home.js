// Homepage leaderboards: top 3 skaters in the latest season for each stat.

import { loadPlayers, loadSeason, getLatestSeasonId } from './data.js';

const TOP_COUNT = 3;

// One entry per leaderboard: the id of its container in index.html, the label
// shown under the number, and how to get the number from a skater's season row.
const LEADERBOARDS = [
  { id: 'leaderboard_points',    label: 'POINTS',          value: (row) => row.g + row.a },
  { id: 'leaderboard_goals',     label: 'GOALS',           value: (row) => row.g },
  { id: 'leaderboard_assists',   label: 'ASSISTS',         value: (row) => row.a },
  { id: 'leaderboard_penalties', label: 'PENALTY MINUTES', value: (row) => row.pim },
];

function playerCard(playerId, person, row, value, label) {
  const profileLink = `players/skater.html?id=${playerId}`;
  const card = document.createElement('div');
  card.innerHTML = `
    <div class="leaderboard_player">
      <div class="leaderboard_avatar"><a href="${profileLink}"><img src="${person.photo}"></a></div>
      <div class="leaderboard_entries_info">
        <h1><a href="${profileLink}">${person.firstName} ${person.lastName}</a></h1>
        <p>#${row.number} - ${row.position}</p>
        <div class="leaderboard_entries_points"><h1>${value}</h1><p>${label}</p></div>
      </div>
    </div>
  `;
  return card;
}

async function showLeaderboards() {
  const seasonId = await getLatestSeasonId();
  const [players, season] = await Promise.all([loadPlayers(), loadSeason(seasonId)]);

  for (const board of LEADERBOARDS) {
    const container = document.getElementById(board.id);

    // Highest first. Copy the list first so each leaderboard sorts on its own.
    const leaders = [...season.skaters]
      .sort((a, b) => board.value(b) - board.value(a))
      .slice(0, TOP_COUNT);

    for (const row of leaders) {
      const person = players[row.player];
      if (!person) {
        console.warn(`${seasonId}.json lists "${row.player}", who is not in players.json`);
        continue;
      }
      container.appendChild(playerCard(row.player, person, row, board.value(row), board.label));
    }
  }
}

showLeaderboards().catch(console.error);