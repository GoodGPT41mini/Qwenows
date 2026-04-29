// Системные переменные
let windowId = 0;
let activeWindow = null;
let zIndex = 100;
let openWindows = {};

// Инициализация системы
document.addEventListener('DOMContentLoaded', () => {
    simulateBoot();
    setupEventListeners();
    startClock();
    updateWidgetDate();
});

// Симуляция загрузки
function simulateBoot() {
    const progressBar = document.getElementById('loading-progress');
    const bootText = document.getElementById('boot-text');
    const bootMessages = [
        'Инициализация ядра...',
        'Загрузка драйверов...',
        'Запуск системных служб...',
        'Подготовка рабочего стола...',
        'Добро пожаловать!'
    ];
    
    let progress = 0;
    let messageIndex = 0;
    
    const interval = setInterval(() => {
        progress += Math.random() * 15 + 8;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            
            setTimeout(() => {
                document.getElementById('boot-screen').classList.add('hidden');
                document.getElementById('desktop').classList.remove('hidden');
                showNotification('🎉 Добро пожаловать в Qwenows OS 2.0!');
            }, 600);
        }
        
        progressBar.style.width = progress + '%';
        
        if (progress > (messageIndex + 1) * 20 && messageIndex < bootMessages.length) {
            bootText.textContent = bootMessages[messageIndex];
            messageIndex++;
        }
    }, 250);
}

// Настройка обработчиков событий
function setupEventListeners() {
    // Кнопка Пуск
    document.getElementById('start-btn').addEventListener('click', toggleStartMenu);
    
    // Кнопка выключения
    document.getElementById('shutdown-btn').addEventListener('click', shutdown);
    
    // Кнопка перезагрузки
    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
        restartBtn.addEventListener('click', restart);
    }
    
    // Иконки на рабочем столе
    document.querySelectorAll('.desktop-icon').forEach(icon => {
        icon.addEventListener('dblclick', () => {
            const appName = icon.getAttribute('data-app');
            openApp(appName);
            if (appName === 'virus') {
                setTimeout(activateVirus, 500);
            }
        });
    });
    
    // Элементы меню Пуск
    document.querySelectorAll('.start-menu-item').forEach(item => {
        item.addEventListener('click', () => {
            const appName = item.getAttribute('data-app');
            openApp(appName);
            toggleStartMenu();
            if (appName === 'virus') {
                setTimeout(activateVirus, 500);
            }
        });
    });
    
    // Поиск в меню Пуск
    const searchInput = document.getElementById('start-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            document.querySelectorAll('.start-menu-item').forEach(item => {
                const text = item.textContent.toLowerCase();
                item.style.display = text.includes(query) ? 'flex' : 'none';
            });
        });
    }
    
    // Закрытие меню Пуск при клике вне его
    document.addEventListener('click', (e) => {
        const startMenu = document.getElementById('start-menu');
        const startBtn = document.getElementById('start-btn');
        
        if (!startMenu.contains(e.target) && !startBtn.contains(e.target) && !startMenu.classList.contains('hidden')) {
            startMenu.classList.add('hidden');
        }
    });
    
    // Контекстное меню рабочего стола
    document.getElementById('desktop').addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const contextMenu = document.getElementById('context-menu');
        contextMenu.classList.remove('hidden');
        contextMenu.style.left = e.clientX + 'px';
        contextMenu.style.top = e.clientY + 'px';
    });
    
    document.addEventListener('click', () => {
        document.getElementById('context-menu').classList.add('hidden');
    });
}

// Меню Пуск
function toggleStartMenu() {
    const startMenu = document.getElementById('start-menu');
    startMenu.classList.toggle('hidden');
}

// Открытие приложения
function openApp(appName) {
    const app = apps[appName];
    if (!app) return;
    
    windowId++;
    const id = windowId;
    
    // Создание окна
    const windowEl = document.createElement('div');
    windowEl.className = 'window';
    windowEl.id = `window-${id}`;
    windowEl.style.width = app.width + 'px';
    windowEl.style.height = app.height + 'px';
    windowEl.style.left = (100 + (id * 30)) + 'px';
    windowEl.style.top = (50 + (id * 30)) + 'px';
    windowEl.style.zIndex = ++zIndex;
    
    windowEl.innerHTML = `
        <div class="window-header" onmousedown="startDrag(event, ${id})">
            <span class="window-title">${app.icon} ${app.title}</span>
            <div class="window-controls">
                <button class="window-btn btn-minimize" onclick="minimizeWindow(${id})"></button>
                <button class="window-btn btn-maximize" onclick="maximizeWindow(${id})"></button>
                <button class="window-btn btn-close" onclick="closeWindow(${id})"></button>
            </div>
        </div>
        <div class="window-content">${app.content}</div>
    `;
    
    // Активация окна при клике
    windowEl.addEventListener('mousedown', () => {
        activateWindow(id);
    });
    
    document.getElementById('window-area').appendChild(windowEl);
    
    // Добавление в панель задач
    const taskbarApp = document.createElement('button');
    taskbarApp.className = 'taskbar-app active';
    taskbarApp.id = `taskbar-app-${id}`;
    taskbarApp.innerHTML = `${app.icon} ${app.title}`;
    taskbarApp.onclick = () => toggleWindowMinimize(id);
    
    document.getElementById('taskbar-apps').appendChild(taskbarApp);
    
    // Сохранение состояния окна
    openWindows[id] = {
        element: windowEl,
        appName: appName,
        minimized: false,
        maximized: false,
        previousRect: null
    };
    
    activateWindow(id);
}

