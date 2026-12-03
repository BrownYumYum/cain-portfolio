// Fetch a pinned official PDF.js distribution at build time, not at visitor runtime.
// No lifecycle scripts, no dependency/lockfile changes, no external browser CDN.
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,copyFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
const version='6.5.438';
const temp=mkdtempSync(join(tmpdir(),'orion-pdfjs-'));
try {
 const result=JSON.parse(execFileSync('npm',['pack','pdfjs-dist@'+version,'--ignore-scripts','--json','--pack-destination',temp],{encoding:'utf8',timeout:120000}));
 const filename=result[0]?.filename;
 if(result[0]?.version!==version||filename!=='pdfjs-dist-'+version+'.tgz')throw Error('Unexpected PDF.js package');
 // Extract only two known assets and license. npm validates tarball against registry integrity.
 execFileSync('tar',['-xzf',join(temp,filename),'-C',temp,'package/build/pdf.mjs','package/build/pdf.worker.mjs','package/LICENSE'],{timeout:30000});
 const out=resolve('public/vendor/pdfjs/'+version);
 mkdirSync(out,{recursive:true});
 for(const name of ['pdf.mjs','pdf.worker.mjs'])copyFileSync(join(temp,'package/build',name),join(out,name));
 copyFileSync(join(temp,'package/LICENSE'),join(out,'LICENSE'));
 if(!existsSync(join(out,'pdf.worker.mjs')))throw Error('Missing PDF.js worker');
 console.log('ORION PDF.js '+version+' prepared');
}finally{rmSync(temp,{recursive:true,force:true});}
