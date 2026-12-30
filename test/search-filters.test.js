const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createFilterScriptEnvironment, createSearchEnvironment, loadScript, flushPromises } = require('./frontend.test');

const exercise = index => ({ name: `Squat ${index}`, images: [], level: 'beginner', category: 'strength', primaryMuscles: ['legs'], secondaryMuscles: [], instructions: [] });
const cards = env => env.exercisesContainer.children.filter(e => e.className === 'exercise-card');

// Loads the catalogue and the search together, with an API that has `total` matches.
async function createSearchPage(total) {
    const env = createFilterScriptEnvironment();
    const createElement = env.document.createElement;
    const elements = Object.fromEntries(
        ['search-placeholder', 'search-pagination', 'search-count', 'load-more'].map(id => [id, createElement('div')]),
    );
    const getElementById = env.document.getElementById;
    env.document.getElementById = id => elements[id] || getElementById(id);

    const timers = createSearchEnvironment().timerController;
    Object.assign(env.window, { setTimeout: timers.setTimeout, clearTimeout: timers.clearTimeout });
    Object.assign(env.context, { clearTimeout: timers.clearTimeout, AbortController });

    const catalogueFetch = env.context.fetch;
    const searches = [];
    const state = { total, fail: false };
    env.context.fetch = async (url) => {
        if (!url.includes('/search?')) return catalogueFetch(url);
        const params = new URL(url).searchParams;
        searches.push(params);
        if (state.fail) return { ok: false, statusText: 'Error' };
        const start = Number(params.get('page')) * Number(params.get('limit'));
        const count = Math.max(0, Math.min(Number(params.get('limit')), state.total - start));
        return {
            ok: true,
            json: async () => ({ total: state.total, exercises: Array.from({ length: count }, (_, i) => exercise(start + i)) }),
        };
    };

    loadScript('public/js/script.js', env.context);
    loadScript('public/js/components/search.js', env.context);
    await flushPromises();
    const input = elements['search-placeholder'].children[0].children[0];
    const search = async (value) => {
        input.dispatchEvent({ type: 'input', target: { value } });
        timers.runAll();
        await flushPromises();
    };
    const filter = async (field, value) => {
        env.filterSelects[field].value = value;
        env.filterSelects[field].dispatchEvent({ type: 'change' });
        await flushPromises();
    };
    const loadMore = async () => {
        elements['load-more'].onclick();
        await flushPromises();
    };
    return { env, elements, searches, state, search, filter, loadMore };
}

test('load more appends pages until every match is shown', async () => {
    const page = await createSearchPage(120);
    await page.search('squat');
    assert.equal(cards(page.env).length, 50);
    assert.equal(page.elements['search-pagination'].hidden, false);
    assert.equal(page.elements['search-count'].textContent, '50 de 120 exercícios');

    await page.loadMore();
    assert.equal(cards(page.env).length, 100);
    assert.equal(page.elements['load-more'].hidden, false);
    await page.loadMore();
    assert.equal(cards(page.env).length, 120);
    assert.equal(new Set(cards(page.env).map(card => card.children[0].textContent)).size, 120);
    assert.equal(page.elements['load-more'].hidden, true);
    assert.deepEqual(page.searches.map(params => params.get('page')), ['0', '1', '2']);
});

test('filters are applied by the API to the whole search and kept when loading more', async () => {
    const page = await createSearchPage(120);
    await page.search('squat');
    page.state.total = 60;
    await page.filter('level', 'beginner');
    assert.equal(page.searches.at(-1).get('level'), 'beginner');
    assert.equal(page.searches.at(-1).get('page'), '0');
    assert.equal(cards(page.env).length, 50, 'a new filter replaces the results');

    await page.loadMore();
    assert.equal(page.searches.at(-1).get('level'), 'beginner');
    assert.equal(cards(page.env).length, 60);

    page.env.clearButton.dispatchEvent({ type: 'click' });
    await flushPromises();
    assert.equal(page.searches.at(-1).has('level'), false);
    assert.equal(page.searches.at(-1).get('query'), 'squat');
});

test('a failed page keeps the results and allows another attempt', async () => {
    const page = await createSearchPage(60);
    await page.search('squat');
    page.state.fail = true;
    await page.loadMore();
    assert.equal(cards(page.env).length, 50);
    assert.equal(page.elements['load-more'].disabled, false);
    page.state.fail = false;
    await page.loadMore();
    assert.equal(cards(page.env).length, 60);
});

test('no matches shows the empty state without pagination', async () => {
    const page = await createSearchPage(0);
    await page.search('zzzz');
    assert.equal(page.env.exercisesContainer.children[0].className, 'empty-state');
    assert.equal(page.elements['search-pagination'].hidden, true);
});

test('clearing a search or changing language restores the catalogue', async () => {
    for (const action of ['clear', 'language']) {
        const page = await createSearchPage(120);
        await page.search('squat');
        const searches = page.searches.length;
        if (action === 'clear') await page.search('');
        else {
            page.env.languageSelect.value = 'es';
            page.env.languageSelect.dispatchEvent({ type: 'change' });
            await flushPromises();
        }
        assert.equal(cards(page.env)[0].children.find(e => e.tagName === 'h3').textContent, 'Push Up');
        assert.equal(page.elements['search-pagination'].hidden, true);
        assert.equal(page.searches.length, searches);
    }
});
