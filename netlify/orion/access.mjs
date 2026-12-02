import { createHash,createHmac,timingSafeEqual,randomBytes } from 'node:crypto';
import { getStore } from '@netlify/blobs';
export const origin=req=>new URL(req.url).origin;
const hash=s=>createHash('sha256').update(s).digest('hex');
export const equal=(a,b)=>timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash(b)));
export const secret=()=>process.env.ORION_ADMIN_PASSWORD||'';
export const configured=()=>secret().length>=24&&!equal(secret(),process.env.ORION_ACCESS_PASSWORD||'');
export const sharedEnabled=()=>process.env.ORION_SHARED_ACCESS!=='false'&&(process.env.ORION_ACCESS_PASSWORD||'').length>=16;
export const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
export const cookie=(name,value,path,age)=>name+'='+value+'; Path='+path+'; HttpOnly; Secure; SameSite=Strict; Max-Age='+age;
const now=()=>Math.floor(Date.now()/1000);
const sign=(req,p)=>createHmac('sha256',secret()).update('orion-v2|'+origin(req)+'|'+p).digest('base64url');
export const ADMIN_TTL=3600,GUEST_TTL=7200;
export function token(req,scope,id,ttl){const p=[scope,now()+ttl,id,randomBytes(16).toString('base64url')].join('.');return p+'.'+sign(req,p);}
export function verify(req,name,scope,ttl){
  if(!configured())return null;
  const raw=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1)||'';
  if(raw.length>300)return null;
  const [kind,exp,id,nonce,sig,...extra]=raw.split('.');
  if(extra.length||kind!==scope||!/^\d{10}$/.test(exp||'')||!id||!nonce||!sig||Number(exp)<=now()||Number(exp)>now()+ttl)return null;
  return equal(sig,sign(req,[kind,exp,id,nonce].join('.')))?id:null;
}
const store=()=>getStore({name:'orion-access-v1',consistency:'strong'});
const key=req=>'registry/'+hash(origin(req));
export async function readRegistry(req){
  const entry=await store().getWithMetadata(key(req),{type:'json',consistency:'strong'});
  if(!entry)return {data:{codes:[]},etag:null};
  if(!Array.isArray(entry.data?.codes)||!entry.etag)throw Error('Registry invalid');
  return entry;
}
// Atomic compare-and-swap. Never grant a request if a quota reservation fails.
export async function changeRegistry(req,mutate){
  for(let i=0;i<5;i++){
    const {data,etag}=await readRegistry(req);
    const result=mutate(data);
    if(!result.write)return result.value;
    const saved=await store().setJSON(key(req),data,etag?{onlyIfMatch:etag}:{onlyIfNew:true});
    if(saved.modified)return result.value;
  }
  throw Error('Concurrent update; retry');
}
export const usable=c=>!!c&&!c.revokedAt&&c.expiresAt>Date.now()&&c.used<c.limit;
export const current=c=>!!c&&!c.revokedAt&&c.expiresAt>Date.now();
export async function findCode(req,code){
  if(!configured()||!/^ORN-[A-Za-z0-9_-]{32}$/.test(code))return null;
  const {data}=await readRegistry(req);
  return data.codes.find(c=>current(c)&&equal(c.hash,hash(code)))?.id||null;
}
export async function guest(req){
  const id=verify(req,'orion_session','guest',GUEST_TTL);
  if(!id)return null;
  const {data}=await readRegistry(req);
  return data.codes.some(c=>c.id===id&&current(c))?id:null;
}
export async function reserve(req,id){
  return changeRegistry(req,data=>{
    const c=data.codes.find(c=>c.id===id);
    if(!usable(c))return {write:false,value:false};
    c.used++;c.lastUsedAt=Date.now();return {write:true,value:accessDetails(c)};
  });
}
export async function issue(req,label,days,limit,displayName='',welcomeMessage=''){
  const code='ORN-'+randomBytes(24).toString('base64url');
  const record={id:randomBytes(16).toString('hex'),hash:hash(code),hint:'ORN-…'+code.slice(-4),label,displayName,welcomeMessage,createdAt:Date.now(),expiresAt:Date.now()+days*86400000,revokedAt:null,used:0,limit,lastUsedAt:null};
  return changeRegistry(req,data=>{
    if(data.codes.length>=250)return {write:false,value:null};
    data.codes.unshift(record);return {write:true,value:{code,expiresAt:record.expiresAt,limit}};
  });
}
export async function revoke(req,id){
  return changeRegistry(req,data=>{
    const c=data.codes.find(c=>c.id===id);
    if(!c)return {write:false,value:false};
    if(c.revokedAt)return {write:false,value:true};
    c.revokedAt=Date.now();return {write:true,value:true};
  });
}

