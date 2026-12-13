// Shared data loader. Every page imports what it needs from this file.
//
// Paths are worked out from this file's own location (not the page's), so the
// same code works on GitHub Pages, on a local test server, and from pages in
// subfolders like /players/.

const DATA_URL = new URL('../data/', import.meta.url);

async function loadJSON(file) {
  const response = await fetch(new URL(file, DATA_URL));
  if (!response.ok) {
    throw new Error(`Could not load data/${file} (HTTP ${response.status})`);
  }
  return response.json();
}

// players.json: { "carter": { firstName, lastName, shoots, photo }, ... }
export const loadPlayers = () => loadJSON('players.json');

// schedule.json: [ { season, date, opponent }, ... ]
export const loadSchedule = () => loadJSON('schedule.json');

// seasons.json: [ "2026-27", "2025-26", ... ]
export const loadSeasonList = () => loadJSON('seasons.json');

// seasons/2026-27.json: { season, skaters: [...], goalies: [...] }
export const loadSeason = (seasonId) => loadJSON(`seasons/${seasonId}.json`);

// Season ids look like "2026-27", so sorting them as text sorts them by year.
export async function getLatestSeasonId() {
  const seasons = [...(await loadSeasonList())].sort();
  return seasons[seasons.length - 1];
}