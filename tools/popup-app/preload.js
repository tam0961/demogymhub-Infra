'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('gymhubPopup', {
  openPage: (p) => ipcRenderer.send('popup:open', String(p)),
  setVisible: (visible, height, width) => ipcRenderer.send('popup:visible', !!visible, Number(height) || 0, Number(width) || 0),
});
