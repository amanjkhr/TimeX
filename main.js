const { app, BrowserWindow, globalShortcut, Menu } = require('electron');
const path = require('path');

// Keep a global reference to prevent garbage collection
let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 900,
        height: 700,
        minWidth: 600,
        minHeight: 500,
        titleBarStyle: 'hiddenInset',
        trafficLightPosition: { x: 16, y: 16 },
        backgroundColor: '#0a0a0f',
        vibrancy: 'under-window',
        visualEffectState: 'active',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
        },
        show: false,
        icon: path.join(__dirname, 'favicon.svg'),
    });

    mainWindow.loadFile('index.html');

    // Show window when ready (prevents flash of white)
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    // Handle fullscreen toggle natively
    mainWindow.on('enter-full-screen', () => {
        mainWindow.webContents.executeJavaScript(
            'document.body.classList.add("electron-fullscreen")'
        );
    });

    mainWindow.on('leave-full-screen', () => {
        mainWindow.webContents.executeJavaScript(
            'document.body.classList.remove("electron-fullscreen")'
        );
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// Build application menu
function buildMenu() {
    const template = [
        {
            label: app.name,
            submenu: [
                { role: 'about' },
                { type: 'separator' },
                { role: 'hide' },
                { role: 'hideOthers' },
                { role: 'unhide' },
                { type: 'separator' },
                { role: 'quit' },
            ],
        },
        {
            label: 'View',
            submenu: [
                { role: 'reload' },
                { type: 'separator' },
                {
                    label: 'Toggle Fullscreen',
                    accelerator: 'Cmd+Shift+F',
                    click: () => {
                        if (mainWindow) {
                            mainWindow.setFullScreen(!mainWindow.isFullScreen());
                        }
                    },
                },
                { type: 'separator' },
                { role: 'zoomIn' },
                { role: 'zoomOut' },
                { role: 'resetZoom' },
            ],
        },
        {
            label: 'Timer',
            submenu: [
                {
                    label: 'Pause / Resume',
                    accelerator: 'Space',
                    click: () => {
                        if (mainWindow) {
                            mainWindow.webContents.executeJavaScript(
                                'document.dispatchEvent(new KeyboardEvent("keydown", { code: "Space" }))'
                            );
                        }
                    },
                },
                {
                    label: 'Reset',
                    accelerator: 'CmdOrCtrl+R',
                    click: () => {
                        if (mainWindow) {
                            mainWindow.webContents.executeJavaScript(
                                'document.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyR" }))'
                            );
                        }
                    },
                },
                { type: 'separator' },
                {
                    label: 'Add 1 Minute',
                    accelerator: 'Up',
                    click: () => {
                        if (mainWindow) {
                            mainWindow.webContents.executeJavaScript(
                                'document.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowUp" }))'
                            );
                        }
                    },
                },
                {
                    label: 'Subtract 1 Minute',
                    accelerator: 'Down',
                    click: () => {
                        if (mainWindow) {
                            mainWindow.webContents.executeJavaScript(
                                'document.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowDown" }))'
                            );
                        }
                    },
                },
            ],
        },
        {
            label: 'Window',
            submenu: [
                { role: 'minimize' },
                { role: 'close' },
                { type: 'separator' },
                { role: 'front' },
            ],
        },
    ];

    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// App lifecycle
app.whenReady().then(() => {
    createWindow();
    buildMenu();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
