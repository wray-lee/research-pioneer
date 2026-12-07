#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

type HarnessName = 'claude' | 'codex' | 'agy' | 'gemini' | 'agents';
type TargetOption = HarnessName | 'all';

const args: string[] = process.argv.slice(2);

let customPath: string | null = null;
let harness: TargetOption = 'claude';

function printHelp(): void {
  console.log(`
Usage: research-pioneer [options]

Options:
  --harness, -H <target>   Target harness: claude (default), codex, agy, agents, all
  --path, -p <dir>         Install directly into a custom skill directory
  --help, -h               Show this help message
`);
}

const VALID_TARGETS = new Set<string>(['claude', 'codex', 'agy', 'gemini', 'agents', 'all']);

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--path' || arg === '-p') {
    customPath = args[++i] ?? null;
  } else if (arg === '--harness' || arg === '-H') {
    const val = (args[++i] ?? '').toLowerCase();
    harness = val as TargetOption;
  } else if (arg === '--help' || arg === '-h') {
    printHelp();
    process.exit(0);
  } else if (VALID_TARGETS.has(arg.toLowerCase())) {
    harness = arg.toLowerCase() as TargetOption;
  }
}

const home: string = os.homedir();
const srcDir: string = __dirname;
const skillFiles: readonly string[] = ['SKILL.md'];

const HARNESS_DIRS: Record<HarnessName, string> = {
  claude: path.join(home, '.claude', 'skills', 'research-pioneer'),
  codex: path.join(home, '.codex', 'skills', 'research-pioneer'),
  agy: path.join(home, '.gemini', 'config', 'skills', 'research-pioneer'),
  gemini: path.join(home, '.gemini', 'config', 'skills', 'research-pioneer'),
  agents: path.join(home, '.agents', 'skills', 'research-pioneer'),
};

function installTo(targetDir: string, label: string): void {
  fs.mkdirSync(targetDir, { recursive: true });
  for (const file of skillFiles) {
    const src = path.join(srcDir, file);
    const dest = path.join(targetDir, file);
    if (!fs.existsSync(src)) {
      console.error(`\x1b[31m✖ Error: source file not found at ${src}\x1b[0m`);
      process.exit(1);
    }
    fs.copyFileSync(src, dest);
  }
  console.log(`\x1b[32m✔ Installed ${label}\x1b[0m -> ${targetDir}`);
}

console.log(`\x1b[36m🔭 Installing Research Pioneer skill...\x1b[0m\n`);

if (customPath) {
  installTo(path.resolve(customPath), 'research-pioneer (custom path)');
} else if (harness === 'all') {
  installTo(HARNESS_DIRS.claude, 'Claude Code');
  installTo(HARNESS_DIRS.codex, 'OpenAI Codex');
  installTo(HARNESS_DIRS.agy, 'Antigravity / Gemini CLI');
  installTo(HARNESS_DIRS.agents, 'Shared (.agents)');
} else if (harness in HARNESS_DIRS) {
  installTo(HARNESS_DIRS[harness], harness);
} else {
  console.error(`\x1b[31m✖ Unknown harness: ${harness}\x1b[0m`);
  printHelp();
  process.exit(1);
}

console.log(`\n\x1b[32m✨ Clean installation complete! (Zero bloat, no .git or doc clutter)\x1b[0m`);
console.log(`\x1b[36m👉 Use '/research-pioneer' or describe an exploratory data question to start a pioneer pass.\x1b[0m\n`);
