import {
  emitCreateRoom, emitJoinRoom, emitStartGame, emitSubmitWord, emitLeaveRoom,
  onPlayersUpdated, onGameStarted, onWordFound, onError, emitShowAnswer
} from './socket.js';

import { checkWord } from './api.js';


class UI {
    selectors = {
        inpName: 'input-name',
        inpCode: 'input-room-code',
        btnCreateRoom: 'btn-create-room',
        btnJoinRoom: 'btn-join-room',
        btnStartGame: 'btn-start-game',
        btnShowAnswer: 'btn-show-answer',
        gamefieldInner: 'gamefield-inner',
        waitingOverlay: 'waiting-overlay',
        goalValue: 'goal-value',
        goal: 'goal',
        showText: 'field-show-text',
        stepsCount: 'field-steps-count',
        tipsCount: 'field-tips-count',
        answers: 'answers',
        closeAnswersBtn: 'close-answers-button',
        gamefield: 'gamefield',
        roomCode: 'field-room-code',
        roomCodeShare: 'share-room-code',
        waitingText: 'waiting-text',
        btnMultiPlayer: 'btn-multiplayer',
        btnSinglePlayer: 'btn-singleplayer',
        btnReturn: 'btn-return'
    }

    presets = {
        row: `<div class="row-wrapper">
                <div class="step-number" data-js-step-number>1</div>
                <div class="word-bg">
                    <input class="word-input" maxlength="%ROOM_MODE%" autocomplete="off" spellcheck="false">
                    <div class="letters">
                        <span class="letter is-cursor"></span>
                        <span class="letter"></span>
                        <span class="letter"></span>
                        <span class="letter"></span>
                    </div>
                </div>
                <button type="button" class="delete-button" data-js-delete-btn>
                    <svg width="20px" height="20px" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 105.16 122.88"><defs><style>.cls-1{fill-rule:evenodd;}</style></defs><title>delete</title><path class="cls-1" d="M11.17,37.16H94.65a8.4,8.4,0,0,1,2,.16,5.93,5.93,0,0,1,2.88,1.56,5.43,5.43,0,0,1,1.64,3.34,7.65,7.65,0,0,1-.06,1.44L94,117.31v0l0,.13,0,.28v0a7.06,7.06,0,0,1-.2.9v0l0,.06v0a5.89,5.89,0,0,1-5.47,4.07H17.32a6.17,6.17,0,0,1-1.25-.19,6.17,6.17,0,0,1-1.16-.48h0a6.18,6.18,0,0,1-3.08-4.88l-7-73.49a7.69,7.69,0,0,1-.06-1.66,5.37,5.37,0,0,1,1.63-3.29,6,6,0,0,1,3-1.58,8.94,8.94,0,0,1,1.79-.13ZM5.65,8.8H37.12V6h0a2.44,2.44,0,0,1,0-.27,6,6,0,0,1,1.76-4h0A6,6,0,0,1,43.09,0H62.46l.3,0a6,6,0,0,1,5.7,6V6h0V8.8h32l.39,0a4.7,4.7,0,0,1,4.31,4.43c0,.18,0,.32,0,.5v9.86a2.59,2.59,0,0,1-2.59,2.59H2.59A2.59,2.59,0,0,1,0,23.62V13.53H0a1.56,1.56,0,0,1,0-.31v0A4.72,4.72,0,0,1,3.88,8.88,10.4,10.4,0,0,1,5.65,8.8Zm42.1,52.7a4.77,4.77,0,0,1,9.49,0v37a4.77,4.77,0,0,1-9.49,0v-37Zm23.73-.2a4.58,4.58,0,0,1,5-4.06,4.47,4.47,0,0,1,4.51,4.46l-2,37a4.57,4.57,0,0,1-5,4.06,4.47,4.47,0,0,1-4.51-4.46l2-37ZM25,61.7a4.46,4.46,0,0,1,4.5-4.46,4.58,4.58,0,0,1,5,4.06l2,37a4.47,4.47,0,0,1-4.51,4.46,4.57,4.57,0,0,1-5-4.06l-2-37Z"/></svg>
                </button>
            </div>`,
        lockSVG: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96.108 122.88" fill="currentColor">
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M2.892,56.036h8.959v-1.075V37.117c0-10.205,4.177-19.484,10.898-26.207v-0.009 C29.473,4.177,38.754,0,48.966,0C59.17,0,68.449,4.177,75.173,10.901l0.01,0.009c6.721,6.723,10.898,16.002,10.898,26.207v17.844 v1.075h7.136c1.59,0,2.892,1.302,2.892,2.891v61.062c0,1.589-1.302,2.891-2.892,2.891H2.892c-1.59,0-2.892-1.302-2.892-2.891 V58.927C0,57.338,1.302,56.036,2.892,56.036L2.892,56.036z M26.271,56.036h45.387v-1.075V36.911c0-6.24-2.554-11.917-6.662-16.03 l-0.005,0.004c-4.111-4.114-9.787-6.669-16.025-6.669c-6.241,0-11.917,2.554-16.033,6.665c-4.109,4.113-6.662,9.79-6.662,16.03 v18.051V56.036L26.271,56.036z M49.149,89.448l4.581,21.139l-12.557,0.053l3.685-21.423c-3.431-1.1-5.918-4.315-5.918-8.111 c0-4.701,3.81-8.511,8.513-8.511c4.698,0,8.511,3.81,8.511,8.511C55.964,85.226,53.036,88.663,49.149,89.448L49.149,89.448z"/>
                </svg>`,
        closeBtn: `<button type="button" class="close-button" id="close-answers-button">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
                <rect x="8" y="8" width="84" height="84" rx="8"/>
                <line x1="32" y1="32" x2="68" y2="68"/>
                <line x1="68" y1="32" x2="32" y2="68"/>
            </svg>
        </button>`
    }

    createElementFromHTML(htmlString) {
        const template = document.createElement('template');
        template.innerHTML = htmlString.trim();
        return template.content.firstElementChild; 
    }

    registerSelectors() {
        for (const key of Object.keys(this.selectors)) {
            this[`${key}Element`] = document.getElementById(this.selectors[key])
        }
    }
    
    constructor() {
        this.registerSelectors();

        this.currentRoom = null;
        this.currentPlayerName = null;
        this.currentState = null;
        this.currentInput = null;
        this.currentLetters = [];
        this.tipsRemaining = 0;
        this.tipsTotal = 0;
        this.state = 'waiting';

        this.rows = [];

        this.bindEvents();

        const lockDocumentScroll = () => {
            if (document.documentElement.scrollTop !== 0) document.documentElement.scrollTop = 0;
            if (document.body.scrollTop !== 0) document.body.scrollTop = 0;
        };

        window.addEventListener('scroll', lockDocumentScroll, { passive: true });
        document.addEventListener('scroll', lockDocumentScroll, { passive: true, capture: true });
    
        
    }

    showError(message) {
        alert(message);
    }

    showText(text, timelimit=null) {
        this.showTextElement.textContent = text;
        this.showTextElement.classList.add('visible');


        if (timelimit) {
            setTimeout(() => this.hideText(), timelimit);
        }
    }

    hideText() {
        this.showTextElement.classList.remove('visible');
    }

    showScreen(screenName) {
        const screenElements = document.querySelectorAll('.screen');
        screenElements.forEach(el => el.classList.remove('is-active'));

        const scrEl = document.querySelector('.' + screenName);
        if (!scrEl) {
            console.error('Screen not found:', screenName);
        }
        scrEl.classList.add('is-active');
    }

    showWinScreen() {
        this.goalElement.classList.add('complete');
        this.showText('Победа!');
        this.state = 'gameover';
        this.tipsCountElement.classList.add('hidden');
    }

    renderRoom() {
        this.roomCodeElement.textContent = this.currentRoom?.code || "0000";
        this.roomCodeShareElement.textContent = this.currentRoom?.code || "0000";
        this.showScreen('game');
    }

    renderPlayers(players) {
        console.log('Players rendered:', players);
    }

    createNewRow(initialValue='') {
        const newRowElement = this.createElementFromHTML(this.presets.row.replace("%ROOM_CODE%", this.currentRoom.code));
        this.gamefieldInnerElement.appendChild(newRowElement);
        this.rows.push(newRowElement);

        const stepNumberElement = newRowElement.querySelector('[data-js-step-number]');
        const input = newRowElement.querySelector('.word-input');
        const letters = newRowElement.querySelectorAll('.letter');
        //const deleteBtnElement = newRowElement.querySelector('[data-js-delete-btn]');

        stepNumberElement.textContent = this.rows.length;
        this.stepsCountElement.textContent = this.rows.length;
        input.value = initialValue;
        this.currentInput = input;
        this.currentLetters = letters;

        input.addEventListener('input', () => this.updateInput());
        input.addEventListener('keyup', () => this.updateInput());
        input.addEventListener('keydown', (event) => this.handleKeyPressed(event));     
        input.addEventListener('click', () => this.updateInput());      
        input.addEventListener('focus', () => this.updateInput());
        input.addEventListener('blur', () => this.clearCursor());
        //deleteBtnElement.addEventListener('click', () => this.deleteRow(this.rows.length - 1))

        newRowElement.querySelector('.word-bg').addEventListener('click', () => input.focus());
        
        input.focus({ preventScroll: true });
        this.gamefieldElement.scrollTo({
            top: this.gamefieldElement.scrollHeight,
            behavior: 'smooth',
        });

        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;

        return newRowElement;
    }

    deleteRow(index) {
        const targetedRows = this.rows.filter((_, ind) => ind >= index);
        this.rows = this.rows.filter((_, ind) => ind < index);
        targetedRows.forEach(el => el.remove())

        this.createNewRow();
    }

    handleKeyPressed(event) {
        if (event.key === "Enter") {
            event.preventDefault();
            this.submitAnswer(event.target);
        }
    }

    addTempClass(element, classname, time) {
        element.classList.add(classname);
        setTimeout(() => {
            element.classList.remove(classname);
        }, time)
    }

    async validateAnswer() {
       if (this.rows.length < 2) return { isValid: false };
        
        const currentRow = this.rows.at(-1);
        const previousRow = this.rows.at(-2);

        const currentValue = currentRow.querySelector('.word-input').value;
        const previousValue = previousRow.querySelector('.word-input').value;

        if (!currentValue || !currentValue.trim() || currentValue.length !== this.currentRoom.mode) {
            return { isValid: false, message: `Слово должно содержать ${this.currentRoom.mode} букв(-ы)!` };
        }

        try {
            const data = await checkWord(currentValue);
            if (!data.isValid) {
                return { isValid: false, message: "Такого слова нет!" };
            }
        } catch(err) {
            console.error("Failed to check the word", err);
        } 

        const letters = currentRow.querySelectorAll('.letter');

        const changedIndecies = [];
        for (let i = 0; i < currentValue.length; i++) {
            if (currentValue[i] !== previousValue[i]) {
                changedIndecies.push(i);  
            }
        }

        return { 
            isValid: changedIndecies.length === 1,
            letters: letters,
            changedIndecies: changedIndecies,
            message: changedIndecies.length === 1 ? '' : "Слово должно отличаться на одну букву!"
        }
    }

    async submitAnswer(input) {
        if (!input) return;

        const { isValid, letters, changedIndecies, message} = await this.validateAnswer();
        const wordBGElement = input.parentElement;

        if (!isValid) {
            this.addTempClass(wordBGElement, 'not-valid', 500)
            if (letters) this.updateChangedLetters(isValid, letters, changedIndecies);
            this.showText(message || '', 2000);
            return;
        }

        input.disabled = true;
        this.addTempClass(wordBGElement, 'valid', 500)
        this.updateChangedLetters(isValid, letters, changedIndecies);

        if (this.currentRoom.level.end === input.value.trim()) {
            this.showWinScreen();
            return;
        }
        this.createNewRow();
    }

    updateChangedLetters(isValid, letters, changedIndecies) {
        for (let i = 0; i < this.currentRoom.mode; i++) {
            if (changedIndecies.includes(i)) {
                const classname = isValid ? 'changed' : 'incorrect';
                letters[i].classList.add(classname);    
            }
        }
    }

    updateInput() {
        if (!this.currentInput || !this.currentLetters) {
            console.error("input, letters:", this.currentInput, this.currentLetters)
            return;
        }

        this.currentInput.value = this.currentInput.value.replace(/[^а-яё]/gi, '').toLowerCase();
        const value = this.currentInput.value.toLowerCase();
        this.currentLetters.forEach((el, i) => {
            el.textContent = value[i] ?? '';
            el.classList.remove('changed');
            el.classList.remove('incorrect');
        });
        // active letter = caret position
        const pos = this.currentInput.selectionStart ?? value.length;
        this.currentLetters.forEach((el, i) => el.classList.toggle('is-cursor', i === pos));

        // if (this.currentInput.value.length === 4) {
        //     this.submitAnswer(this.currentInput);
        // }
    }

    clearCursor() {
        this.currentLetters.forEach(el => el.classList.remove('is-cursor'));
    }

    startGameUI() {
        console.log('Game started');
        const { start, end } = this.currentRoom.level;

        this.goalValueElement.textContent = end;
        const firstRow = this.createNewRow(start);
        const input = firstRow.querySelector('.word-input');
        input.disabled = true;

        const deleteBtn = firstRow.querySelector('[data-js-delete-btn]');
        deleteBtn.disabled = true;
        deleteBtn.classList.add('visually-hidden');

        this.createNewRow();

        this.tipsTotal = Math.max(0, this.currentRoom.level.chain.length - 2);
        this.tipsRemaining = this.tipsTotal;
        this.tipsCountElement.textContent = this.tipsRemaining;

        this.waitingOverlayElement.classList.add("hidden");

        this.renderAnswers();
    }

    createAnswerElement(answerText=null, changedInd=null) {
        const element = document.createElement('div');
        element.classList.add("answer");
        if (answerText === null && changedInd === null) {
            const wrapEl = document.createElement('div');
            wrapEl.classList.add('svg-wrapper');
            
            for (let i = 0; i < this.currentRoom.mode; i++) {
                const svgEl = this.createElementFromHTML(this.presets.lockSVG);
                wrapEl.appendChild(svgEl);
            }

            element.appendChild(wrapEl);
            element.classList.add('locked');
            return element;
        }

        if (answerText !== null && changedInd === null) {
            element.textContent = answerText;
            return element;
        }

        if (answerText !== null && changedInd !== null) {
            const beforeLetter = answerText.slice(0, changedInd);
            const changedLetter = answerText.slice(changedInd, changedInd+1);
            const afterLetter = answerText.slice(changedInd+1, answerText.length);

            element.innerHTML = `${beforeLetter}<span class="changed">${changedLetter}</span>${afterLetter}`;
            return element;
        }

        console.error("Couldn't create AnswerElement");
        return element;
    }

    getChangedLetterIndex(index) {
        const current = this.currentRoom.level.chain[index];
        const previous = this.currentRoom.level.chain[index-1];

        for (let i=0; i < current.length; i++) {
            if (current[i] !== previous[i]) {
                return i;
            }
        }
        console.error("Dod not find changed letter!", current, previous);
    }

    renderAnswers() {
        this.answersElement.replaceChildren();
        const btnEl = this.createElementFromHTML(this.presets.closeBtn);
        this.answersElement.appendChild(btnEl);

        const answerStart = this.createAnswerElement(this.currentRoom.level.start);
        this.answersElement.appendChild(answerStart);

        let answersRevealed = this.tipsTotal - this.tipsRemaining;
        for (let i=0; i < this.currentRoom.level.chain.length - 2; i++) {
            const changedLetterInd = this.getChangedLetterIndex(i + 1);
            const answerText = this.currentRoom.level.chain[i + 1];
            let newEl = document.createElement("div");
            if (answersRevealed > 0 || this.state === 'gameover') {
                newEl = this.createAnswerElement(answerText, changedLetterInd);
                answersRevealed--;
            } else {
                newEl = this.createAnswerElement();
            }
            this.answersElement.appendChild(newEl);
        }

        const answerEnd = this.createAnswerElement(this.currentRoom.level.end);
        this.answersElement.appendChild(answerEnd);
    }

    onBtnCreateRoomClick() {
        // const name = this.inpNameElement.value;
        // if (!name || !name.trim()) {
        //     this.showError("Введите имя");
        //     return
        // }
        // this.currentPlayerName = name;

        console.log('Trying to create room...');
        emitCreateRoom("", (resp) => {
            if (resp.error) return this.showError(resp.error);
            console.log("room created!")
            this.currentRoom = resp.room;
            // this.currentLevel = resp.room.level;
            // this.roomCode = resp.room.code;
            this.renderRoom();
        });

    }

    onBtnJoinRoomClick() {
        // const name = this.inpNameElement.value;
        // if (!name || !name.trim()) {
        //     this.showError("Введите имя")
        //     return;
        // }

        const code = this.inpCodeElement.value;
        if (!code || !code.trim()) {
            this.showError("Введите код");
            return;
        }
        
        // this.currentPlayerName = name;
        
        emitJoinRoom(code, "", (resp) => {
            if (resp.error) return this.showError(resp.error);
            this.currentRoom = resp.room;
            // this.currentLevel = resp.room.level;
            // this.roomCode = resp.room.code;
            this.renderRoom()
        })
    }

    onBtnStartGameClick() {
        // const { start, end } = this.currentLevel;
        // this.startGameUI(start, end);
        // return;

        if (!this.currentRoom) return;

        this.waitingTextElement.textContent = 'Ожидаем, когда все игроки будут готовы...'
        this.btnStartGameElement.classList.add('hidden');
        console.log('Trying to start game...')
        emitStartGame(this.currentRoom.code);
    }

    onBtnShowAnswerClick() {      
        this.tipsRemaining = Math.max(0, this.tipsRemaining - 1);
        this.tipsCountElement.textContent = this.tipsRemaining;

        this.renderAnswers();
        this.answersElement.classList.remove('hidden');
    }

    onCloseAnswersBtnClick() {
        this.answersElement.classList.add('hidden');   
    }

    onBtnSinglePlayerClick() {
        // const name = "SinglePlayer";
        // this.currentPlayerName = name;

        console.log('Trying to create room...');
        emitCreateRoom("", (resp) => {
            if (resp.error) return this.showError(resp.error);
            console.log("room created!")
            this.currentRoom = resp.room;
            this.waitingTextElement.textContent = "Запускаем игру..."
            this.btnStartGameElement.classList.add('hidden');
            this.renderRoom()
            emitStartGame(this.currentRoom.code);
        });
    }

    onBtnMultiPlayerClick() {
        document.getElementById('lobby-multiplayer').classList.remove('hidden');
        document.getElementById('lobby-singleplayer').classList.add('hidden');
    }

    onBtnReturnClick() {
        document.getElementById('lobby-multiplayer').classList.add('hidden');
        document.getElementById('lobby-singleplayer').classList.remove('hidden');
    }

    bindEvents() {
        this.btnCreateRoomElement.addEventListener('click', () => this.onBtnCreateRoomClick());
        this.btnJoinRoomElement.addEventListener('click', () => this.onBtnJoinRoomClick());
        this.btnStartGameElement.addEventListener('click', () => this.onBtnStartGameClick());
        this.btnShowAnswerElement.addEventListener('click', () => this.onBtnShowAnswerClick());
        this.btnSinglePlayerElement.addEventListener('click', () => this.onBtnSinglePlayerClick());
        this.btnMultiPlayerElement.addEventListener('click', () => this.onBtnMultiPlayerClick());
        this.btnReturnElement.addEventListener('click', () => this.onBtnReturnClick());
        this.gamefieldInnerElement.addEventListener('click', (e) => {
            const deleteBtn = e.target.closest('[data-js-delete-btn]');
            if (deleteBtn) {
                const rowElement = deleteBtn.parentElement;
                const ind = this.rows.indexOf(rowElement);
                this.deleteRow(ind);
            }
        })
        this.answersElement.addEventListener('click',  (e) => {
            const closeBtn = e.target.closest('#close-answers-button');
            if (closeBtn) {
                this.onCloseAnswersBtnClick();
            }
        })

        onGameStarted((room) => {
            this.currentRoom = room;
            // this.currentLevel = room.level;
            // this.roomCode = room.code;
            this.startGameUI();
        });

        onError(({ message }) => {
            this.showError(message);
        });

        onPlayersUpdated((players) => {
            console.log(players);
            const playersCount = players.length || 0;
            this.waitingTextElement.textContent = `Игроков подключено: ${playersCount}`;

            if (playersCount > 1) {
                this.btnStartGameElement.classList.remove("hidden");
            }
        })
    }
}

export default UI;