'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('servicePilot', {
  list: () => ipcRenderer.invoke('svc:list'),
  control: (name, action) => ipcRenderer.invoke('svc:control', { name, action }),
});
