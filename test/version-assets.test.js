const fs = require('fs');
const os = require('os');
const path = require('path');
const { createHash } = require('crypto');
const versionAssets = require('../lib/version-assets');

test.each(['', '/library'])('версии CSS и JS для префикса "%s"', prefix => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-assets-'));
    try {
        fs.mkdirSync(path.join(dir, 'cinema/bebop'), { recursive: true });
        const page = path.join(dir, 'cinema/bebop/index.html');
        const css = path.join(dir, 'cinema/bebop.css');
        const js = path.join(dir, 'cinema/bebop.js');
        const external = '<script src="https://example.org/cinema/bebop.js"></script>';
        const html = `<link rel="stylesheet" href="${prefix}/cinema/bebop.css">
<script src="../bebop.js"></script>
${external}`;
        fs.writeFileSync(page, html);
        fs.writeFileSync(css, 'body {}');
        fs.writeFileSync(js, 'init()');
        const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 12);
        const render = () => {
            versionAssets(dir, prefix);
            return fs.readFileSync(page, 'utf8');
        };
        const first = render();
        expect(first).toContain(`href="${prefix}/cinema/bebop.css?v=${hash(css)}"`);
        expect(first).toContain(`src="../bebop.js?v=${hash(js)}"`);
        expect(first).toContain(external);
        expect(render()).toBe(first);

        const previous = hash(css);
        fs.writeFileSync(css, 'body { color: red }');
        expect(render()).toBe(first.replace(previous, hash(css)));
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});
