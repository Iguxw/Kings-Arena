import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const files = execFileSync('git', ['ls-files','-z'], {encoding:'utf8'}).split('\0').filter(Boolean);
const allowed = /^(?:\.gitignore|NOTICE|LICENSE|CITATION\.cff|[\w-]+\.md|docs\/[\w.-]+\.md|\.github\/(?:verificar-publicacao\.mjs|workflows\/testes\.yml)|kings-(?:arena|overlay)\/.+|exemplos\/(?:arena-core\/(?:README\.md|package\.json|demo\.mjs|lib\/[\w-]+\.ts|tests\/[\w-]+\.test\.mjs)|chaveamento\/(?:README\.md|[\w.-]+\.mjs)))$/;
const privatePath = /(?:^|\/)(?:node_modules|\.wrangler|\.next|\.vinext|dist|coverage|\.dev\.vars[^/]*|\.env(?:\.[^/]*)?|private|privado|backups?)(?:\/|$)|\.(?:sqlite(?:-shm|-wal)?|db|dump|p12|pfx|jks|kdbx|pem|key|ovpn|zip|7z|rar|tar|log)$/i;
assert.equal(files.filter(file => !allowed.test(file) || privatePath.test(file)).length, 0,
  'Há arquivos fora do escopo público. Revise git ls-files localmente antes de prosseguir.');
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n','\n');
const notice = read('NOTICE').split('\n');
for (const line of [
  'Copyright (c) 2026 Igor Santos Barros and Pedro Gustavo de Sousa Beckman.',
  'Kings Lêndeas — https://github.com/Iguxw/kings-lendeas-draft',
  'PolyForm Noncommercial License 1.0.0 — https://polyformproject.org/licenses/noncommercial/1.0.0',
]) assert.ok(notice.includes('Required Notice: '+line), 'Confira os créditos em NOTICE.');
assert.ok(read('LICENSE').startsWith('# PolyForm Noncommercial License 1.0.0\n'));
for (const id of ['0009-0000-9360-2323','0009-0008-8407-5531'])
  assert.ok(read('CITATION.cff').includes('https://orcid.org/'+id));
console.log('Escopo dos caminhos e avisos conferidos.');
