// Recover within one authenticated request and one visitor quota reservation.
// Never send unfinished model text as a complete answer or insert it into history.
export const ANSWER_BUDGET_MS=35000;
export const MAX_ATTEMPTS=2;
export class IncompleteAnswer extends Error {
  constructor(reason){super('Model did not finish the answer');this.name='IncompleteAnswer';this.reason=reason;}
}
export function retryable(error){
  if(error instanceof IncompleteAnswer)return true;
  if([408,409,500,502,503,504,529].includes(error?.status))return true;
  return ['APIConnectionError','APIConnectionTimeoutError'].includes(error?.name);
}
export async function completeAnswer({create,params,deadline,now=Date.now,onAttempt=()=>{}}){
  let lastError;
  for(let i=0;i<MAX_ATTEMPTS;i++){
    const left=deadline-now();
    if(left<6000)throw lastError||new IncompleteAnswer('time_budget');
    let result;
    try{
      const system=i===0?params.system:[...params.system,{type:'text',text:'Return a complete, more concise answer to the original request. Prioritize essential information and finish every sentence. For a role comparison, include all required sections with concise evidence.'}];
      result=await create({...params,system},{timeout:Math.min(i===0?20000:14000,left),maxRetries:0});
      const answer=(Array.isArray(result?.content)?result.content:[]).filter(b=>b?.type==='text'&&typeof b.text==='string').map(b=>b.text).join('\n').trim();
      // Unknown/missing stop reasons cannot prove completion. Only completed
      // assistant turns are accepted; no tools are enabled in this application.
      if(!answer||!['end_turn','stop_sequence'].includes(result?.stop_reason)){
        throw new IncompleteAnswer(result?.stop_reason||'empty_or_missing_stop');
      }
      onAttempt({answered:true,usage:result.usage,reason:result.stop_reason});
      return answer;
    }catch(e){
      lastError=e;
      onAttempt({answered:false,usage:result?.usage,reason:e instanceof IncompleteAnswer?e.reason:e?.name||'Error'});
      if(i+1>=MAX_ATTEMPTS||!retryable(e))throw e;
    }
  }
  throw lastError||new IncompleteAnswer('attempt_limit');
}