export async function guestWelcome(req,id){
  const {data}=await readRegistry(req);
  const c=data.codes.find(c=>c.id===id);
  if(!current(c))return null;
  // Internal labels stay private. Return only explicitly visitor-facing fields.
  return {displayName:typeof c.displayName==='string'?c.displayName.slice(0,80):'',welcomeMessage:typeof c.welcomeMessage==='string'?c.welcomeMessage.slice(0,500):'',access:accessDetails(c)};
}
export async function personalize(req,id,displayName,welcomeMessage){
  return changeRegistry(req,data=>{
    const c=data.codes.find(c=>c.id===id);
    if(!c||c.revokedAt)return {write:false,value:false};
    c.displayName=displayName;c.welcomeMessage=welcomeMessage;
    return {write:true,value:true};
  });
}

export function accessDetails(c){
  return {expiresAt:c.expiresAt,limit:c.limit,used:c.used,remaining:Math.max(0,c.limit-c.used)};
}
const DAY=86400000;
// Only add allowance or time; never reset consumed questions or reactivate a revoked code.
export async function extendAccess(req,id,extraQuestions,extraDays){
  return changeRegistry(req,data=>{
    const c=data.codes.find(c=>c.id===id);
    if(!c||c.revokedAt)return {write:false,value:{error:'Code not found or revoked.'}};
    if(c.limit+extraQuestions>500)return {write:false,value:{error:'Maximum total allowance is 500 questions.'}};
    const now=Date.now();
    const expiry=extraDays?Math.max(c.expiresAt,now)+extraDays*DAY:c.expiresAt;
    if(extraDays&&expiry>now+90*DAY)return {write:false,value:{error:'Expiry cannot be more than 90 days from today.'}};
    c.limit+=extraQuestions;c.expiresAt=expiry;
    return {write:true,value:{ok:true,...accessDetails(c)}};
  });
}
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export function usageStats(raw){
  return {requests:count(raw?.requests),answered:count(raw?.answered),failed:count(raw?.failed),inputTokens:count(raw?.inputTokens),outputTokens:count(raw?.outputTokens),cacheReadTokens:count(raw?.cacheReadTokens),cacheWriteTokens:count(raw?.cacheWriteTokens),lastUsedAt:count(raw?.lastUsedAt)};
}
// Best-effort aggregate telemetry, no message text, IP, or individual prompts.
// Counters cover completed provider calls since this feature was deployed.
export async function recordUsage(req,id,answered,usage){
  return changeRegistry(req,data=>{
    const c=id?data.codes.find(x=>x.id===id):null;
    if(id&&!c)return {write:false,value:null};
    const stats=usageStats(id?c.aiUsage:data.sharedUsage);
    stats.requests++;stats[answered?'answered':'failed']++;
    stats.inputTokens+=count(usage?.input_tokens);
    stats.outputTokens+=count(usage?.output_tokens);
    stats.cacheReadTokens+=count(usage?.cache_read_input_tokens);
    stats.cacheWriteTokens+=count(usage?.cache_creation_input_tokens);
    stats.lastUsedAt=Date.now();
    if(id)c.aiUsage=stats;else data.sharedUsage=stats;
    return {write:true,value:id&&current(c)?accessDetails(c):null};
  });
}
