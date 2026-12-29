const fs = require('fs');
const path = require('path');
const markdown = require('markdown-it')();

module.exports = () => {
    const source = fs.readFileSync(path.join(__dirname, 'list-anime.md'), 'utf8');
    const anime = [];
    let inBody = false;
    let cells;
    for (const token of markdown.parse(source, {})) {
        if (token.type === 'tbody_open') inBody = true;
        if (token.type === 'tbody_close') break;
        if (!inBody) continue;
        if (token.type === 'tr_open') cells = [];
        if (token.type === 'inline') cells.push(token.content);
        if (token.type === 'tr_close') {
            const [title, years, genre, status, comment, top] = cells;
            anime.push({ title, years, genre, status, comment, top });
        }
    }
    return { anime: anime.sort((a, b) => a.title.localeCompare(b.title, 'ru')) };
};
