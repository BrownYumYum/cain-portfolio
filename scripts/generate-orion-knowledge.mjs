import { parse } from 'parse5';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const excluded = new Set(['script','style','svg','template','noscript','form','button','dialog','iframe','nav','input','textarea','select','video','audio','canvas']);
const block = new Set(['article','section','header','div','p','h1','h2','h3','h4','h5','h6','li','ol','ul','table','tr','pre','blockquote','figure','figcaption','dl','dt','dd','br','hr']);
const attr = (n, key) => n.attrs?.find(a => a.name === key)?.value;
const hasClass = (n, value) => (attr(n,'class') || '').split(/\s+/).includes(value);
const ignored = n => excluded.has(n.tagName) || attr(n,'hidden') !== undefined || attr(n,'aria-hidden') === 'true' || attr(n,'data-orion-exclude') !== undefined || hasClass(n,'sr-only') || hasClass(n,'jr-guide');
function all(n, predicate) {
  if (ignored(n)) return [];
  return [...(predicate(n) ? [n] : []), ...(n.childNodes || []).flatMap(c => all(c,predicate))];
}
function visibleText(n) {
  if (ignored(n)) return '';
  if (n.nodeName === '#text') return n.value || '';
  const content = (n.childNodes || []).map(visibleText).join(n.tagName === 'tr' ? ' | ' : '');
  if (['td','th','span','strong','small','a'].includes(n.tagName)) return ' '+content+' ';
  return block.has(n.tagName) ? '\n'+content+'\n' : content;
}
export function extract(html, kind) {
  const doc = parse(html);
  const main = all(doc,n=>n.tagName==='main' && attr(n,'id')==='main-content');
  if (main.length !== 1) throw new Error('Expected exactly one portfolio main');
  let nodes;
  if (kind === 'project') {
    const article = all(main[0],n=>n.tagName==='article' && hasClass(n,'case-study'));
    if (article.length !== 1) throw new Error('Missing or ambiguous project case study');
    nodes = [...all(main[0],n=>hasClass(n,'field-showcase')), ...all(main[0],n=>hasClass(n,'orion-evidence')), ...article];
  } else if (kind === 'about') {
    // Include professional sections and explicitly approved biographical excerpts.
    const sections = ['ref-page-intro','ref-about-timeline','about-education','about-certifications'];
    nodes = sections.map(cls=>{
      const match=all(main[0],n=>hasClass(n,cls));
      if(match.length!==1) throw new Error('Missing or ambiguous professional section: '+cls);
      return match[0];
    });
    nodes.push(...all(main[0], n => attr(n, 'data-orion-biography') !== undefined));
  } else if (kind === 'home') {
    nodes = all(main[0],n=>n.tagName==='section' && attr(n,'aria-labelledby')==='whats-new-heading');
    if(nodes.length!==1) throw new Error('Missing or ambiguous recent milestones');
  } else if (kind === 'public') {
    nodes = main;
  } else throw new Error('Unknown knowledge scope');
  const content = nodes.map(visibleText).join('\n').split('\n').map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n');
  if(content.length<80) throw new Error('Extracted insufficient public evidence');
  return content;
}
async function readRoute(dist, route) {
  const paths = route === '/' ? [join(dist,'index.html')] : [join(dist,route.slice(1),'index.html'),join(dist,route.slice(1)+'.html')];
  for(const p of paths) {
    try { return await readFile(p,'utf8'); }
    catch(e) { if(e.code!=='ENOENT') throw e; }
  }
  throw new Error('Missing built public route: '+route);
}
export async function generate({root=process.cwd(), output}={}) {
  const dist = join(root,'dist');
  // Discover all existing top-level project case studies, not a manual slug list.
  const files = await readdir(join(root,'src/pages/projects'),{withFileTypes:true});
  const slugs = files.filter(x=>x.isFile() && /\.(md|mdx|astro)$/.test(x.name) && !/^index\./.test(x.name)).map(x=>x.name.replace(/\.(md|mdx|astro)$/,'')).sort();
  if(!slugs.length || new Set(slugs).size!==slugs.length || slugs.some(s=>! /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s))) throw new Error('Invalid or missing project slugs');
  const routes = [['/about','about'],['/','home'],['/learning-hub','public'],['/gear','public'],['/projects','public'],...slugs.map(s=>['/projects/'+s,'project'])];
  const knowledge = [];
  for(const [url,kind] of routes) {
    try { knowledge.push({url,content:extract(await readRoute(dist,url),kind)}); }
    catch(e) { throw new Error('ORION knowledge '+url+': '+e.message,{cause:e}); }
  }
  const serialized=JSON.stringify(knowledge);
  // Fail rather than silently truncate or send an unbounded prompt.
  if(serialized.length>100000) throw new Error('ORION knowledge exceeds 100,000 characters; review context budgeting');
  const knowledgeDigest=createHash('sha256').update(serialized).digest('hex');
  const target=output || join(root,'netlify/orion/knowledge.generated.mjs');
  await writeFile(target,'// Generated from built public portfolio pages; do not edit.\nexport const knowledge = '+JSON.stringify(knowledge,null,2)+';\nexport const knowledgeDigest = '+JSON.stringify(knowledgeDigest)+';\n','utf8');
  console.log('ORION knowledge: '+knowledge.length+' public sources; '+slugs.length+' projects; '+serialized.length+' characters; SHA-256 '+knowledgeDigest);
  return {knowledge,knowledgeDigest};
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) await generate();
