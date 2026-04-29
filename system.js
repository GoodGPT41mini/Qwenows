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
});

// Симуляция загрузки
function simulateBoot() {
    const progressBar = document.getElementById('loading-progress');
    const bootText = document.getElementById('boot-text');
    const bootMessages = [
        'Инициализация ядра...',
        'Загрузка драйверов...',
        'Запуск системных служб...',
        'Подготовка рабочего стола...'
    ];
    
    let progress = 0;
    let messageIndex = 0;
    
    const interval = setInterval(() => {
        progress += Math.random() * 20 + 5;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            
            setTimeout(() => {
                document.getElementById('boot-screen').classList.add('hidden');
                document.getElementById('desktop').classList.remove('hidden');
                showNotification('Добро пожаловать в Qwenows OS!');
            }, 500);
        }
        
        progressBar.style.width = progress + '%';
        
        if (progress > (messageIndex + 1) * 25 && messageIndex < bootMessages.length) {
            bootText.textContent = bootMessages[messageIndex];
            messageIndex++;
        }
    }, 300);
}

// Настройка обработчиков событий
function setupEventListeners() {
    // Кнопка Пуск
    document.getElementById('start-btn').addEventListener('click', toggleStartMenu);
    
    // Кнопка выключения
    document.getElementById('shutdown-btn').addEventListener('click', shutdown);
    
    // Иконки на рабочем столе
    document.querySelectorAll('.desktop-icon').forEach(icon => {
        icon.addEventListener('dblclick', () => {
            const appName = icon.getAttribute('data-app');
            openApp(appName);
        });
    });
    
    // Элементы меню Пуск
    document.querySelectorAll('.start-menu-item').forEach(item => {
        item.addEventListener('click', () => {
            const appName = item.getAttribute('data-app');
            openApp(appName);
            toggleStartMenu();
        });
    });
    
    // Закрытие меню Пуск при клике вне его
    document.addEventListener('click', (e) => {
        const startMenu = document.getElementById('start-menu');
        const startBtn = document.getElementById('start-btn');
        
        if (!startMenu.contains(e.target) && !startBtn.contains(e.target) && !startMenu.classList.contains('hidden')) {
            startMenu.classList.add('hidden');
        }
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
    // Деактивация всех окон
    Object.keys(openWindows).forEach(winId => {
        openWindows[winId].element.style.zIndex = zIndex - 1;
    });
    
    // Активация выбранного окна
    if (openWindows[id]) {
        openWindows[id].element.style.zIndex = ++zIndex;
        activeWindow = id;
        
        // Обновление панели задач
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
    
    // Удаление окна
    windowData.element.remove();
    
    // Удаление из панели задач
    const taskbarApp = document.getElementById(`taskbar-app-${id}`);
    if (taskbarApp) taskbarApp.remove();
    
    // Удаление из состояния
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
        // Сохранение текущей позиции и размера
        windowData.previousRect = {
            width: windowData.element.style.width,
            height: windowData.element.style.height,
            left: windowData.element.style.left,
            top: windowData.element.style.top
        };
        
        // Разворачивание на весь экран
        windowData.element.style.width = '100%';
        windowData.element.style.height = 'calc(100vh - 50px)';
        windowData.element.style.left = '0';
        windowData.element.style.top = '0';
        windowData.maximized = true;
    } else {
        // Восстановление предыдущего размера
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
    document.getElementById('clock').textContent = `${hours}:${minutes}`;
}

// Выключение системы
function shutdown() {
    document.getElementById('start-menu').classList.add('hidden');
    
    const desktop = document.getElementById('desktop');
    desktop.innerHTML = `
        <div style="display: flex; justify-content: center; align-items: center; height: 100vh; background: #000; color: white; flex-direction: column;">
            <h1>Завершение работы...</h1>
            <p>Теперь можно закрыть вкладку браузера</p>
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

// Уведомления
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 60px;
        right: 20px;
        background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(10px);
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        z-index: 10001;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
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
