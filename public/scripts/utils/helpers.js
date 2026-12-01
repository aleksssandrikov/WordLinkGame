

export function pickRand(iter) {
    const items = Array.from(iter);
    return items[Math.floor(Math.random() * items.length)];
}