const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const targets = [path.join(root, 'public', 'pages'), path.join(root, 'dist', 'pages')];
let changed = 0;
for (const dir of targets) {
  if (!fs.existsSync(dir)) continue;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
  for (const f of files) {
    const p = path.join(dir, f);
    let txt = fs.readFileSync(p, 'utf8');
    const newTxt = txt.replace(/src=\"\/images\//g, 'src="../images/').replace(/src=\'\/images\//g, "src='../images/");
    if (newTxt !== txt) {
      fs.writeFileSync(p, newTxt, 'utf8');
      console.log('Updated', p);
      changed++;
    }
  }
}
console.log('Done. Files changed:', changed);
