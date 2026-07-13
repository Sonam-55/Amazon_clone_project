const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');

const pagesDirs = [
  path.join(__dirname, '..', 'public', 'pages'),
  path.join(__dirname, '..', 'dist', 'pages')
];
const outDir = path.join(__dirname, '..', 'public', 'images');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

function fetchUrlToFile(url, dest) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    client.get(url, (res) => {
      if (res.statusCode >= 400) return reject(new Error('HTTP ' + res.statusCode));
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
      file.on('error', (err) => reject(err));
    }).on('error', reject);
  });
}

(async function main(){
  try {
    const htmlFiles = [];
    for (const dir of pagesDirs) {
      if (!fs.existsSync(dir)) continue;
      const names = fs.readdirSync(dir).filter(n => n.endsWith('.html'));
      for (const n of names) htmlFiles.push(path.join(dir, n));
    }

    const urlToFile = new Map();
    const urlRegex = /<img[^>]*src=["']?(https?:[^"'\s>]+)["']?/ig;

    for (const file of htmlFiles) {
      const txt = fs.readFileSync(file, 'utf8');
      let m;
      while ((m = urlRegex.exec(txt)) !== null) {
        const url = m[1].trim();
        if (!urlToFile.has(url)) {
          const parsed = new URL(url);
          let name = path.basename(parsed.pathname);
          if (!name || name.length < 3) name = 'img_' + Math.random().toString(36).slice(2,9) + '.jpg';
          // ensure extension
          if (!path.extname(name)) name += '.jpg';
          // avoid collisions
          let destName = name;
          let i = 1;
          while (fs.existsSync(path.join(outDir, destName))) {
            destName = path.basename(name, path.extname(name)) + '_' + i + path.extname(name);
            i++;
          }
          urlToFile.set(url, destName);
        }
      }
    }

    console.log('Found', urlToFile.size, 'unique remote image(s).');

    for (const [url, fileName] of urlToFile.entries()) {
      const destPath = path.join(outDir, fileName);
      if (fs.existsSync(destPath)) {
        console.log('Skipping existing', fileName);
        continue;
      }
      console.log('Downloading', url, '->', fileName);
      try {
        await fetchUrlToFile(url, destPath);
      } catch (e) {
        console.warn('Failed to download', url, e.message);
        // write a tiny placeholder file so subsequent replacements still work
        fs.writeFileSync(destPath, Buffer.from('', 'utf8'));
      }
    }

    // Now replace URLs in HTML files to point to /images/<file>
    for (const file of htmlFiles) {
      let txt = fs.readFileSync(file, 'utf8');
      for (const [url, fileName] of urlToFile.entries()) {
        // replace all occurrences
        const safe = url.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
        const re = new RegExp(`(<img[^>]*src=["']?)${safe}(["']?)`, 'ig');
        txt = txt.replace(re, `$1/images/${fileName}$2`);
        // also handle unquoted src (rare)
        const re2 = new RegExp(`(<img[^>]*src=)${safe}([\s>])`, 'ig');
        txt = txt.replace(re2, `$1"/images/${fileName}"$2`);
      }
      fs.writeFileSync(file, txt, 'utf8');
      console.log('Updated', path.relative(process.cwd(), file));
    }

    console.log('Done. Saved images to:', path.relative(process.cwd(), outDir));
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(2);
  }
})();
