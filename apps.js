// Конфигурация приложений
const apps = {
    explorer: {
        title: 'Проводник',
        icon: '📁',
        width: 600,
        height: 400,
        content: `
            <div class="app-explorer">
                <div class="explorer-sidebar">
                    <div class="folder-item" onclick="navigateFolder('desktop')">🖥️ Рабочий стол</div>
                    <div class="folder-item" onclick="navigateFolder('documents')">📄 Документы</div>
                    <div class="folder-item" onclick="navigateFolder('downloads')">⬇️ Загрузки</div>
                    <div class="folder-item" onclick="navigateFolder('pictures')">🖼️ Изображения</div>
                    <div class="folder-item" onclick="navigateFolder('music')">🎵 Музыка</div>
                </div>
                <div class="explorer-main" id="explorer-content">
                    <h3>Рабочий стол</h3>
                    <div class="folder-item">📁 Папка 1</div>
                    <div class="folder-item">📁 Папка 2</div>
                    <div class="folder-item">📄 Файл.txt</div>
                </div>
            </div>
        `
    },
    browser: {
        title: 'Браузер',
        icon: '🌐',
        width: 800,
        height: 500,
        content: `
            <div class="app-browser">
                <div class="browser-url-bar">
                    <input type="text" id="browser-url" placeholder="Введите URL..." value="https://example.com">
                    <button id="browser-go" onclick="loadUrl()">Перейти</button>
                </div>
                <iframe id="browser-frame" src="about:blank"></iframe>
            </div>
        `
    },
    terminal: {
        title: 'Терминал',
        icon: '💻',
        width: 600,
        height: 400,
        content: `
            <div class="app-terminal">
                <div class="terminal-output" id="terminal-output">
                    <div>Qwenows OS [Version 1.0]</div>
                    <div>(c) 2024 Qwen Corporation. All rights reserved.</div>
                    <div></div>
                </div>
                <div class="terminal-input-line">
                    <span class="terminal-prompt">C:\\Users\\Qwen></span>
                    <input type="text" id="terminal-input" autocomplete="off" onkeydown="handleTerminalInput(event)">
                </div>
            </div>
        `
    },
    notepad: {
        title: 'Блокнот',
        icon: '📝',
        width: 500,
        height: 400,
        content: `
            <div class="app-notepad">
                <textarea id="notepad-area" placeholder="Начните печатать..."></textarea>
            </div>
        `
    },
    calculator: {
        title: 'Калькулятор',
        icon: '🔢',
        width: 300,
        height: 400,
        content: `
            <div class="app-calculator">
                <div class="calc-display" id="calc-display">0</div>
                <button class="calc-btn clear" onclick="calcClear()">C</button>
                <button class="calc-btn operator" onclick="calcInput('/')">/</button>
                <button class="calc-btn operator" onclick="calcInput('*')">*</button>
                <button class="calc-btn" onclick="calcBackspace()">←</button>
                <button class="calc-btn" onclick="calcInput('7')">7</button>
                <button class="calc-btn" onclick="calcInput('8')">8</button>
                <button class="calc-btn" onclick="calcInput('9')">9</button>
                <button class="calc-btn operator" onclick="calcInput('-')">-</button>
                <button class="calc-btn" onclick="calcInput('4')">4</button>
                <button class="calc-btn" onclick="calcInput('5')">5</button>
                <button class="calc-btn" onclick="calcInput('6')">6</button>
                <button class="calc-btn operator" onclick="calcInput('+')">+</button>
                <button class="calc-btn" onclick="calcInput('1')">1</button>
                <button class="calc-btn" onclick="calcInput('2')">2</button>
                <button class="calc-btn" onclick="calcInput('3')">3</button>
                <button class="calc-btn equals" onclick="calcEquals()" style="grid-row: span 2;">=</button>
                <button class="calc-btn" onclick="calcInput('0')" style="grid-column: span 2;">0</button>
                <button class="calc-btn" onclick="calcInput('.')">.</button>
            </div>
        `
    },
    settings: {
        title: 'Настройки',
        icon: '⚙️',
        width: 500,
        height: 400,
        content: `
            <div class="app-settings">
                <h2>Настройки системы</h2>
                <div class="setting-item">
                    <label>Тёмная тема</label>
                    <label class="toggle-switch">
                        <input type="checkbox" onchange="toggleDarkMode(this)">
                        <span class="slider"></span>
                    </label>
                </div>
                <div class="setting-item">
                    <label>Анимации</label>
                    <label class="toggle-switch">
                        <input type="checkbox" checked onchange="toggleAnimations(this)">
                        <span class="slider"></span>
                    </label>
                </div>
                <div class="setting-item">
                    <label>Звуки системы</label>
                    <label class="toggle-switch">
                        <input type="checkbox" checked onchange="toggleSounds(this)">
                        <span class="slider"></span>
                    </label>
                </div>
                <div class="setting-item">
                    <label>Уведомления</label>
                    <label class="toggle-switch">
                        <input type="checkbox" checked onchange="toggleNotifications(this)">
                        <span class="slider"></span>
                    </label>
                </div>
                <div style="padding: 20px; text-align: center; color: #666;">
                    <p>Qwenows OS Version 1.0</p>
                    <p>Создано с помощью HTML, CSS и JavaScript</p>
                </div>
            </div>
        `
    }
};

// Переменные для калькулятора
let calcValue = '0';
let calcPreviousValue = '';
let calcOperator = '';
let calcNewNumber = true;

