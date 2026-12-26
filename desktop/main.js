// Desktop wrapper: loads the unmodified ../web game in its own window.
const { app, BrowserWindow, Menu, protocol, session } = require('electron');
const fs = require('fs');
const path = require('path');

// Packaged builds carry web/ in resources (electron-builder extraResources);
// from source it is the sibling folder. Both are relative, so copies work anywhere.
const WEB = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(__dirname, '..', 'web');

// A real (non-file://) origin is needed for cross-origin isolation, and a fixed
// scheme keeps the origin - and so the player's saves in IndexedDB/localStorage -
// the same on every launch (a random localhost port would orphan them).
protocol.registerSchemesAsPrivileged([{
  scheme: 'app',
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true },
}]);

// Hardware acceleration is Electron's default; never call disableHardwareAcceleration.
// Ignoring the GPU blocklist stops Chromium silently falling back to software GL
// on drivers it distrusts (a 20 fps ceiling is that fallback's signature).
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.setName('Survival Game');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.gz': 'application/gzip',
};

// Same headers as server.py/server.js: they are what make SharedArrayBuffer
// (the physics workers) available.
const ISOLATION = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

function serve(request) {
  let p = decodeURIComponent(new URL(request.url).pathname);
  if (p === '/' || p === '') p = '/index.html';
  const file = path.normalize(path.join(WEB, p));
  if (file !== WEB && !file.startsWith(WEB + path.sep)) return new Response('forbidden', { status: 403 });
  return fs.promises.readFile(file).then(
    (buf) => new Response(buf, {
      headers: { ...ISOLATION, 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' },
    }),
    () => new Response('not found', { status: 404, headers: ISOLATION }),
  );
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 640, minHeight: 400,
    title: 'Survival Game', backgroundColor: '#000000', autoHideMenuBar: true,
    webPreferences: { backgroundThrottling: false, contextIsolation: true, sandbox: true },
  });
  const toggleFull = () => win.setFullScreen(!win.isFullScreen());
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'View', submenu: [
      { label: 'Toggle Fullscreen', accelerator: 'F11', click: toggleFull },
      { label: 'Reload', accelerator: 'CmdOrCtrl+R', click: () => win.webContents.reload() },
      { label: 'Quit', accelerator: 'CmdOrCtrl+Q', role: 'quit' },
    ] },
  ]));
  // The game owns Esc (it releases the mouse), so Esc is NOT hijacked; F11 always leaves fullscreen.
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://game/')) e.preventDefault(); });
  win.setTitle('Survival Game');
  win.on('page-title-updated', (e) => e.preventDefault());
  win.loadURL('app://game/index.html');
  return win;
}

app.whenReady().then(() => {
  protocol.handle('app', serve);
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(perm === 'fullscreen' || perm === 'pointerLock'));
  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on('window-all-closed', () => app.quit());
