import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];

const rel = (target) => path.relative(root, target).split(path.sep).join('/');
const abs = (file) => path.join(root, file);
const exists = (file) => fs.existsSync(abs(file));
const read = (file) => fs.readFileSync(abs(file), 'utf8');
const fail = (message) => errors.push(message);

function requireFile(file) {
  if (!exists(file)) {
    fail(`Missing required file: ${file}`);
    return false;
  }
  if (fs.statSync(abs(file)).size === 0) {
    fail(`Required file is empty: ${file}`);
    return false;
  }
  return true;
}

function requireDirectory(dir) {
  if (!exists(dir) || !fs.statSync(abs(dir)).isDirectory()) {
    fail(`Missing required directory: ${dir}`);
    return false;
  }
  return true;
}

function requireContent(file, tokens) {
  if (!requireFile(file)) return '';
  const content = read(file);
  for (const token of tokens) {
    if (!content.includes(token)) {
      fail(`${file} does not contain required text: ${token}`);
    }
  }
  return content;
}

function pngSize(file) {
  const bytes = fs.readFileSync(abs(file));
  const signature = '89504e470d0a1a0a';
  if (bytes.length < 24 || bytes.subarray(0, 8).toString('hex') !== signature) {
    return null;
  }
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
    size: bytes.length,
  };
}

function checkRequiredFiles() {
  const files = [
    '.env.example',
    '.github/workflows/checks.yml',
    '.gitattributes',
    '.gitignore',
    'LICENSE',
    'README.md',
    'assets/project-header.svg',
    'database/db.ts',
    'database/schema.sql',
    'index.html',
    'package.json',
    'pnpm-lock.yaml',
    'pnpm-workspace.yaml',
    'server.ts',
    'src/App.tsx',
    'src/main.tsx',
    'start.bat',
    'tsconfig.json',
    'vite.config.ts',
    'Preview/README.md',
  ];

  for (const file of files) requireFile(file);
  for (const dir of ['src/components', 'src/api', 'Preview/desktop', 'Preview/mobile']) {
    requireDirectory(dir);
  }
}

function checkPackage() {
  if (!requireFile('package.json')) return;
  const pkg = JSON.parse(read('package.json'));

  if (pkg.packageManager !== 'pnpm@11.25.0') {
    fail('package.json must pin packageManager to pnpm@11.25.0');
  }

  for (const script of ['dev', 'build', 'start', 'lint', 'verify:repo']) {
    if (!pkg.scripts?.[script]) fail(`package.json is missing script: ${script}`);
  }
  if (pkg.scripts?.['verify:repo'] !== 'node scripts/verify-repo.mjs') {
    fail('verify:repo must run node scripts/verify-repo.mjs');
  }
  if (pkg.scripts?.start !== 'node dist/server.cjs --production') {
    fail('start must run the bundled server with the explicit --production flag');
  }
}

function checkDocumentation() {
  const readme = requireContent('README.md', [
    '## Quick start',
    '## Demo walkthrough',
    '## Interface preview',
    '## Project structure',
    '## Verification',
    '## Known limitations',
    'Preview/README.md',
    'start.bat',
  ]);

  requireContent('Preview/README.md', [
    '# Interface preview gallery',
    '## Desktop captures',
    '## Mobile captures',
    'fictional demo account',
  ]);

  requireContent('start.bat', [
    'JWT_SECRET',
    'pnpm@11.25.0',
    'http://127.0.0.1:3000',
  ]);

  requireContent('.github/workflows/checks.yml', [
    'pnpm install --frozen-lockfile',
    'pnpm verify:repo',
    'pnpm lint',
    'pnpm build',
  ]);

  if (!readme.includes('demonstration data') && !readme.includes('Demonstration data')) {
    fail('README.md must clearly identify the data as demonstration data');
  }
}

function checkIgnoreRules() {
  const gitignore = requireContent('.gitignore', [
    'node_modules/',
    'dist/',
    '.env',
    'database/*.db',
    'Preview/legacy/',
  ]);

  if (!gitignore.includes('!.env.example')) {
    fail('.gitignore must keep .env.example commitable');
  }
}

function markdownLinks(file) {
  const content = read(file);
  const links = [];
  const patterns = [
    /\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g,
    /(?:src|href)=["']([^"']+)["']/g,
  ];

  for (const pattern of patterns) {
    for (const match of content.matchAll(pattern)) links.push(match[1]);
  }
  return links;
}

