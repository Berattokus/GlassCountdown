
const {
    app,
    BrowserWindow,
    Tray,
    Menu,
    nativeImage,
    ipcMain
} = require('electron');

const fs = require('fs');
const path = require('path');

const settingsFile = () => path.join(
    app.getPath('userData'),
    'countdown-settings.json'
);

ipcMain.handle('get-settings', () => {
    try {
        return JSON.parse(
            fs.readFileSync(settingsFile(), 'utf8')
        );
    } catch {
        return {
            title: 'Hedefime Kalan Süre',
            targetDate: '2028-07-18T00:00'
        };
    }
});

ipcMain.handle('save-settings', (event, settings) => {

    if (
        !settings ||
        typeof settings.title !== 'string' ||
        settings.title.length > 60 ||
        typeof settings.targetDate !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(settings.targetDate)
    ) {
        throw new Error('Geçersiz ayarlar.');
    }

    const date = new Date(settings.targetDate);

    if (Number.isNaN(date.getTime())) {
        throw new Error('Geçersiz tarih.');
    }

    fs.writeFileSync(
        settingsFile(),
        JSON.stringify(settings, null, 2)
    );

    return { success: true };
});

let win;
let tray;
let isQuitting = false;
let saveTimer;

    ipcMain.handle('resize-window', (event, expanded) => {
    if (!win || win.isDestroyed()) return;

    const height = expanded ? 360 : 220;

    win.setContentSize(420, height);

    console.log(
        'Pencerenin gerçek boyutu:',
        win.getContentSize()
    );

    return true;
});

function createWindow() {

    const positionFile = path.join(
        app.getPath('userData'),
        'window-position.json'
    );

    let savedPosition = {};

    try {
        savedPosition = JSON.parse(
            fs.readFileSync(positionFile, 'utf8')
        );
    } catch (error) {
        savedPosition = {};
    }

    const options = {
        width: 420,
        height: 220,
        resizable: false,
        frame: false,
        transparent: true,
        backgroundColor: '#00000000',
        alwaysOnTop: false,
        hasShadow: false,
        show: false,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        }
    };

    if (
        Number.isFinite(savedPosition.x) &&
        Number.isFinite(savedPosition.y)
    ) {
        options.x = savedPosition.x;
        options.y = savedPosition.y;
    }

    win = new BrowserWindow(options);

    // Görev çubuğunda görünmesini engelle
    win.setSkipTaskbar(true);

    win.loadFile('index.html');

    win.once('ready-to-show', () => {
        win.show();
    });

    // Pencere konumunu kaydet
    win.on('move', () => {
        clearTimeout(saveTimer);

        saveTimer = setTimeout(() => {
            if (!win || win.isDestroyed()) return;

            fs.writeFileSync(
                positionFile,
                JSON.stringify({
                    x: win.getBounds().x,
                    y: win.getBounds().y
                })
            );
        }, 300);
    });

    // X ile kapatıldığında gizle
    win.on('close', (event) => {
        if (!isQuitting) {
            event.preventDefault();
            win.hide();
        }
    });
}

function createTray() {

    const iconBase64 =
        'iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAABPElEQVR4nOWXvwqDMBDGz9J3EJx9CwfB3a10din4BH0In0BwEbq6uQsOfYYuzoJPYYcSSaIxdzX+Kb3RxHy/fF7iHcC/h6WbkFdtv1QkChylzlknfL9dluoPa02BTJLlVdubEJYjyYoRxGkrcYCPm/InFQDWFFdBjBzYOobvQd29X8ajZ3WYot9n+aA8BRRheYwCQgLgxZlI1zwBAMB2vWHcL2M0BDoH+N2pFufH5pwiA1CtpUDsfgq0AN8kFj9f58LxHfgZgK55DkdyUwDb9cB2PQHEKAA2mWQIBqJLXqM5wLtxfT1Q76AAqLcbE8ccXbQDPIQKhB/D3hukn1EdpsIPRwdrHIBffGk9wEIoELcoyQDE4vRYN2EUOFaSFasKyqX5yIE1Iab6AmXLZLIzYhtCd0ZTIEtirjfcPd7qdJ73keWxywAAAABJRU5ErkJggg==';

    const icon = nativeImage.createFromDataURL(
        'data:image/png;base64,' + iconBase64
    );

    tray = new Tray(icon);

    tray.setToolTip('Glass Countdown');

    const contextMenu = Menu.buildFromTemplate([
        {
            label: 'Widget\'ı Göster',
            click: () => {
                win.show();
            }
        },
        {
            label: 'Widget\'ı Gizle',
            click: () => {
                win.hide();
            }
        },
        {
            type: 'separator'
        },
        {
            label: 'Çıkış',
            click: () => {
                isQuitting = true;
                app.quit();
            }
        }
    ]);

    tray.setContextMenu(contextMenu);

    // Çift tıklamayla widget'ı aç
    tray.on('double-click', () => {
        win.show();
    });
}

app.whenReady().then(() => {

    if (process.platform === 'win32' && app.isPackaged) {
        app.setLoginItemSettings({
            openAtLogin: true,
            path: process.execPath
        });
    }

    createWindow();
    createTray();
});

app.on('before-quit', () => {
    isQuitting = true;
});

app.on('window-all-closed', () => {
    // Sistem tepsisi uygulaması açık kalır
});
