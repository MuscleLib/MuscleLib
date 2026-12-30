const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');
const { createApp } = require('../server');

const readAddress = source => vm.runInNewContext(`${source}; apiBaseUrl`);
const publicFolder = path.join(__dirname, '../public');

async function getConfig(options) {
    const server = createApp(options).listen(0);
    await new Promise(resolve => server.once('listening', resolve));
    try {
        return await (await fetch(`http://127.0.0.1:${server.address().port}/js/config.js`)).text();
    } finally {
        server.close();
    }
}

test('the page uses the production API by default', async () => {
    assert.equal(readAddress(fs.readFileSync(path.join(publicFolder, 'js/config.js'), 'utf8')), 'https://libapi.vercel.app');
    assert.equal(readAddress(await getConfig()), 'https://libapi.vercel.app');
});

test('API_URL changes the API in development', async () => {
    assert.equal(readAddress(await getConfig({ apiUrl: 'http://localhost:5000/' })), 'http://localhost:5000');
    assert.throws(() => createApp({ apiUrl: 'localhost sem protocolo' }));
});

test('the address is loaded before the scripts that use it, and written only once', () => {
    const page = fs.readFileSync(path.join(publicFolder, 'index.html'), 'utf8');
    assert.ok(page.indexOf('/js/config.js') > 0 && page.indexOf('/js/config.js') < page.indexOf('/js/script.js'));
    for (const file of ['js/script.js', 'js/components/search.js']) {
        assert.doesNotMatch(fs.readFileSync(path.join(publicFolder, file), 'utf8'), /libapi\.vercel\.app|localhost/);
    }
});
