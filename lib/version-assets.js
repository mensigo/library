const fs = require('fs');
const path = require('path');
const { createHash } = require('crypto');

// После сборки доступны и готовые бандлы, и скопированные HTML-страницы Cinema.
function versionAssets(output, prefix = '') {
    const files = fs.readdirSync(output, { recursive: true });
    const versions = new Map();
    for (const file of files) {
        if (!/\.(css|js)$/.test(file)) continue;
        const hash = createHash('sha256').update(fs.readFileSync(path.join(output, file)));
        versions.set(prefix + '/' + file.split(path.sep).join('/'), hash.digest('hex').slice(0, 12));
    }

    for (const file of files) {
        if (!file.endsWith('.html')) continue;
        const filename = path.join(output, file);
        const base = prefix + '/' + file.split(path.sep).join('/');
        const html = fs.readFileSync(filename, 'utf8');
        const versioned = html.replace(/(<(?:link|script)\b[^>]*?\s(?:href|src)=["'])([^"'?#]+\.(?:css|js))(?:\?v=[a-f0-9]+)?(?=["'#])/gi,
            (match, start, url) => {
                if (/^(?:[a-z]+:|\/\/)/i.test(url)) return match;
                const version = versions.get(path.posix.resolve(path.posix.dirname(base), url));
                return version ? start + url + '?v=' + version : match;
            });
        if (versioned !== html) fs.writeFileSync(filename, versioned);
    }
}

module.exports = versionAssets;
