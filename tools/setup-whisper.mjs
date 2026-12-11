// One-time setup: builds whisper.cpp 1.5.5 into ./whisper.cpp and downloads the small.en model (about 470 MB).
// Everything runs locally; no audio ever leaves the machine. Run from the kit folder: node tools/setup-whisper.mjs
import path from 'node:path';
import {installWhisperCpp, downloadWhisperModel} from '@remotion/install-whisper-cpp';
const to = path.join(process.cwd(), 'whisper.cpp');
await installWhisperCpp({to, version: '1.5.5'});
await downloadWhisperModel({model: 'small.en', folder: to});
console.log('whisper ready in', to);
