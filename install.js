#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const os = __importStar(require("os"));
const args = process.argv.slice(2);
let customPath = null;
let harness = 'claude';
function printHelp() {
    console.log(`
Usage: research-pioneer [options]

Options:
  --harness, -H <target>   Target harness: claude (default), codex, agy, agents, all
  --path, -p <dir>         Install directly into a custom skill directory
  --help, -h               Show this help message
`);
}
const VALID_TARGETS = new Set(['claude', 'codex', 'agy', 'gemini', 'agents', 'all']);
for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--path' || arg === '-p') {
        customPath = args[++i] ?? null;
    }
    else if (arg === '--harness' || arg === '-H') {
        const val = (args[++i] ?? '').toLowerCase();
        harness = val;
    }
    else if (arg === '--help' || arg === '-h') {
        printHelp();
        process.exit(0);
    }
    else if (VALID_TARGETS.has(arg.toLowerCase())) {
        harness = arg.toLowerCase();
    }
}
const home = os.homedir();
const srcDir = __dirname;
const skillFiles = ['SKILL.md'];
const HARNESS_DIRS = {
    claude: path.join(home, '.claude', 'skills', 'research-pioneer'),
    codex: path.join(home, '.codex', 'skills', 'research-pioneer'),
    agy: path.join(home, '.gemini', 'config', 'skills', 'research-pioneer'),
    gemini: path.join(home, '.gemini', 'config', 'skills', 'research-pioneer'),
    agents: path.join(home, '.agents', 'skills', 'research-pioneer'),
};
function installTo(targetDir, label) {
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
}
else if (harness === 'all') {
    installTo(HARNESS_DIRS.claude, 'Claude Code');
    installTo(HARNESS_DIRS.codex, 'OpenAI Codex');
    installTo(HARNESS_DIRS.agy, 'Antigravity / Gemini CLI');
    installTo(HARNESS_DIRS.agents, 'Shared (.agents)');
}
else if (harness in HARNESS_DIRS) {
    installTo(HARNESS_DIRS[harness], harness);
}
else {
    console.error(`\x1b[31m✖ Unknown harness: ${harness}\x1b[0m`);
    printHelp();
    process.exit(1);
}
console.log(`\n\x1b[32m✨ Clean installation complete! (Zero bloat, no .git or doc clutter)\x1b[0m`);
console.log(`\x1b[36m👉 Use '/research-pioneer' or describe an exploratory data question to start a pioneer pass.\x1b[0m\n`);
