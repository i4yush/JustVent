const fs = require('fs');
const path = require('path');

const pages = {};

// Load all JSON files from pages/ directory on startup
const pagesDir = path.join(__dirname, 'pages');
const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.json'));

for (const file of files) {
  const filePath = path.join(pagesDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  pages[data.emotion] = data;
}

/**
 * Returns the page object for the given emotion, falling back to "neutral".
 * @param {string} emotion
 * @returns {object}
 */
function getPage(emotion) {
  return pages[emotion] || pages['neutral'];
}

module.exports = { getPage };
