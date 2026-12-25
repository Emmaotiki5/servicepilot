'use strict';

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { listServices, controlService } = require('./serviceManager');

let mainWindow = null;
if (!app.requestSingleInstanceLock()) app.quit();
else app.on('second-instance', () => { if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.show(); mainWindow.focus(); } });

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180, height: 760, minWidth: 880, minHeight: 560,
    backgroundColor: '#0f1218', titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#0f1218', symbolColor: '#e6eaf2', height: 40 },
    show: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: false },
  });
  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
  mainWindow.on('closed', () => { mainWindow = null; });
}

ipcMain.handle('svc:list', () => listServices());
ipcMain.handle('svc:control', (_e, { name, action }) => controlService(name, action));

app.whenReady().then(() => { createWindow(); app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); }); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
