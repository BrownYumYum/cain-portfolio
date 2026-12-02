import {origin,secret,configured,equal,json,cookie,token,verify,ADMIN_TTL,sharedEnabled,readRegistry,issue,revoke,personalize,extendAccess,usageStats} from '../orion/access.mjs';
import {cleanAnswers,readProfile,updateProfile} from '../orion/profile.mjs';
const name='orion_admin',path='/api/orion-admin';
export default async function handler(req){
  if(req.method!=='POST')return json({error:'Method not allowed'},405);
  if(req.headers.get('origin')!==origin(req))return json({error:'Request not permitted'},403);
  if(!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'Invalid request'},415);
  if(!configured())return json({error:'Set a separate ORION_ADMIN_PASSWORD of at least 24 characters in Netlify.'},503);
  let body;try{const raw=await req.text();if(raw.length>30000)return json({error:'Request too large'},413);body=JSON.parse(raw);}catch{return json({error:'Invalid request'},400);}
  if(!body||typeof body!=='object'||Array.isArray(body))return json({error:'Invalid request'},400);
  const auth=verify(req,name,'admin',ADMIN_TTL)==='owner';
  if(body.action==='status')return json({authenticated:auth});
  if(body.action==='lock')return json({ok:true},200,{'Set-Cookie':cookie(name,'',path,0)});
  if(body.action==='unlock'){
    if(typeof body.password!=='string'||body.password.length>256||!equal(body.password,secret()))return json({error:'Incorrect administrator password.'},401);
    return json({ok:true},200,{'Set-Cookie':cookie(name,token(req,'admin','owner',ADMIN_TTL),path,ADMIN_TTL)});
  }
  if(!auth)return json({error:'Administrator session expired. Sign in again.'},401);
  try{
    const validWelcome=()=> (body.displayName===undefined||typeof body.displayName==='string'&&body.displayName.trim().length<=80)&&(body.welcomeMessage===undefined||typeof body.welcomeMessage==='string'&&body.welcomeMessage.trim().length<=500);
    if(body.action==='profile-read')return json({profile:await readProfile(req)});
    if(['profile-save','profile-publish','profile-unpublish'].includes(body.action)){
      const action=body.action.slice(8),answers=action==='save'?cleanAnswers(body.answers):null;
      if(!Number.isSafeInteger(body.revision)||body.revision<0||(action==='save'&&!answers))return json({error:'Invalid profile data. Each answer must be at most 600 characters.'},400);
      const result=await updateProfile(req,action,body.revision,answers);
      return json(result,result.ok?200:409);
    }
    if(body.action==='list'){
      const {data}=await readRegistry(req);
      return json({codes:data.codes.map(({hash,...safe})=>safe),sharedEnabled:sharedEnabled(),sharedUsage:usageStats(data.sharedUsage),model:process.env.ORION_MODEL||'claude-haiku-5-5'});
    }
    if(body.action==='create'){
      const label=typeof body.label==='string'?body.label.trim():'';
      const {days,limit}=body;
      if(!label||label.length>100||!Number.isInteger(days)||days<1||days>90||!Number.isInteger(limit)||limit<1||limit>500)return json({error:'Enter a label, 1–90 days and 1–500 questions.'},400);
      if(!validWelcome())return json({error:'Display name must be at most 80 characters and welcome message at most 500.'},400);
      const result=await issue(req,label,days,limit,body.displayName?.trim()||'',body.welcomeMessage?.trim()||'');
      return result?json(result,201):json({error:'Registry limit of 250 codes reached.'},409);
    }
    if(body.action==='personalize'){
      if(typeof body.id!=='string'||!(/^[a-f0-9]{32}$/.test(body.id))||!validWelcome())return json({error:'Invalid welcome settings.'},400);
      return await personalize(req,body.id,body.displayName?.trim()||'',body.welcomeMessage?.trim()||'')?json({ok:true}):json({error:'Active code not found.'},404);
    }
    if(body.action==='extend'){
      const {id,extraQuestions,extraDays}=body;
      if(typeof id!=='string'||!(/^[a-f0-9]{32}$/.test(id))||!Number.isInteger(extraQuestions)||extraQuestions<0||extraQuestions>500||!Number.isInteger(extraDays)||extraDays<0||extraDays>90||(!extraQuestions&&!extraDays))return json({error:'Choose additional questions or days within the allowed limits.'},400);
      const result=await extendAccess(req,id,extraQuestions,extraDays);
      return result.ok?json(result):json({error:result.error},400);
    }
    if(body.action==='revoke'){
      if(typeof body.id!=='string'||!(/^[a-f0-9]{32}$/.test(body.id)))return json({error:'Invalid code identifier'},400);
      return await revoke(req,body.id)?json({ok:true}):json({error:'Code not found'},404);
    }
    return json({error:'Invalid action'},400);
  }catch(e){console.warn('[ORION ADMIN] storage failed',{type:e?.name||'Error'});return json({error:'Access storage temporarily unavailable. Try again.'},503);}
}
export const config={path:'/api/orion-admin',method:'POST',rateLimit:{windowSize:60,windowLimit:20,aggregateBy:['ip','domain'],action:'rate_limit'}};
