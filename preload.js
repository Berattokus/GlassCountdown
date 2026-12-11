
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('countdownAPI', {
    getSettings: () => ipcRenderer.invoke('get-settings'),

    saveSettings: (settings) =>
        ipcRenderer.invoke('save-settings', settings),

    resizeWindow: (expanded) =>
    ipcRenderer.invoke('resize-window', expanded),

    onWindowResized: (callback) =>
    ipcRenderer.on('window-resized', (event, expanded) => callback(expanded))
});
