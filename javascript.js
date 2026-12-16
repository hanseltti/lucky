'use strict';

// Game rules. main = numbered balls (no repeats), bonus = separate ball,
// digits = Pick games (0-9, repeats allowed).
const GAMES = [
    { name: 'Powerball', color: '#ff4d5e', main: { count: 5, max: 69 }, bonus: { max: 26, label: 'Powerball' } },
    { name: 'Mega Millions', color: '#ffc53d', main: { count: 5, max: 70 }, bonus: { max: 24, label: 'Mega Ball' } },
    { name: 'Millionaire for Life', color: '#3ddc97', main: { count: 5, max: 58 }, bonus: { max: 5, label: 'Millionaire Ball' } },
    { name: 'Fantasy 5', color: '#4cc3ff', main: { count: 5, max: 36 } },
    { name: 'Pick 3', color: '#b794ff', digits: 3 },
    { name: 'Pick 2', color: '#ff8fc7', digits: 2 },
];

// Unbiased random integer from 0 to n - 1.
function randomInt(n) {
    const limit = Math.floor(2 ** 32 / n) * n;
    const buffer = new Uint32Array(1);
    do {
        crypto.getRandomValues(buffer);
    } while (buffer[0] >= limit);
    return buffer[0] % n;
}

// `count` different numbers from 1 to max, sorted.
function drawUnique(count, max) {
    const picked = new Set();
    while (picked.size < count) {
        picked.add(randomInt(max) + 1);
    }
    return [...picked].sort((a, b) => a - b);
}

function createBall(value, index, bonusLabel) {
    const ball = document.createElement('li');
    ball.className = bonusLabel ? 'ball bonus' : 'ball';
    ball.style.setProperty('--i', index);
    ball.textContent = value;
    if (bonusLabel) {
        ball.setAttribute('aria-label', `${bonusLabel}: ${value}`);
        ball.title = bonusLabel;
    }
    return ball;
}

function draw(game, list) {
    const numbers = game.digits
        ? Array.from({ length: game.digits }, () => randomInt(10))
        : drawUnique(game.main.count, game.main.max);

    const balls = numbers.map((n, i) => createBall(n, i));
    if (game.bonus) {
        balls.push(createBall(randomInt(game.bonus.max) + 1, balls.length, game.bonus.label));
    }
    list.replaceChildren(...balls);
}

function createCard(game) {
    const card = document.createElement('section');
    card.className = 'card';
    card.style.setProperty('--accent', game.color);

    const title = document.createElement('h2');
    title.textContent = game.name;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'redraw';
    button.textContent = 'Cambiar';
    button.setAttribute('aria-label', `Cambiar números de ${game.name}`);

    const list = document.createElement('ul');
    list.className = 'balls';

    button.addEventListener('click', () => draw(game, list));
    card.append(title, button, list);

    return { card, redraw: () => draw(game, list) };
}

const cards = GAMES.map(createCard);
document.getElementById('games').append(...cards.map(({ card }) => card));

function drawAll() {
    cards.forEach(({ redraw }) => redraw());
}

document.getElementById('masbtn').addEventListener('click', drawAll);
document.getElementById('year').textContent = new Date().getFullYear();
drawAll();
