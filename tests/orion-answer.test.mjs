import test from 'node:test';
import assert from 'node:assert/strict';
import {completeAnswer,IncompleteAnswer} from '../netlify/orion/answer.mjs';
const done=(text='Complete answer.')=>({content:[{type:'text',text}],stop_reason:'end_turn',usage:{input_tokens:10,output_tokens:5}});
function run(sequence,{deadline=45000,now=()=>0}={}){
 const calls=[],attempts=[];
 const create=async(params,options)=>{calls.push({params,options});const item=sequence.shift();if(item instanceof Error)throw item;return item;};
 const promise=completeAnswer({create,params:{system:[{type:'text',text:'Rules'}],max_tokens:1100},deadline,now,onAttempt:a=>attempts.push(a)});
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
