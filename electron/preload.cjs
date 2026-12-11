const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('gameApp', { quit: () => ipcRenderer.send('quit-game') });