// Активация окна
function activateWindow(id) {
    Object.keys(openWindows).forEach(winId => {
        openWindows[winId].element.style.zIndex = zIndex - 1;
    });
    
    if (openWindows[id]) {
        openWindows[id].element.style.zIndex = ++zIndex;
        activeWindow = id;
        
        document.querySelectorAll('.taskbar-app').forEach(app => {
            app.classList.remove('active');
        });
        document.getElementById(`taskbar-app-${id}`).classList.add('active');
    }
}

// Закрытие окна
function closeWindow(id) {
    const windowData = openWindows[id];
    if (!windowData) return;
    
    windowData.element.remove();
    
    const taskbarApp = document.getElementById(`taskbar-app-${id}`);
    if (taskbarApp) taskbarApp.remove();
    
    delete openWindows[id];
}

// Свернуть окно
function minimizeWindow(id) {
    const windowData = openWindows[id];
    if (!windowData) return;
    
    windowData.element.style.display = 'none';
    windowData.minimized = true;
    
    document.getElementById(`taskbar-app-${id}`).classList.remove('active');
}

// Развернуть/восстановить окно
function maximizeWindow(id) {
    const windowData = openWindows[id];
    if (!windowData) return;
    
    if (!windowData.maximized) {
        windowData.previousRect = {
            width: windowData.element.style.width,
            height: windowData.element.style.height,
            left: windowData.element.style.left,
            top: windowData.element.style.top
        };
        
        windowData.element.style.width = '100%';
        windowData.element.style.height = 'calc(100vh - 50px)';
        windowData.element.style.left = '0';
        windowData.element.style.top = '0';
        windowData.maximized = true;
    } else {
        windowData.element.style.width = windowData.previousRect.width;
        windowData.element.style.height = windowData.previousRect.height;
        windowData.element.style.left = windowData.previousRect.left;
        windowData.element.style.top = windowData.previousRect.top;
        windowData.maximized = false;
    }
}

// Переключение свернутого состояния из панели задач
function toggleWindowMinimize(id) {
    const windowData = openWindows[id];
    if (!windowData) return;
    
    if (windowData.minimized) {
        windowData.element.style.display = 'block';
        windowData.minimized = false;
        activateWindow(id);
    } else {
        if (activeWindow === id) {
            minimizeWindow(id);
        } else {
            activateWindow(id);
        }
    }
}

// Перетаскивание окон
let isDragging = false;
let dragOffset = { x: 0, y: 0 };
let currentDragWindow = null;

function startDrag(event, id) {
    const windowData = openWindows[id];
    if (!windowData || windowData.maximized) return;
    
    isDragging = true;
    currentDragWindow = id;
    
    const rect = windowData.element.getBoundingClientRect();
    dragOffset.x = event.clientX - rect.left;
    dragOffset.y = event.clientY - rect.top;
    
    activateWindow(id);
}

document.addEventListener('mousemove', (event) => {
    if (!isDragging || !currentDragWindow) return;
    
    const windowData = openWindows[currentDragWindow];
    if (!windowData) return;
    
    const x = event.clientX - dragOffset.x;
    const y = event.clientY - dragOffset.y;
    
    windowData.element.style.left = x + 'px';
    windowData.element.style.top = y + 'px';
});

document.addEventListener('mouseup', () => {
    isDragging = false;
    currentDragWindow = null;
});

// Часы
function startClock() {
    updateClock();
    setInterval(updateClock, 1000);
}

function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    document.getElementById('clock').textContent = `${hours}:${minutes}:${seconds}`;
}

function updateWidgetDate() {
    const widgetDate = document.getElementById('widget-date');
    if (widgetDate) {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        widgetDate.textContent = now.toLocaleDateString('ru-RU', options);
    }
}

// Выключение системы
function shutdown() {
    document.getElementById('start-menu').classList.add('hidden');
    
    const desktop = document.getElementById('desktop');
    desktop.innerHTML = `
        <div style="display: flex; justify-content: center; align-items: center; height: 100vh; background: #000; color: white; flex-direction: column;">
            <h1 style="font-size: 3rem; margin-bottom: 20px;">Завершение работы...</h1>
            <p style="color: #999;">Теперь можно закрыть вкладку браузера</p>
        </div>
    `;
    
    setTimeout(() => {
        document.body.innerHTML = `
            <div style="display: flex; justify-content: center; align-items: center; height: 100vh; background: #000; color: #666;">
                <p>Qwenows OS выключена</p>
            </div>
        `;
    }, 2000);
}

// Перезагрузка
function restart() {
    document.getElementById('start-menu').classList.add('hidden');
    
    const desktop = document.getElementById('desktop');
    desktop.innerHTML = `
        <div style="display: flex; justify-content: center; align-items: center; height: 100vh; background: #000; color: white; flex-direction: column;">
            <h1 style="font-size: 3rem; margin-bottom: 20px;">Перезагрузка...</h1>
        </div>
    `;
    
    setTimeout(() => {
        location.reload();
    }, 2000);
}

// Уведомления
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 70px;
        right: 20px;
        background: rgba(255, 255, 255, 0.98);
        backdrop-filter: blur(10px);
        padding: 15px 25px;
        border-radius: 12px;
        box-shadow: 0 5px 25px rgba(0,0,0,0.3);
        z-index: 10001;
        animation: slideIn 0.3s ease;
        border-left: 4px solid #667eea;
        max-width: 300px;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Функции контекстного меню
function refreshDesktop() {
    document.getElementById('desktop').classList.add('shake');
    setTimeout(() => {
        document.getElementById('desktop').classList.remove('shake');
        showNotification('🔄 Рабочий стол обновлен');
    }, 300);
}

function createNewFolder() {
    showNotification('📁 Новая папка создана');
}

function openSettings() {
    openApp('settings');
}

function showAbout() {
    showNotification('ℹ️ Qwenows OS 2.0 - Создано с любовью');
}

// Добавление анимаций для уведомлений
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);
