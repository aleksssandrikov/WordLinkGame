const API_URL = 'http://192.168.0.110:3000'

export async function getLevel() {
    const response = await fetch(`${API_URL}/api/level`);
    if (!response.ok) throw new Error('Server error');
    return response.json()
}

export async function checkWord(word) {
    const response = await fetch(`${API_URL}/api/words/${encodeURIComponent(word)}`);
    if (!response.ok) throw new Error('Server error');
    return response.json()
}