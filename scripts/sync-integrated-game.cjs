const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
execFileSync(process.execPath, [path.join(root, 'game/scripts/build-standalone.cjs')], { stdio: 'inherit' });
fs.mkdirSync(path.join(root, 'public'), { recursive: true });
fs.copyFileSync(path.join(root, 'game/standalone.html'), path.join(root, 'public/life-unwritten.html'));
console.log('此生何解游戏入口已同步');
