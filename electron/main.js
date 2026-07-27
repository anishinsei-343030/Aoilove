const { app, BrowserWindow } = require('electron')
const path = require('path')
const http = require('http')
const fs = require('fs')

const isDev = process.argv.includes('--dev')

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
}

function createWindow(url) {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    icon: path.join(__dirname, '..', 'src', 'app', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })
  win.loadURL(url)
  if (isDev) win.webContents.openDevTools()
}

function startStaticServer() {
  const outDir = path.join(__dirname, '..', 'out')
  const server = http.createServer((req, res) => {
    let filePath = path.join(outDir, req.url === '/' ? 'index.html' : req.url)
    if (!path.extname(filePath)) {
      const htmlPath = filePath + '.html'
      const indexHtmlPath = path.join(filePath, 'index.html')
      if (fs.existsSync(htmlPath)) filePath = htmlPath
      else if (fs.existsSync(indexHtmlPath)) filePath = indexHtmlPath
    }
    const ext = path.extname(filePath)
    const contentType = MIME_TYPES[ext] || 'application/octet-stream'
    fs.readFile(filePath, (err, data) => {
      if (err) {
        fs.readFile(path.join(outDir, '404.html'), (_, fallback) => {
          res.writeHead(404, { 'Content-Type': 'text/html' })
          res.end(fallback || 'Not Found')
        })
        return
      }
      res.writeHead(200, { 'Content-Type': contentType })
      res.end(data)
    })
  })
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve(`http://127.0.0.1:${server.address().port}`)
    })
  })
}

app.whenReady().then(async () => {
  if (isDev) {
    createWindow('http://localhost:3000')
  } else {
    const url = await startStaticServer()
    createWindow(url)
  }
})

app.on('window-all-closed', () => app.quit())
