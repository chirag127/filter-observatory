import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const bytes = readFileSync(new URL(import.meta.resolve('@chirag127/oriz-theme/static.css')));
const actualHash = createHash('sha256').update(bytes).digest('hex');
writeFileSync(fileURLToPath(new URL('./oriz-theme.css', import.meta.url)), bytes);
console.log(`oriz-theme.css ${bytes.length} bytes SHA256 ${actualHash}`);
