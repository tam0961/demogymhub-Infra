'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('gymhubPopup', {
  openPage: (p) => ipcRenderer.send('popup:open', String(p)),
  setVisible: (visible, height) => ipcRenderer.send('popup:visible', !!visible, Number(height) || 0),
});
