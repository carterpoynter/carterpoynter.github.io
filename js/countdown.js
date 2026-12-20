// "Next game" countdown on the homepage. Games come from data/schedule.json.

import { loadSchedule } from './data.js';
import { formatTimeLeft } from './time.js';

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

    const when = new Date(next.time);
    const weekday = when.toLocaleString('en-US', { weekday: 'long' });
    // "@" for away games. Games without a home/away setting keep "vs".
    const versus = next.home === false ? '@' : 'vs';

    const text = document.createElement('div');
    text.className = 'countdown-text';
    text.append(
      `${weekday}, ${when.toLocaleString('en-US', DATE_FORMAT)}`,
      document.createElement('br'),
      `${versus} ${next.opponent}`,
      document.createElement('br'),
      formatTimeLeft(next.time - Date.now()),
    );
    infoBox.replaceChildren(text);
  }

  const timer = setInterval(update, 1000);
  update();
}

startCountdown().catch((error) => {
  console.error(error);
  infoBox.textContent = 'Schedule unavailable';
});
