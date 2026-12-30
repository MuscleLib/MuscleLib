const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createScriptEnvironment, loadScript, flushPromises } = require('./frontend.test');

async function renderCard() {
    const env = createScriptEnvironment();
    const requests = [];
    env.context.Image = class { set src(url) { requests.push({ url, image: this }); } };
    loadScript('public/js/script.js', env.context);
    await flushPromises();
    const photo = env.exercisesContainer.children[0].children[0].children[0];
    const click = () => photo.dispatchEvent({ type: 'click', stopPropagation() {} });
    return { photo, requests, click };
}
const url = index => `https://libapi.vercel.app/exercises/Push_Up/${index}.jpg`;

test('showing the exercises does not download the other photos', async () => {
    const { photo, requests } = await renderCard();
    assert.equal(photo.src, url(0));
    assert.equal(photo.loading, 'lazy');
    assert.deepEqual(requests, []);
});

test('the other photo is downloaded once, when asked for, and then shown', async () => {
    const { photo, requests, click } = await renderCard();
    click();
    click();
    assert.deepEqual(requests.map(request => request.url), [url(1)]);
    assert.equal(photo.src, url(0), 'the current photo stays while the next one loads');
    requests[0].image.onload();
    assert.equal(photo.src, url(1));
    click();
    assert.equal(photo.src, url(0));
    click();
    assert.equal(photo.src, url(1));
    assert.equal(requests.length, 1);
});

test('a photo that fails keeps the current one and can be tried again', async () => {
    const { photo, requests, click } = await renderCard();
    click();
    requests[0].image.onerror();
    assert.equal(photo.src, url(0));
    click();
    assert.equal(requests.length, 2);
    requests[1].image.onload();
    assert.equal(photo.src, url(1));
});
