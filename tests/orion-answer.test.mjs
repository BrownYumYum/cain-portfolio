import test from 'node:test';
import assert from 'node:assert/strict';
import {completeAnswer,IncompleteAnswer,inferenceControls} from '../netlify/orion/answer.mjs';
const done=(text='Complete answer.')=>({content:[{type:'text',text}],stop_reason:'end_turn',usage:{input_tokens:10,output_tokens:5}});
function run(sequence,{deadline=45000,now=()=>0,model='claude-haiku-5-5'}={}){
 const calls=[],attempts=[];
 const create=async(params,options)=>{calls.push({params,options});const item=sequence.shift();if(item instanceof Error)throw item;return item;};
 const promise=completeAnswer({create,params:{system:[{type:'text',text:'Rules'}],max_tokens:1100,...inferenceControls(model)},deadline,now,onAttempt:a=>attempts.push(a)});
 return {promise,calls,attempts};
}
test('completed answer returned unchanged without extra calls',async()=>{const a=run([done('A '.repeat(3000)+'end.')]);assert.equal(await a.promise,'A '.repeat(3000)+'end.');assert.equal(a.calls.length,1);assert.equal(a.calls[0].options.maxRetries,0);});
test('truncation recovered with concise replacement',async()=>{const a=run([{...done('Unfinished sent'),stop_reason:'max_tokens'},done('Entire reply.')]);assert.equal(await a.promise,'Entire reply.');assert.equal(a.calls.length,2);assert.equal(a.attempts[0].answered,false);assert.equal(a.attempts[1].answered,true);assert.match(a.calls[1].params.system.at(-1).text,/complete/);});
test('empty answer retried',async()=>{const a=run([done(''),done()]);assert.equal(await a.promise,'Complete answer.');assert.equal(a.calls.length,2);});
test('second truncation is not returned as success',async()=>{const a=run([{...done(),stop_reason:'max_tokens'},{...done(),stop_reason:'max_tokens'}]);await assert.rejects(a.promise,IncompleteAnswer);assert.equal(a.calls.length,2);});
test('upstream 503 retried',async()=>{const a=run([Object.assign(new Error('upstream'),{status:503}),done()]);assert.equal(await a.promise,'Complete answer.');});
test('provider rate limit and auth not retried',async()=>{for(const status of [429,401,403,400,404]){const a=run([Object.assign(new Error('provider'),{status})]);await assert.rejects(a.promise);assert.equal(a.calls.length,1);}});
test('deadline prevents second attempt',async()=>{let tick=0;const a=run([{...done(),stop_reason:'max_tokens'}],{now:()=>tick++===0?0:41000});await assert.rejects(a.promise,IncompleteAnswer);assert.equal(a.calls.length,1);});
test('missing stop reason rejected',async()=>{const a=run([{content:[{type:'text',text:'Unknown completion'}]},done()]);assert.equal(await a.promise,'Complete answer.');assert.equal(a.calls.length,2);});
test('Haiku 5.5 receives explicit low effort and disabled thinking on both attempts',async()=>{const a=run([{...done(),stop_reason:'max_tokens'},done()]);await a.promise;for(const c of a.calls){assert.equal(c.params.thinking.type,'disabled');assert.equal(c.params.output_config.effort,'low');}});
test('unknown model receives no unsupported controls',async()=>{const a=run([done()],{model:'claude-sonnet-5-5'});await a.promise;assert.equal(a.calls[0].params.thinking,undefined);assert.equal(a.calls[0].params.output_config,undefined);});
test('provider refusal is not retried',async()=>{const a=run([{...done(''),stop_reason:'refusal'}]);await assert.rejects(a.promise,IncompleteAnswer);assert.equal(a.calls.length,1);});
test('thinking-only truncation is recorded without logging reasoning text',async()=>{const a=run([{content:[{type:'thinking',thinking:'private'}],stop_reason:'max_tokens',usage:{output_tokens:1100}},done()]);await a.promise;assert.equal(a.attempts[0].hasThinking,true);assert.equal(a.attempts[0].textChars,0);assert.equal(a.attempts[0].usage.output_tokens,1100);assert.equal(JSON.stringify(a.attempts).includes('private'),false);});
test('recovery retains conversational voice instead of forcing a report',async()=>{const a=run([{...done(),stop_reason:'max_tokens'},done()]);await a.promise;assert.match(a.calls[1].params.system.at(-1).text,/conversational voice/);assert.equal(a.calls[1].params.system.at(-1).text.includes('all required sections'),false);});

test('recovery retains purposeful emoji guidance and completed Unicode text',async()=>{const a=run([{...done(),stop_reason:'max_tokens'},done('💡 A complete explanation.')]);assert.equal(await a.promise,'💡 A complete explanation.');assert.match(a.calls[1].params.system.at(-1).text,/occasional useful emojis/);});

test('the completed career answer attaches 32 to the father', async () => {
  const original = 'He said that losing his father at 32, when Cain was 14 and just before his 15th birthday, shaped his determination.';
  const response = run([done(original)]);
  assert.equal(await response.promise, 'He said that losing his 32-year-old father, when Cain was 14 and just before his 15th birthday, shaped his determination.');
});
