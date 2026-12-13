// Roster page: a season dropdown plus Forwards, Defense and Goalies tables.

import { loadPlayers, loadSeason, loadSeasonList } from './data.js';

// Seasons before this one only have a player or two recorded, so they are left
// out of the dropdown. (They still count toward career totals on player pages.)
const EARLIEST_ROSTER_SEASON = '2022-23';

const dropdown = document.getElementById('seasonDropdown');
const forwardsBody = document.getElementById('forwards-table-body');
const defenseBody = document.getElementById('defensemen-table-body');
const goaliesBody = document.getElementById('goalies-table-body');

let players = {};

// "Carter Poynter" -> "C. Poynter"
function shortName(person) {
  return `${person.firstName.charAt(0)}. ${person.lastName}`;
}

function skaterRow({ id, person, row }) {
  return `
    <tr>
      <td class="left-table-header"><a href="players/skater.html?id=${id}" class="name-hover">${shortName(person)}</a></td>
      <td>${row.number ?? '-'}</td>
      <td>${row.position}</td>
      <td>${person.shoots.charAt(0)}</td>
      <td>${row.gp}</td>
      <td>${row.g}</td>
      <td>${row.a}</td>
      <td>${row.g + row.a}</td>
      <td>${row.pim}</td>
    </tr>`;
}

function goalieRow({ id, person, row }) {
  const gaa = row.gp > 0 ? (row.ga / row.gp).toFixed(2) : '-';
  return `
    <tr>
      <td class="left-table-header"><a href="players/goalie.html?id=${id}" class="name-hover">${shortName(person)}</a></td>
      <td>${row.number ?? '-'}</td>
      <td>${person.shoots.charAt(0)}</td>
      <td>${row.gp}</td>
      <td>${row.w}</td>
      <td>${row.l}</td>
      <td>${gaa}</td>
      <td>${row.so}</td>
    </tr>`;
}

// Pair each season row with its player's details, sorted by last name.
function withPeople(rows, seasonId) {
  const paired = [];
  for (const row of rows) {
    const person = players[row.player];
    if (!person) {
      console.warn(`${seasonId}.json lists "${row.player}", who is not in players.json`);
      continue;
    }
    paired.push({ id: row.player, person, row });
  }
  return paired.sort((a, b) => a.person.lastName.localeCompare(b.person.lastName));
}

async function showSeason(seasonId) {
  const season = await loadSeason(seasonId);
  if (dropdown.value !== seasonId) return; // the person picked another season meanwhile

  const skaters = withPeople(season.skaters, seasonId);
  const isDefense = ({ row }) => row.position === 'D';

  forwardsBody.innerHTML = skaters.filter((s) => !isDefense(s)).map(skaterRow).join('');
  defenseBody.innerHTML = skaters.filter(isDefense).map(skaterRow).join('');
  goaliesBody.innerHTML = withPeople(season.goalies, seasonId).map(goalieRow).join('');
}

function chooseSeason(seasonId) {
  // Keep the address bar in step so the page can be shared or refreshed.
  const params = new URLSearchParams(window.location.search);
  params.set('id', seasonId);
  window.history.replaceState({}, '', `${window.location.pathname}?${params}`);
  return showSeason(seasonId);
}

async function start() {
  const [seasonIds, loadedPlayers] = await Promise.all([loadSeasonList(), loadPlayers()]);
  players = loadedPlayers;

  // Newest first.
  const choices = seasonIds.filter((id) => id >= EARLIEST_ROSTER_SEASON).sort().reverse();

  // Reuse the dropdown's own inline style on every option so they look the same.
  for (const id of choices) {
    const option = new Option(id, id);
    option.style.cssText = dropdown.style.cssText;
    dropdown.add(option);
  }

  // Use the season from the address (?id=2024-25), or the newest one.
  const requested = new URLSearchParams(window.location.search).get('id');
  dropdown.value = choices.includes(requested) ? requested : choices[0];

  dropdown.addEventListener('change', () => chooseSeason(dropdown.value));
  await chooseSeason(dropdown.value);
}

start().catch(console.error);
