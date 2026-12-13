import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
// Targeted checks only; never print the matched value.
const rules=[
 ['private key',/-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/],
 ['GitHub token',/\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/],
 ['Riot API key',/\bRGAPI-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/i],
 ['AWS access key',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
 ['encryption key assignment',/\bINTEGRATION_ENCRYPTION_KEY\s*=\s*["']?[A-Za-z0-9+/]{43}=/]
];
let findings=0;
for(const file of files){
 if(file==='.github/verificar-segredos.mjs')continue;
 const b=readFileSync(file);if(b.includes(0))continue;
 const s=b.toString('utf8');
 for(const [name,pattern] of rules)if(pattern.test(s)){console.error(file+': '+name);findings++;}
}
if(findings)process.exitCode=1;
else console.log('No matches for the configured secret patterns. Not a full security audit.');
