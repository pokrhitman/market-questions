// PNG frames -> MP4 (H.264, yuv420p for LinkedIn/phone compatibility).
// Usage: npm run encode [-- ep01]
import { spawn } from 'node:child_process';
import { FPS } from '../template/style.js';

const ep = process.argv[2] ?? 'ep01';
const args = [
  '-y',
  '-framerate', String(FPS),
  '-i', `out/${ep}/frames/%06d.png`,
  '-c:v', 'libx264',
  '-preset', 'veryfast',
  '-crf', '18',              // lower = better quality, bigger file
  '-pix_fmt', 'yuv420p',     // needed for broad player support
  '-movflags', '+faststart', // starts playing before fully downloaded
  `out/${ep}/${ep}.mp4`,
];
const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
ff.on('error', (err) => {
  if (err.code === 'ENOENT') {
    console.error('ffmpeg not found on PATH. Check with `ffmpeg -version` in this terminal;'
      + ' if you just installed it, restart VS Code so the terminal picks up the new PATH.');
  } else {
    console.error(err);
  }
  process.exit(1);
});
ff.on('close', (code) => {
  if (code === 0) console.log(`-> out/${ep}/${ep}.mp4`);
  else process.exit(code);
});
