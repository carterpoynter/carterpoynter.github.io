// Schedule page for the current season:
//   - a wide bubble for the next game, with a live countdown
//   - "Upcoming": bubbles for the games after that
//   - "Played": faded bubbles for games already played
// Dark bubbles are home games and light ones are away games. Games come from
// data/schedule.json:
//   { "season": "2026-27", "date": "2026-12-16T20:30", "opponent": "Trash Pandas", "home": true }
// "home" is true for a home game and false for an away game. A game without it
// gets a plain white bubble.

import { loadSchedule } from './data.js';
import { formatTimeLeft } from './time.js';

const progress = document.getElementById('schedule-progress');
const feature = document.getElementById('game-feature');
const upcomingHeading = document.getElementById('upcoming-heading');
const upcomingGrid = document.getElementById('upcoming-grid');
const playedHeading = document.getElementById('played-heading');
const playedGrid = document.getElementById('played-grid');

const WEEKDAY_FORMAT = { weekday: 'short' };
const DAY_FORMAT = { month: 'short', day: 'numeric' };
const TIME_FORMAT = { hour: 'numeric', minute: '2-digit', hour12: true };

let schedule = [];
let timer;

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function show(element, isShown) {
  element.style.display = isShown ? '' : 'none';
}

// The pieces every game shows. Dates have no time zone on purpose, so every
// visitor sees the time as written.
function gameDetails(game) {
  const when = new Date(game.date);
  const venue = game.home === true ? 'home' : game.home === false ? 'away' : 'tbd';
  return {
    venue,
    weekday: when.toLocaleDateString('en-US', WEEKDAY_FORMAT).toUpperCase(),
    day: when.toLocaleDateString('en-US', DAY_FORMAT),
    time: when.toLocaleTimeString('en-US', TIME_FORMAT),
    opponent: `${venue === 'away' ? '@' : 'vs'} ${game.opponent}`,
    title: { home: 'Home game', away: 'Away game', tbd: 'Home or away not set' }[venue],
  };
}

function gameBubble(game, isPast) {
  const details = gameDetails(game);
  const bubble = makeElement('div', `game-bubble ${details.venue}`);
  if (isPast) bubble.classList.add('past');
  bubble.title = details.title;
  bubble.append(
    makeElement('div', 'game-weekday', details.weekday),
    makeElement('div', 'game-date', details.day),
    makeElement('div', 'game-time', details.time),
    makeElement('div', 'game-opponent', details.opponent),
  );
  return bubble;
}

// The wide bubble for the next game. Returns it along with its countdown line.
function featureBubble(game) {
  const details = gameDetails(game);
  const bubble = makeElement('div', `game-feature ${details.venue}`);
  bubble.title = details.title;
  const countdown = makeElement('div', 'feature-countdown');
  bubble.append(
    makeElement('div', 'game-badge', 'NEXT GAME'),
    makeElement('div', 'feature-weekday', details.weekday),
    makeElement('div', 'feature-date', details.day),
    makeElement('div', 'feature-time', details.time),
    makeElement('div', 'feature-opponent', details.opponent),
    countdown,
  );
  return { bubble, countdown };
}

function seasonCompleteBubble(gameCount) {
  const bubble = makeElement('div', 'game-feature complete');
  bubble.append(
    makeElement('div', 'feature-date', 'SEASON COMPLETE'),
    makeElement('div', 'feature-time', `${gameCount} games played`),
  );
  return bubble;
}

function render() {
  clearInterval(timer);
  const now = Date.now();
  const timeOf = (game) => new Date(game.date).getTime();

  // The current season is the one with the next game that hasn't been played.
  // Once every game is played, the newest season stays on screen.
  const nextOverall = schedule
    .filter((game) => timeOf(game) > now)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const newestSeason = schedule.map((game) => game.season).sort().reverse()[0];
  const currentSeason = nextOverall ? nextOverall.season : newestSeason;

  const games = schedule
    .filter((game) => game.season === currentSeason)
    .sort((a, b) => a.date.localeCompare(b.date));
  const played = games.filter((game) => timeOf(game) <= now);
  const [nextGame, ...later] = games.filter((game) => timeOf(game) > now);

  progress.textContent = games.length ? `${played.length} of ${games.length} games played` : '';

  // Wide bubble: the next game, or a message when the season is over.
  if (nextGame) {
    const { bubble, countdown } = featureBubble(nextGame);
    feature.replaceChildren(bubble);
    const tick = () => {
      const msLeft = timeOf(nextGame) - Date.now();
      if (msLeft <= 0) {
        render(); // the game has started: move on to the one after it
        return;
      }
      countdown.textContent = formatTimeLeft(msLeft);
    };
    tick();
    timer = setInterval(tick, 1000);
  } else if (games.length) {
    feature.replaceChildren(seasonCompleteBubble(games.length));
  } else {
    feature.replaceChildren(makeElement('p', 'schedule-empty', 'No games scheduled.'));
  }

  upcomingGrid.replaceChildren(...later.map((game) => gameBubble(game, false)));
  playedGrid.replaceChildren(...played.map((game) => gameBubble(game, true)));
  show(upcomingHeading, later.length > 0);
  show(upcomingGrid, later.length > 0);
  show(playedHeading, played.length > 0);
  show(playedGrid, played.length > 0);
}

loadSchedule()
  .then((games) => {
    schedule = games;
    render();
  })
  .catch((error) => {
    console.error(error);
    feature.replaceChildren(makeElement('p', 'schedule-empty', 'Schedule unavailable.'));
    show(upcomingHeading, false);
    show(playedHeading, false);
  });
