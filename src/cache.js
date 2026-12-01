// const pool = require('./db');
const db = require('./db');

const caches = new Map();

async function loadCache(mode) {
    console.log("Загружаем словарь...");

    const start = Date.now();
    console.log('▶️ Собираюсь сделать запрос...');

    try {
        const rows = db.prepare(
            `SELECT lemma, is_well_known FROM nouns WHERE word_length = ?`
        ).all(mode)

        // const result = await Promise.race([
        //     pool.query(`SELECT lemma, is_well_known FROM nouns WHERE word_length = $1`, [mode]),
        //     new Promise((_, reject) => 
        //         setTimeout(() => reject(new Error('Запрос не выполнился за 15 секунд')), 15000))
        // ]);

        console.log(`▶️ Запрос выполнен за ${Date.now() - start} мс, строк: ${rows.length}`);

        const words = new Set(rows.map(r => r.lemma));
        const common_words = new Set(rows.filter(r => r.is_well_known).map(r => r.lemma));
        caches.set(mode, { words, common_words });

        console.log(`Словарь загружен: ${words.size} слов (длина ${mode}) за ${Date.now() - start} мс`);
        
        return { words, common_words };
    } catch (err) {
        console.error(`▶️ Ошибка за ${Date.now() - start} мс:`, err.message);
        console.error('▶️ Полная ошибка:', err);
        throw err;
    }
};

function isCacheReady(mode) {
  return caches.has(mode);
}

function isValid(word, mode) {
  const cache = caches.get(mode);
  if (!cache) return false;
  return cache.words.has(word);
}

// for backup if cache has not loaded
async function isValidDB(word, mode) {
    try {
        const result = await pool.query("SELECT * FROM nouns WHERE lemma = $1 AND word_length = $2", [word, mode]);
        if (result.rows.length > 0) return true;
        return false;
    } catch (err) {
        console.error("Error during DB validation", err);
        return false;
    }   
}

module.exports = { loadCache, isCacheReady, isValid, isValidDB };