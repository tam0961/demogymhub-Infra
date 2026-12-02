'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('gymhubPopup', {
  setVisible: (visible, height) => ipcRenderer.send('popup:visible', !!visible, Number(height) || 0),
});