function checkMarkdownLinks(file) {
  if (!requireFile(file)) return;
  const base = path.dirname(abs(file));

  for (const rawLink of markdownLinks(file)) {
    const link = rawLink.trim();
    if (
      !link ||
      link.startsWith('#') ||
      link.startsWith('//') ||
      /^[a-z][a-z0-9+.-]*:/i.test(link)
    ) {
      continue;
    }

    let cleanLink = link.split('#')[0].split('?')[0];
    try {
      cleanLink = decodeURIComponent(cleanLink);
    } catch {
      fail(`${file} has a malformed encoded link: ${link}`);
      continue;
    }
    if (!cleanLink) continue;
    const target = path.resolve(base, cleanLink);
    const relativeTarget = path.relative(root, target);
    if (relativeTarget.startsWith('..') || path.isAbsolute(relativeTarget)) {
      fail(`${file} links outside the repository: ${link}`);
    } else if (!fs.existsSync(target)) {
      fail(`${file} has a broken local link: ${link}`);
    }
  }
}

function checkScreenshots() {
  const desktopDir = abs('Preview/desktop');
  const mobileDir = abs('Preview/mobile');
  if (!fs.existsSync(desktopDir) || !fs.existsSync(mobileDir)) return;

  const desktop = fs.readdirSync(desktopDir).filter((name) => name.endsWith('.png')).sort();
  const mobile = fs.readdirSync(mobileDir).filter((name) => name.endsWith('.png')).sort();

  if (desktop.length !== 21) fail(`Expected 21 desktop screenshots, found ${desktop.length}`);
  if (mobile.length !== 21) fail(`Expected 21 mobile screenshots, found ${mobile.length}`);

  const missingOnMobile = desktop.filter((name) => !mobile.includes(name));
  const missingOnDesktop = mobile.filter((name) => !desktop.includes(name));
  if (missingOnMobile.length) fail(`Desktop captures missing on mobile: ${missingOnMobile.join(', ')}`);
  if (missingOnDesktop.length) fail(`Mobile captures missing on desktop: ${missingOnDesktop.join(', ')}`);

  const looseCaptures = fs.readdirSync(abs('Preview'), { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.png'))
    .map((entry) => entry.name);
  if (looseCaptures.length) {
    fail(`Move ungrouped screenshots out of Preview root: ${looseCaptures.join(', ')}`);
  }

  for (const name of desktop) {
    const size = pngSize(`Preview/desktop/${name}`);
    if (!size) {
      fail(`Invalid PNG: Preview/desktop/${name}`);
    } else {
      if (size.width !== 1440 || size.height !== 1000) {
        fail(`Unexpected desktop dimensions for ${name}: ${size.width}x${size.height}`);
      }
      if (size.size < 10_000) fail(`Suspiciously small screenshot: Preview/desktop/${name}`);
    }
  }

  for (const name of mobile) {
    const size = pngSize(`Preview/mobile/${name}`);
    if (!size) {
      fail(`Invalid PNG: Preview/mobile/${name}`);
    } else {
      if (size.width !== 780 || size.height !== 1688) {
        fail(`Unexpected mobile dimensions for ${name}: ${size.width}x${size.height}`);
      }
      if (size.size < 10_000) fail(`Suspiciously small screenshot: Preview/mobile/${name}`);
    }
  }
}

function gitOutput(args) {
  try {
    return execFileSync('git', args, {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

function checkTrackedArtifacts() {
  const tracked = gitOutput(['ls-files']);
  if (tracked === null) return;
  const files = tracked.split('\n').filter(Boolean);

  for (const forbidden of ['.env', 'dist/server.cjs']) {
    if (files.includes(forbidden)) fail(`Generated or secret file is tracked: ${forbidden}`);
  }

  const databaseArtifacts = files.filter((file) => /^database\/.*\.db(?:-|$)/.test(file));
  if (databaseArtifacts.length) {
    fail(`SQLite artifacts are tracked: ${databaseArtifacts.join(', ')}`);
  }

  const legacyCaptures = files.filter((file) => file.startsWith('Preview/legacy/'));
  if (legacyCaptures.length) {
    fail(`Local archival captures must not be tracked: ${legacyCaptures.join(', ')}`);
  }
}

checkRequiredFiles();
checkPackage();
checkDocumentation();
checkIgnoreRules();
checkMarkdownLinks('README.md');
checkMarkdownLinks('Preview/README.md');
checkScreenshots();
checkTrackedArtifacts();

if (errors.length) {
  console.error('Repository verification failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  const relativeRoot = rel(root) || '.';
  console.log(`Repository verification passed for ${relativeRoot}`);
  console.log('Checked required files, documentation links, screenshot completeness, ignore rules and tracked artifacts.');
}
