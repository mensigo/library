const fs = require('fs');
const loadAnime = require('../src/blog/anime.11tydata');

afterEach(() => jest.restoreAllMocks());

test('парсер сохраняет все шесть полей и сортирует тайтлы по русскому алфавиту', () => {
    jest.spyOn(fs, 'readFileSync').mockReturnValueOnce(String.raw`
# Список аниме

| Тайтл | Годы | Жанр | Статус | Комментарий | Топ |
| --- | --- | --- | --- | --- | --- |
| Яблоко | с 2025 | Ромком | Онгоинг | Сезон 1 \| сезон 2 | 🔥🔥🔥 |
| Аист | 2002–2007 | Боевик | Завершен | | |
| Еж | 2024 | Комедия | Пауза | Не уверен | 😕 |
`);
    expect(loadAnime().anime).toEqual([
        { title: 'Аист', years: '2002–2007', genre: 'Боевик', status: 'Завершен', comment: '', top: '' },
        { title: 'Еж', years: '2024', genre: 'Комедия', status: 'Пауза', comment: 'Не уверен', top: '😕' },
        { title: 'Яблоко', years: 'с 2025', genre: 'Ромком', status: 'Онгоинг', comment: 'Сезон 1 | сезон 2', top: '🔥🔥🔥' },
    ]);
});

test('в list-anime.md есть данные, у каждой записи заполнены основные поля', () => {
    const { anime } = loadAnime();
    expect(anime.length).toBeGreaterThan(0);
    for (const item of anime) {
        expect(item).toMatchObject({
            title: expect.stringMatching(/\S/),
            years: expect.stringMatching(/\d{4}/),
            genre: expect.stringMatching(/\S/),
            status: expect.stringMatching(/\S/),
        });
    }
});

test('клик по «Топ» ставит три огня первыми, пустые оценки всегда последние', () => {
    const { JSDOM } = require('jsdom');
    const nunjucks = require('nunjucks');
    const template = fs.readFileSync(require.resolve('../src/blog/anime.njk'), 'utf8');
    const env = new nunjucks.Environment();
    env.addFilter('plural', () => 'тайтлов');
    const anime = ['🔥', '', '😕', '🔥🔥🔥', '🔥🔥'].map((top, index) => ({
        title: String(index), years: '2025', top,
    }));
    const html = env.renderString(template, { anime });
    const { window } = new JSDOM(html, { runScripts: 'outside-only' });
    window.eval(fs.readFileSync(require.resolve('../src/world/_src/anime.js'), 'utf8'));
    const button = window.document.querySelector('thead th:last-child button');
    const ratings = () => Array.from(window.document.querySelectorAll('.anime__top'), cell => cell.textContent.trim());

    button.click();
    expect(ratings()).toEqual(['🔥🔥🔥', '🔥🔥', '🔥', '😕', '']);
    button.click();
    expect(ratings()).toEqual(['😕', '🔥', '🔥🔥', '🔥🔥🔥', '']);
    window.close();
});
