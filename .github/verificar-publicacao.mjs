import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const files = execFileSync('git', ['ls-files','-z'], {encoding:'utf8'}).split('\0').filter(Boolean);
const allowed = /^(?:\.gitignore|Instalar-e-iniciar\.ps1|Iniciar-tunel-publico\.ps1|NOTICE|LICENSE|CITATION\.cff|[\w-]+\.md|docs\/(?:[\w.-]+\.md|imagens\/(?:banner\.svg|(?:01-painel|02-draft|03-transmissao)\.gif))|\.github\/(?:verificar-publicacao\.mjs|workflows\/testes\.yml|preparar-pacote\.mjs|verificar-segredos\.mjs|dependabot\.yml|pull_request_template\.md|ISSUE_TEMPLATE\/(?:bug|feature|config)\.yml)|exemplos\/(?:arena-core\/(?:README\.md|package\.json|demo\.mjs|lib\/[\w-]+\.ts|tests\/[\w-]+\.test\.mjs)|chaveamento\/(?:README\.md|[\w.-]+\.mjs)))$/;
// Public application source is permitted, but local secrets and generated output are not.
const appSource = /^(?:kings-arena|kings-overlay)\//;
const privateOrGenerated = /(?:^|\/)(?:\.env(?:\.[^/]+)?|\.dev\.vars[^/]*|\.npmrc|\.openai|\.next|\.vinext|dist|out|node_modules|coverage|\.wrangler|\.sites-runtime|\.observer-state|\.agents|\.codex|outputs|backups|private|privado)(?:\/|$)|\.(?:pem|key|p12|pfx|p8|ovpn|sqlite[\w-]*|db|dump|log|tsbuildinfo|zip|7z|rar)$/i;
const approvedAppFile = file => appSource.test(file) && !privateOrGenerated.test(file);
assert.equal(files.filter(file => !allowed.test(file) && !approvedAppFile(file)).length, 0,
  'Há arquivos fora do escopo público. Revise git ls-files localmente antes de prosseguir.');
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n','\n');
const notice = read('NOTICE').split('\n');
for (const line of [
  'Copyright (c) 2026 Igor Santos Barros and Pedro Gustavo de Sousa Beckman.',
  'Kings Lêndeas — https://github.com/Iguxw/kings-lendeas-draft',
  'Kings Arena — https://github.com/Iguxw/Kings-Arena',
  'PolyForm Noncommercial License 1.0.0 — https://polyformproject.org/licenses/noncommercial/1.0.0',
]) assert.ok(notice.includes('Required Notice: '+line), 'Confira os créditos em NOTICE.');
assert.ok(read('LICENSE').startsWith('# PolyForm Noncommercial License 1.0.0\n'));
for (const id of ['0009-0000-9360-2323','0009-0008-8407-5531'])
  assert.ok(read('CITATION.cff').includes('https://orcid.org/'+id));
console.log('Escopo dos caminhos e avisos conferidos.');
