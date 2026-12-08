'use strict';
// Ung dung popup check-in cho may le tan: chay khi mo may, cua so an, khi khach quet mat thi hien popup tren cung 10 giay roi tu tat.
// Giao dien la trang /popup cua DemoGym (cung component voi popup tren web), nen cap nhat tren server la ung dung cap nhat theo.
const { app, BrowserWindow, Tray, Menu, ipcMain, nativeImage, screen, shell, powerMonitor, session } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

if (!app.requestSingleInstanceLock()) app.quit();

const readConfig = () => {
  const dirs = [app.isPackaged ? path.dirname(process.execPath) : __dirname, app.getPath('userData')];
  for (const d of dirs) {
    try { return JSON.parse(fs.readFileSync(path.join(d, 'config.json'), 'utf8').replace(/^\uFEFF/, '')); } catch { /* thu thu muc tiep */ }
  }
  return {};
};
const SERVER = String(readConfig().server || 'https://thgymhub.online').replace(/\/$/, '');
const ORIGIN = new URL(SERVER).origin;

const POPUP_W = 720;
let win = null;
let tray = null;
let loginMode = false;

const place = (h, w) => {
  const wa = screen.getPrimaryDisplay().workArea;
  const height = Math.min(Math.max(h || 520, 200), wa.height - 16);
  const width = Math.min(Math.max(w || POPUP_W, 400), wa.width - 16);
  win.setContentSize(width, height);
  win.setPosition(Math.round(wa.x + (wa.width - width) / 2), Math.round(wa.y + Math.max(8, (wa.height - height) / 3)));
};

const show = (h, w) => {
  if (!win) return;
  place(h, w);
  win.setAlwaysOnTop(true, 'screen-saver');
  if (!win.isVisible()) win.showInactive();
};

const hide = () => { if (win && win.isVisible()) win.hide(); };

function createWindow() {
  win = new BrowserWindow({
    width: POPUP_W, height: 520, show: false, frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false, resizable: false, skipTaskbar: true, alwaysOnTop: true, title: 'TH Gym Popup',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' },
  });
  win.setMenuBarVisibility(false);
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e, url) => { if (new URL(url).origin !== ORIGIN) e.preventDefault(); });

  const onNav = (_e, url) => {
    let p = '';
    try { p = new URL(url).pathname; } catch { return; }
    if (p === '/popup') { if (loginMode) { loginMode = false; hide(); } return; }
    loginMode = true;
    place(700);
    win.setSize(520, 720);
    win.center();
    win.setAlwaysOnTop(true, 'screen-saver');
    win.show();
  };
  win.webContents.on('did-navigate', onNav);
  win.webContents.on('did-navigate-in-page', onNav);
  win.webContents.on('did-fail-load', (_e, code, _d, _u, isMain) => { if (isMain && code !== -3) setTimeout(load, 10000); });
  win.webContents.on('render-process-gone', () => setTimeout(load, 3000));
  load();
}

function load() { if (win) win.loadURL(`${SERVER}/popup`).catch(() => {}); }

ipcMain.on('popup:visible', (_e, visible, height, width) => {
  if (loginMode) return;
  if (visible) show(height, width); else hide();
});

ipcMain.on('popup:open', (_e, p) => {
  if (typeof p !== 'string' || !/^\/[A-Za-z0-9/_?=&%.-]*$/.test(p)) return;
  shell.openExternal(SERVER + p);
  hide();
});

function testPopup() {
  if (!win) return;
  const item = { id: `test-${Date.now()}`, employee_no: '0', scanned_at: new Date().toISOString(), result: 'allowed', reason: null, member: { id: 'test', code: 'HV0000', name: 'Khách thử popup', phone: '0900000000', has_photo: false, photo_version: null, package_name: 'MEMBER 1 THÁNG', end_date: new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10), state: 'ok', sessions_left: null, debt: 0, branch: null } };
  win.webContents.executeJavaScript(`window.dispatchEvent(new CustomEvent('gh-scan-popup', { detail: ${JSON.stringify(item)} }))`).catch(() => {});
}

app.on('second-instance', () => { loginMode = true; load(); });

app.whenReady().then(() => {
  if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: true });
  createWindow();
  powerMonitor.on('resume', () => setTimeout(() => {
    if (win) win.webContents.executeJavaScript("window.dispatchEvent(new Event('gh-resume'))").catch(() => {});
  }, 3000));
  setInterval(() => session.defaultSession.cookies.flushStore().catch(() => {}), 60000);
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'icon.png')).resize({ width: 16, height: 16 }));
  tray.setToolTip('TH Gym Popup check-in');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Thử popup', click: testPopup },
    { label: 'Tải lại / đăng nhập lại', click: () => { loginMode = false; load(); } },
    { type: 'separator' },
    { label: 'Thoát', click: () => app.quit() },
  ]));
});

app.on('before-quit', () => { session.defaultSession.cookies.flushStore().catch(() => {}); });

app.on('window-all-closed', (e) => e.preventDefault());
