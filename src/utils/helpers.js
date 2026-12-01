function pickRand(iter) {
    const items = Array.from(iter);
    return items[Math.floor(Math.random() * items.length)];
}

function getRandInt(min, max, exclude=null) {
    const hasExclude = exclude !== null && exclude !== undefined;
    const rangeLength = max - min + (hasExclude ? 0 : 1);

    let randomNum = Math.floor(Math.random() * rangeLength) + min;

    if (hasExclude && randomNum >= exclude) {
        randomNum++;
    }

    return randomNum;
}

function changeLetterAtIndex(str, newChar, index) {
    return str.slice(0, index) + newChar + str.slice(index + 1);
}

function alternateWord(word, arr, previousInd) {
    const words = Array.from (arr);
    const index = getRandInt(0, word.length - 1, exclude=previousInd);
    if (index === previousInd) {
        console.error(`Same index ${index} on word ${word}`);
    }
    const pattern = new RegExp(changeLetterAtIndex(word, ".", index));
    const candidates = words.filter(w => pattern.test(w));

    if (candidates.length !== 0) {
        return { word: pickRand(candidates), index };
    }
    return { word, index }; 
}

module.exports = { pickRand, getRandInt, alternateWord };
