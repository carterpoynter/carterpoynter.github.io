// "Next game" countdown on the homepage. Games come from data/schedule.json.

import { loadSchedule } from './data.js';

const infoBox = document.getElementById('event-info');

const DATE_FORMAT = {
  month: 'long',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  hour12: true,
};

async function startCountdown() {
  const schedule = await loadSchedule();

  // Turn each game's date text into a real date, earliest game first.
  const games = schedule
    .map((game) => ({ ...game, time: new Date(game.date).getTime() }))
    .sort((a, b) => a.time - b.time);

  function update() {
    // The next game is the first one that hasn't started yet.
    const next = games.find((game) => game.time > Date.now());

    if (!next) {
      infoBox.textContent = 'No upcoming games';
      clearInterval(timer);
      return;
    }

    const msLeft = next.time - Date.now();
    const days = Math.floor(msLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((msLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((msLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((msLeft % (1000 * 60)) / 1000);

    const when = new Date(next.time);
    const weekday = when.toLocaleString('en-US', { weekday: 'long' });

    infoBox.innerHTML = `
      <div class="countdown-text">${weekday}, ${when.toLocaleString('en-US', DATE_FORMAT)}<br>
        vs ${next.opponent}<br>
        ${days}d ${hours}h ${minutes}m ${seconds}s</div>
    `;
  }

  const timer = setInterval(update, 1000);
  update();
}

startCountdown().catch((error) => {
  console.error(error);
  infoBox.textContent = 'Schedule unavailable';
});