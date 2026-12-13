// Loads the shared navigation bar (navigation.html) into #nav-placeholder and
// makes its mobile menu button work. Every page includes this file.

const placeholder = document.getElementById('nav-placeholder');

try {
  const response = await fetch(new URL('../navigation.html', import.meta.url));
  if (!response.ok) {
    throw new Error(`Could not load navigation.html (HTTP ${response.status})`);
  }
  placeholder.innerHTML = await response.text();

  // On phones the three-bar button opens and closes the menu.
  const bar = placeholder.querySelector('#myTopnav');
  placeholder.querySelector('a.icon').addEventListener('click', (event) => {
    event.preventDefault();
    bar.classList.toggle('responsive');
  });
} catch (error) {
  console.error(error);
}
