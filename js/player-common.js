// Shared code for the skater and goalie pages. Each page's own script
// (skater.js / goalie.js) says which stats to show; this file does the rest:
// find the player, gather their rows from every season, and fill in the page.

import { loadPlayers, loadSeason, loadSeasonList } from './data.js';

// Every row in the old data said "Avalanche", so it is now written once here.
const TEAM_NAME = 'Avalanche';

// Adds up one stat (like 'g' or 'gp') across a list of season rows.
export const total = (rows, key) => rows.reduce((sum, row) => sum + row[key], 0);

// Goals against average, or "-" if the goalie has no games.
export const average = (goalsAgainst, gamesPlayed) =>
  gamesPlayed > 0 ? (goalsAgainst / gamesPlayed).toFixed(2) : '-';

function setAll(selector, text) {
  document.querySelectorAll(selector).forEach((element) => {
    element.textContent = text;
  });
}

function addRow(tbody, cells) {
  const row = tbody.insertRow();
  for (const cell of cells) {
    row.insertCell().textContent = cell;
  }
  row.cells[0].classList.add('bold-table-season');
}

function showMessage(text) {
  const container = document.querySelector('.main-container');
  container.replaceChildren();
  const paragraph = document.createElement('p');
  paragraph.style.padding = '24px';
  paragraph.append(`${text} `);
  const link = document.createElement('a');
  link.href = '../roster.html';
  link.textContent = 'Back to the roster';
  paragraph.append(link);
  container.append(paragraph);
}

// config:
//   list        'skaters' or 'goalies': which list of the season files this page reads
//   otherList / otherPage   where to send people who opened the wrong kind of page
//   position    (row) => text for the position, e.g. 'C' (goalies are always 'G')
//   seasonCells (row) => the stat cells for one season
//   careerCells (rows) => the stat cells for the career row
export async function showPlayerPage(config) {
  const playerId = new URLSearchParams(window.location.search).get('id');

  try {
    const [players, seasonIds] = await Promise.all([loadPlayers(), loadSeasonList()]);

    // Object.hasOwn so an address like ?id=constructor isn't mistaken for a player.
    if (!Object.hasOwn(players, playerId)) {
      showMessage('Player not found.');
      return;
    }
    const person = players[playerId];

    // Oldest season first, like the old pages.
    const seasons = (await Promise.all(seasonIds.map(loadSeason)))
      .sort((a, b) => a.season.localeCompare(b.season));

    const history = [];
    let isOtherKind = false;
    for (const season of seasons) {
      const row = season[config.list].find((r) => r.player === playerId);
      if (row) history.push({ season: season.season, row });
      if (season[config.otherList].some((r) => r.player === playerId)) isOtherKind = true;
    }

    if (history.length === 0) {
      if (isOtherKind) {
        // A goalie opened the skater page (or the reverse): send them to the right one.
        window.location.replace(config.otherPage + window.location.search);
      } else {
        showMessage('No stats recorded for this player yet.');
      }
      return;
    }

    // Number and position come from the player's most recent season.
    const latest = history[history.length - 1];

    document.querySelector('.Headshot').src = person.photo;
    setAll('.player-fullname', `${person.firstName} ${person.lastName}`);
    setAll('.player-firstname', person.firstName);
    setAll('.player-lastname', person.lastName);
    setAll('.player-shoots', person.shoots);
    setAll('.player-position', config.position(latest.row));
    setAll('.player-number', `#${latest.row.number ?? '-'}`);

    // The "Stats" table: one row per season.
    const seasonsBody = document.getElementById('player-seasons');
    for (const { season, row } of history) {
      addRow(seasonsBody, [season, TEAM_NAME, ...config.seasonCells(row)]);
    }

    // The small box at the top: the most recent season.
    addRow(document.getElementById('current-season-stats-body'), [
      latest.season,
      ...config.seasonCells(latest.row),
    ]);

    // Career rows: one under each table (the top one has no Team column).
    const careerCells = config.careerCells(history.map((entry) => entry.row));
    document.querySelectorAll('.career-row').forEach((careerBody) => {
      const hasTeamColumn = careerBody.id !== 'career-row-noteam';
      addRow(careerBody, ['Career', ...(hasTeamColumn ? ['-'] : []), ...careerCells]);
    });
  } catch (error) {
    console.error(error);
    showMessage('Sorry, this page could not load the stats.');
  }
}