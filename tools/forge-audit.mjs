#!/usr/bin/env node
/* Run every Pixel Forge audit against the artifacts exported by tools/skill-lab-check.mjs.
 * Writes labs/pixel-skill-lab/audit.log and exits 1 if any audit fails.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const EX = join(ROOT, 'labs', 'pixel-skill-lab', 'exports');
const LOG = join(ROOT, 'labs', 'pixel-skill-lab', 'audit.log');
const env = { ...process.env, PYTHONDONTWRITEBYTECODE: '1' };

const tiles = existsSync(join(EX, 'tiles')) ? readdirSync(join(EX, 'tiles')).filter((f) => f.endsWith('.png')).sort().map((f) => join(EX, 'tiles', f)) : [];
const wavs = existsSync(join(EX, 'wav')) ? readdirSync(join(EX, 'wav')).filter((f) => f.endsWith('.wav')).sort().map((f) => join(EX, 'wav', f)) : [];

const steps = [
  ['skill validator', ['skills/scripts/validate_skills.py']],
  ['trigger evals (schema + heuristic sanity)', ['skills/evals/run_trigger_evals.py', '--check', '--heuristic']],
  ['character sheet audit', ['skills/pixel-art-forge/scripts/pixel_art_audit.py', join(EX, 'characters-sheet.png'), '--max-colors', '48', '--expect-size', '1040x560', '--max-isolated-pct', '15']],
  ['walk sheet audit (4 directions x 4 frames)', ['skills/pixel-character-forge/scripts/pixel_sheet_audit.py', join(EX, 'walk-awan.png'), '--cell', '24x32', '--cols', '4', '--rows', '4', '--directions', '4', '--max-anchor-drift', '0', '--expect-foot-row', '31', '--require-motion']],
  ['9-slice stretch audit + preview', ['skills/pixel-art-forge/scripts/ui_slice_audit.py', join(EX, 'panel.png'), '--inset', '8', '--preview', join(EX, 'panel-stretched.png')]],
  ['VFX sheet + metadata audit', ['skills/pixel-vfx-forge/scripts/pixel_vfx_audit.py', join(EX, 'fx-sheet.png'), '--cell', '96x64', '--cols', '8', '--meta', join(EX, 'fx.json'), '--require-empty-last', '--max-colors', '48']],
  ['level reachability + landmark audit', ['skills/pixel-level-forge/scripts/level_audit.py', join(EX, 'level.map'), '--walk', 'GSDFP', '--start', '8,10', '--goal', '14,2', '--goal', '15,10', '--landmark', '4,0', '--landmark', '16,9', '--landmark', '12,2', '--landmark', '14,0', '--require-connected', '--max-path-steps', '30', '--min-landmarks-visible', '1']],
  ['tile seam + palette audit', ['skills/pixel-art-forge/scripts/pixel_art_audit.py', ...tiles, '--expect-size', '16x16', '--max-colors', '12', '--seam', '--max-seam', '1.6']],
  ['WAV audit (10 exported cues)', ['skills/pixel-sfx-forge/scripts/sfx_audit.py', ...wavs, '--max-peak-dbfs', '-1', '--min-speaker-share', '35', '--max-attack-ms', '60', '--min-centroid', '200', '--max-centroid', '6500']],
];

let failed = 0;
const log = [];
for (const [name, args] of steps) {
  const res = spawnSync('python3', args, { cwd: ROOT, env, encoding: 'utf8' });
  const output = ((res.stdout || '') + (res.stderr || '')).replaceAll(ROOT + '/', '');
  log.push('== ' + name + '\n' + output.trimEnd() + '\n');
  const ok = res.status === 0;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name);
  if (!ok) {
    failed++;
    console.log(output.split('\n').filter((l) => /FAIL|Error|missing|not found/.test(l)).slice(0, 12).join('\n'));
  }
}
log.push(failed === 0 ? 'Forge audit OK (' + steps.length + '/' + steps.length + ').' : 'Forge audit FAILED (' + failed + ').');
writeFileSync(LOG, log.join('\n'));
console.log('\n' + steps.length + ' audit groups, ' + failed + ' failed. Log: labs/pixel-skill-lab/audit.log');
process.exit(failed ? 1 : 0);
