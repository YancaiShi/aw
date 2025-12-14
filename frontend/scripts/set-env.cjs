const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');

const mode = process.argv[2];

const fromMap = {
  dev: '.env.development',
  prod: '.env.production',
};

const target = path.join(projectRoot, '.env.local');

if (!mode || !(mode in fromMap)) {
  console.error('Usage: node scripts/set-env.cjs <dev|prod>');
  process.exit(1);
}

const source = path.join(projectRoot, fromMap[mode]);

if (!fs.existsSync(source)) {
  console.error(`Source env file not found: ${source}`);
  process.exit(1);
}

fs.copyFileSync(source, target);

console.log(`Wrote ${path.basename(target)} from ${path.basename(source)} (${mode})`);