// Функции калькулятора
function calcInput(value) {
    const display = document.getElementById('calc-display');
    if (calcNewNumber && !isNaN(value)) {
        calcValue = value;
        calcNewNumber = false;
    } else if (['+', '-', '*', '/'].includes(value)) {
        calcPreviousValue = calcValue;
        calcOperator = value;
        calcNewNumber = true;
        return;
    } else {
        calcValue += value;
    }
    display.textContent = calcValue;
}

function calcClear() {
    calcValue = '0';
    calcPreviousValue = '';
    calcOperator = '';
    calcNewNumber = true;
    document.getElementById('calc-display').textContent = '0';
}

function calcBackspace() {
    calcValue = calcValue.slice(0, -1) || '0';
    document.getElementById('calc-display').textContent = calcValue;
}

function calcEquals() {
    if (!calcOperator || !calcPreviousValue) return;
    
    let result;
    const prev = parseFloat(calcPreviousValue);
    const current = parseFloat(calcValue);
    
    switch (calcOperator) {
        case '+': result = prev + current; break;
        case '-': result = prev - current; break;
        case '*': result = prev * current; break;
        case '/': result = prev / current; break;
    }
    
    calcValue = result.toString();
    calcPreviousValue = '';
    calcOperator = '';
    calcNewNumber = true;
    document.getElementById('calc-display').textContent = result;
}

// Функции терминала
function handleTerminalInput(event) {
    if (event.key === 'Enter') {
        const input = document.getElementById('terminal-input');
        const command = input.value.trim();
        const output = document.getElementById('terminal-output');
        
        output.innerHTML += `<div>C:\\Users\\Qwen>${command}</div>`;
        
        // Обработка команд
        const response = processCommand(command);
        if (response) {
            output.innerHTML += `<div>${response}</div>`;
        }
        
        output.innerHTML += '<div></div>';
        input.value = '';
        output.scrollTop = output.scrollHeight;
    }
}

function processCommand(command) {
    const cmd = command.toLowerCase();
    
    if (cmd === 'help') {
        return 'Доступные команды: help, ver, date, time, cls, echo, whoami, exit';
    } else if (cmd === 'ver') {
        return 'Qwenows OS Version 1.0';
    } else if (cmd === 'date') {
        return new Date().toLocaleDateString('ru-RU');
    } else if (cmd === 'time') {
        return new Date().toLocaleTimeString('ru-RU');
    } else if (cmd === 'cls') {
        document.getElementById('terminal-output').innerHTML = '';
        return '';
    } else if (cmd.startsWith('echo ')) {
        return command.substring(5);
    } else if (cmd === 'whoami') {
        return 'qwen\\user';
    } else if (cmd === 'exit') {
        return 'Используйте кнопку закрытия окна для выхода';
    } else if (cmd === '') {
        return '';
    } else {
        return `'${command}' не является внутренней или внешней командой.`;
    }
}

// Функции проводника
function navigateFolder(folder) {
    const content = document.getElementById('explorer-content');
    const folders = {
        desktop: { name: 'Рабочий стол', items: ['📁 Папка 1', '📁 Папка 2', '📄 Файл.txt'] },
        documents: { name: 'Документы', items: ['📄 Документ.docx', '📊 Таблица.xlsx', '📁 Проекты'] },
        downloads: { name: 'Загрузки', items: ['📦 Установщик.exe', '🎵 Музыка.mp3', '🎬 Видео.mp4'] },
        pictures: { name: 'Изображения', items: ['🖼️ Фото1.jpg', '🖼️ Фото2.png', '📁 Скриншоты'] },
        music: { name: 'Музыка', items: ['🎵 Трек1.mp3', '🎵 Трек2.mp3', '🎵 Трек3.mp3'] }
    };
    
    const folderData = folders[folder];
    content.innerHTML = `<h3>${folderData.name}</h3>`;
    folderData.items.forEach(item => {
        content.innerHTML += `<div class="folder-item">${item}</div>`;
    });
}

// Функции браузера
function loadUrl() {
    const url = document.getElementById('browser-url').value;
    const iframe = document.getElementById('browser-frame');
    
    // Примечание: большинство сайтов блокируют отображение в iframe
    iframe.src = 'about:blank';
    setTimeout(() => {
        iframe.contentWindow.document.write(`
            <html>
                <head><title>${url}</title></head>
                <body style="font-family: Arial; padding: 20px;">
                    <h1>Qwenows Браузер</h1>
                    <p>Запрошенный URL: ${url}</p>
                    <p style="color: #666;">Примечание: Многие сайты блокируют отображение в iframe из соображений безопасности.</p>
                    <p>Это демонстрационный режим браузера.</p>
                </body>
            </html>
        `);
    }, 100);
}

// Настройки
function toggleDarkMode(checkbox) {
    const desktop = document.getElementById('desktop');
    if (checkbox.checked) {
        desktop.style.background = 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)';
    } else {
        desktop.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)';
    }
}

function toggleAnimations(checkbox) {
    const windows = document.querySelectorAll('.window');
    windows.forEach(win => {
        win.style.animation = checkbox.checked ? 'fadeIn 0.3s ease' : 'none';
    });
}

function toggleSounds(checkbox) {
    alert(checkbox.checked ? 'Звуки включены' : 'Звуки выключены');
}

function toggleNotifications(checkbox) {
    if (checkbox.checked) {
        showNotification('Уведомления включены');
    }
}
