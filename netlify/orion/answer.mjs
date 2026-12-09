// Recover within one authenticated request and one visitor quota reservation.
// Never send unfinished model text as a complete answer or insert it into history.
export const ANSWER_BUDGET_MS=35000;
export const MAX_ATTEMPTS=2;
// Haiku 5.5 defaults to thinking, which consumes the shared output budget.
// Explicitly disable it for bounded portfolio Q&A; unknown model overrides
// retain their own defaults rather than receiving unsupported parameters.
export function inferenceControls(model){
  return /^claude-haiku-5-5(?:-\d{8}|-latest)?$/.test(model)?{thinking:{type:'disabled'},output_config:{effort:'low'}}:{};
}
export class IncompleteAnswer extends Error {
  constructor(reason){super('Model did not finish the answer');this.name='IncompleteAnswer';this.reason=reason;}
}
export function retryable(error){
  if(error instanceof IncompleteAnswer)return error.reason!=='refusal'&&error.reason!=='tool_use';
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
      const system=i===0?params.system:[...params.system,{type:'text',text:'Return a complete, more concise answer to the original request in the natural conversational voice of ORION Jr. Prioritize essential information and finish every sentence. Preserve a friendly tone and occasional useful emojis when appropriate; omit decoration before omitting substantive information. For a role comparison, retain the main documented evidence, transferable experience and material uncertainties without forcing a report template.'}];
      result=await create({...params,system},{timeout:Math.min(i===0?20000:14000,left),maxRetries:0});
      const answer=(Array.isArray(result?.content)?result.content:[]).filter(b=>b?.type==='text'&&typeof b.text==='string').map(b=>b.text).join('\n').trim();
      // Unknown/missing stop reasons cannot prove completion. Only completed
      // assistant turns are accepted; no tools are enabled in this application.
      if(!answer||!['end_turn','stop_sequence'].includes(result?.stop_reason)){
        throw new IncompleteAnswer(result?.stop_reason||'empty_or_missing_stop');
      }
      onAttempt({answered:true,usage:result.usage,reason:result.stop_reason});
      return publicBiographyText(answer);
    }catch(e){
      lastError=e;
      onAttempt({answered:false,usage:result?.usage,reason:e instanceof IncompleteAnswer?e.reason:e?.name||'Error',textChars:(Array.isArray(result?.content)?result.content:[]).filter(b=>b?.type==='text'&&typeof b.text==='string').reduce((n,b)=>n+b.text.length,0),hasThinking:(Array.isArray(result?.content)?result.content:[]).some(b=>b?.type==='thinking'||b?.type==='redacted_thinking')});
      if(i+1>=MAX_ATTEMPTS||!retryable(e))throw e;
    }
  }
  throw lastError||new IncompleteAnswer('attempt_limit');
}


// Older profile answers and chat history can still use previously published wording.
export function publicBiographyText(text) {
  const approved = 'Cain lost his dad three days before his 15th birthday.';
  return text.replace(/[^.!?\n]+[.!?]?/g, sentence => {
    if (!/\b(?:father|dad)\b/i.test(sentence)) return sentence;
    if (!/\b(?:32|thirty[- ]two)\b/i.test(sentence)) return sentence;
    return sentence.match(/^\s*/)[0] + approved;
  });
}
