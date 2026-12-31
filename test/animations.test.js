const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { createScriptEnvironment, loadScript, flushPromises } = require('./frontend.test');

const animation = {
    path: 'Push_Up/animation.webp',
    author: 'MuscleLib, adapted from human-muscle-rig',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl: 'https://github.com/robin38n/human-muscle-rig',
};

async function renderCard(value) {
    const env = createScriptEnvironment();
    loadScript('public/js/script.js', env.context);
    await flushPromises();
    env.exercisesContainer.replaceChildren();
    env.context.displayExercises([{ id: 'Push_Up', name: 'Flexão', images: ['Push_Up/0.jpg'], animation: value }]);
    const card = env.exercisesContainer.children[0];
    const find = name => card.children.find(child => child.className === name);
    const wrapper = find('exercise-img-wrapper');
    return { button: find('animation-btn'), wrapper, env };
}

test('an exercise without animation keeps the card as it was', async () => {
    const { button } = await renderCard(null);
    assert.equal(button, undefined);
});

test('the credits stay in CREDITS.md and in the code', () => {
    for (const file of ['CREDITS.md', 'public/js/script.js']) {
        const text = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
        for (const credit of ['open-exercises-3d', 'Z-Anatomy', 'BodyParts3D', 'human-muscle-rig', 'CC BY-SA 4.0', 'CC BY 4.0']) {
            assert.ok(text.includes(credit), `${file} is missing ${credit}`);
        }
    }
});

test('the animation is downloaded once, when asked for, and gives the photo back', async () => {
    const { button, wrapper, env } = await renderCard(animation);
    const created = [];
    const createElement = env.context.document.createElement;
    env.context.document.createElement = (tag) => {
        const element = createElement.call(env.context.document, tag);
        created.push(element);
        return element;
    };
    const click = () => button.dispatchEvent({ type: 'click' });
    assert.equal(button.children[1].textContent, 'Ver animação');

    click();
    assert.equal(created[0].src, 'https://libapi.vercel.app/api/exercises/Push_Up/animation.webp');
    assert.equal(button.disabled, true);
    created[0].onerror();
    assert.equal(button.children[1].textContent, 'Tentar de novo');

    click();
    created[1].onload();
    assert.equal(wrapper.classList.contains('is-animated'), true);
    assert.equal(button.children[1].textContent, 'Ver foto');
    click();
    assert.equal(wrapper.classList.contains('is-animated'), false);
    click();
    assert.equal(wrapper.classList.contains('is-animated'), true);
    assert.equal(created.length, 2);
});
