// Read only word/document.xml; never execute embedded content or open relationships.
// Bounded ZIP parsing, no new dependency or remote script.
export async function extractDocx(file:File):Promise<string>{
 if(file.size>2*1024*1024)throw Error('Word file must be at most 2 MiB.');
 const buf=await file.arrayBuffer(),d=new DataView(buf),bytes=new Uint8Array(buf);
 const u16=(p:number)=>d.getUint16(p,true),u32=(p:number)=>d.getUint32(p,true);
 let e=-1;for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-65557);i--){if(u32(i)===0x06054b50&&i+22+u16(i+20)===buf.byteLength){e=i;break;}}
 if(e<0||u16(e+4)||u16(e+6)||u16(e+8)!==u16(e+10))throw Error('Unsupported Word archive. Paste its text instead.');
 const count=u16(e+10),end=u32(e+16)+u32(e+12);let p=u32(e+16);
 if(count>2000||end>e)throw Error('Invalid Word archive.');
 for(let i=0;i<count;i++){
  if(p+46>end||u32(p)!==0x02014b50)throw Error('Invalid Word archive.');
  const flags=u16(p+8),method=u16(p+10),compressed=u32(p+20),size=u32(p+24),n=u16(p+28),extra=u16(p+30),comment=u16(p+32),offset=u32(p+42);
  if(p+46+n+extra+comment>end)throw Error('Invalid Word archive.');
  const name=new TextDecoder().decode(bytes.subarray(p+46,p+46+n));p+=46+n+extra+comment;
  if(name!=='word/document.xml')continue;
  if(flags&1||size>1048576||offset+30>buf.byteLength||u32(offset)!==0x04034b50)throw Error('Unsupported or oversized Word document.');
  const start=offset+30+u16(offset+26)+u16(offset+28);
  if(start+compressed>buf.byteLength)throw Error('Invalid Word archive.');
  const data=bytes.slice(start,start+compressed);
  let xml:string;
  if(method===0){if(compressed!==size)throw Error('Invalid Word document.');xml=new TextDecoder().decode(data);}
  else if(method===8){
   const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
   const reader=stream.getReader(),chunks:Uint8Array[]=[];let total=0;
   try{while(true){const part=await reader.read();if(part.done)break;total+=part.value.length;if(total>1048576||total>size){await reader.cancel();throw Error('Word document exceeds extraction limit.');}chunks.push(part.value);}}finally{reader.releaseLock();}
   if(total!==size)throw Error('Invalid Word document.');
   const merged=new Uint8Array(total);let pos=0;for(const chunk of chunks){merged.set(chunk,pos);pos+=chunk.length;}xml=new TextDecoder().decode(merged);
  }else throw Error('Unsupported Word compression.');
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Unsupported Word XML.');
  const parsed=new DOMParser().parseFromString(xml,'application/xml');
  if(parsed.querySelector('parsererror'))throw Error('Invalid Word XML.');
  const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const text=Array.from(parsed.getElementsByTagNameNS(ns,'p')).map(para=>Array.from(para.getElementsByTagNameNS(ns,'t')).map(node=>node.textContent||'').join('')).join('\n').trim();
  if(!text)throw Error('No readable text found. Paste the job description instead.');
  return text;
 }
 throw Error('No Word document text found.');
}
