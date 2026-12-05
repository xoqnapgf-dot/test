import { readFileSync } from 'fs';
const s = readFileSync('src/store.tsx','utf8');
const i = s.indexOf('const skipToClose');
console.log(s.slice(i-100,i+300));
