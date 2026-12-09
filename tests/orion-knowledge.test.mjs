import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { extract, generate } from '../scripts/generate-orion-knowledge.mjs';
const main=body=>'<html><body><main id="main-content">'+body+'</main></body></html>';
const sample='Public engineering evidence with enough detail to pass the minimum size check. '.repeat(2);
test('project scope extracts evidence but ignores scripts, hidden content and controls',()=>{
 const result=extract(main('<article class="case-study"><h1>NAS &amp; Jellyfin</h1><p>'+sample+'</p><script>secretScript()</script><div hidden>hidden secret</div><button>button secret</button><div data-orion-exclude>excluded secret</div></article><aside>outside secret</aside>'),'project');
 assert.match(result,/NAS & Jellyfin/);
 assert.doesNotMatch(result,/secret/);
});
test('about includes approved biographical excerpts and excludes the surrounding personal story',()=>{
 const result=extract(main(['ref-page-intro','ref-about-timeline','about-education','about-certifications'].map(c=>'<section class="'+c+'">'+sample+' Salesforce</section>').join('')+'<section class="journey-gallery">private story <span data-orion-biography>My father died three days before my 15th birthday. My father was 32 years old.</span></section>'),'about');
 assert.match(result,/Salesforce/);assert.ok(result.includes("My father died three days before my 15th birthday. My father was 32 years old."));assert.doesNotMatch(result,/private story/);
});
test('missing required public evidence fails rather than silently omitting it',()=>assert.throws(()=>extract(main('<p>'+sample+'</p>'),'project'),/case study/));
test('build discovers new project, ignores admin route, and produces stable digest',async()=>{
 const root=await mkdtemp(join(tmpdir(),'orion-knowledge-'));
 try{
 const put=async(p,s)=>{await mkdir(join(root,p,'..'),{recursive:true});await writeFile(join(root,p),s);};
 await put('src/pages/projects/new-project.md','# New project');
 await put('dist/projects/new-project/index.html',main('<article class="case-study">'+sample+'New project evidence</article>'));
 await put('dist/index.html',main('<section aria-labelledby="whats-new-heading">'+sample+'</section>'));
 await put('dist/about/index.html',main(['ref-page-intro','ref-about-timeline','about-education','about-certifications'].map(c=>'<section class="'+c+'">'+sample+'</section>').join('')));
 for(const r of ['learning-hub','gear','projects'])await put('dist/'+r+'/index.html',main(sample));
 await put('dist/orion/admin/index.html',main('ADMIN SECRET'));
 const output=join(root,'knowledge.mjs');
 const a=await generate({root,output}),b=await generate({root,output});
 assert.equal(a.knowledgeDigest,b.knowledgeDigest);
 assert.ok(a.knowledge.some(x=>x.url==='/projects/new-project'&&x.content.includes('New project evidence')));
 assert.doesNotMatch(await readFile(output,'utf8'),/ADMIN SECRET/);
 await put('src/pages/projects/missing.md','# Missing');
 await assert.rejects(generate({root,output}),/Missing built public route/);
 }finally{await rm(root,{recursive:true,force:true});}
});
