
export async function getLevel() {
    const response = await fetch(`/api/level`);
    if (!response.ok) throw new Error('Server error');
    return response.json()
}

export async function checkWord(word) {
    const response = await fetch(`/api/words/${encodeURIComponent(word)}`);
    if (!response.ok) throw new Error('Server error');
    return response.json()
}

