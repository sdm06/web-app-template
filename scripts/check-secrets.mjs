import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/**
 * Lightweight secret scanner.
 *
 * Scans the working tree (tracked and untracked files, excluding ignored paths)
 * for common credential formats. Placeholder values in `.env.example` are
 * allowed. Exits non-zero when a potential secret is found.
 */

const PLACEHOLDER_FILES = new Set(['.env.example']);

const PATTERNS = [
  { name: 'Stripe secret key', regex: /\bsk_(?:live|test)_[A-Za-z0-9]{16,}/g },
  { name: 'Stripe webhook secret', regex: /\bwhsec_[A-Za-z0-9]{16,}/g },
  { name: 'Stripe publishable key', regex: /\bpk_(?:live|test)_[A-Za-z0-9]{16,}/g },
  {
    name: 'Supabase service role JWT',
    regex: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g,
  },
  { name: 'GitHub token', regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g },
  { name: 'GitHub fine-grained token', regex: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g },
  { name: 'Slack token', regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g },
  { name: 'AWS access key', regex: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: 'Private key', regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g },
  { name: 'Resend API key', regex: /\bre_[A-Za-z0-9]{16,}\b/g },
  {
    name: 'Generic bearer token assigned to a secret',
    regex: /\b(?:SECRET|TOKEN|PASSWORD|API_KEY)\s*=\s*["']?[A-Za-z0-9_\-./]{24,}["']?/gi,
  },
];

const ALLOWED_LINE = /(?:your_|example|placeholder|change_me|replace_me|dummy|test_|\.\.\.)/i;

function listFiles() {
  const output = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
    encoding: 'utf8',
  });

  return output
    .split('\n')
    .map((file) => file.trim())
    .filter(Boolean);
}

function isBinary(buffer) {
  return buffer.includes(0);
}

let failed = false;

for (const file of listFiles()) {
  if (PLACEHOLDER_FILES.has(file)) continue;

  let content;
  try {
    content = readFileSync(file);
  } catch {
    continue;
  }

  if (isBinary(content)) continue;

  const lines = content.toString('utf8').split('\n');

  for (const [index, line] of lines.entries()) {
    if (ALLOWED_LINE.test(line)) continue;

    for (const pattern of PATTERNS) {
      pattern.regex.lastIndex = 0;
      if (!pattern.regex.test(line)) continue;

      console.error(`Potential ${pattern.name} in ${file}:${index + 1}`);
      console.error(`  ${line.trim().slice(0, 120)}`);
      failed = true;
    }
  }
}

if (failed) {
  console.error('\nSecret scan failed. Remove the credential and rotate it before committing.');
  process.exit(1);
}

console.log('Secret scan passed. No credentials found.');
