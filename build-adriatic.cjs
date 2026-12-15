const { cpSync, copyFileSync } = require('node:fs')

// The seven-project portfolio is prebuilt. Only these public files are served.
// Keep the original résumé URL and icons used by visitors and bookmarks.
cpSync('adriatic', 'dist', { recursive: true })
copyFileSync('public/Resume.pdf', 'dist/Resume.pdf')
for (const name of ['favicon.ico','apple-icon.png','icon.png']) {
  copyFileSync('app/'+name, 'dist/'+name)
}
