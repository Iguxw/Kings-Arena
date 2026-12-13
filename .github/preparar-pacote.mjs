import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';

// Candidate snapshot of tracked files only; not a certification of redistribution rights.
execFileSync(process.execPath, ['.github/verificar-publicacao.mjs'], {stdio:'inherit'});
const commit = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if (execFileSync('git',['status','--porcelain','--untracked-files=no'],{encoding:'utf8'}).trim()) throw Error('Tracked working tree must be clean.');
const files = execFileSync('git',['ls-tree','-rz','--name-only',commit],{encoding:'utf8'}).split('\0').filter(Boolean).sort();
const root = resolve('dist','Kings-Arena-candidato-'+commit.slice(0,12));
mkdirSync(dirname(root),{recursive:true});
mkdirSync(root); 
const manifest=[];
for (const file of files) {
  const content=execFileSync('git',['show',commit+':'+file],{maxBuffer:20*1024*1024});
  const dest=join(root,file);
  mkdirSync(dirname(dest),{recursive:true});
  writeFileSync(dest,content,{flag:'wx'});
  manifest.push(createHash('sha256').update(content).digest('hex')+'  '+file);
}
writeFileSync(join(root,'SOURCE-COMMIT.txt'),commit+'\n',{flag:'wx'});
manifest.push(createHash('sha256').update(commit+'\n').digest('hex')+'  SOURCE-COMMIT.txt');
writeFileSync(join(root,'MANIFEST.sha256'),manifest.join('\n')+'\n',{flag:'wx'});
console.log('Candidate prepared at '+root+'; review third-party materials before redistribution.');
