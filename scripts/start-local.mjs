import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
const cli = 'node_modules/@angular/cli/bin/ng.js';
if (!existsSync(cli)) {
  console.error('Bitte zuerst pnpm install --frozen-lockfile ausführen.');
  process.exit(1);
}
const children = [];
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill('SIGTERM');
  process.exitCode = code;
}
for (const [area, port] of [
  ['hardware', '4200'],
  ['software', '4201'],
]) {
  const child = spawn(process.execPath, [cli, 'serve', area, '--port', port], { stdio: 'inherit' });
  children.push(child);
  child.on('error', (error) => {
    console.error(error.message);
    stop(1);
  });
  child.on('exit', (code) => {
    if (!stopping) stop(code ?? 1);
  });
}
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
console.log('Hardware: http://localhost:4200\nSoftware: http://localhost:4201\nBeenden: Strg+C');
