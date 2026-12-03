// Local, text-only PDF import. The original bytes never enter the ORION API.
const PDFJS_BASE='/vendor/pdfjs/6.5.438/';
const MAX_BYTES=2*1024*1024;
const MAX_PAGES=30;
const MAX_TEXT=12000;
type TextItem={str:string;hasEOL?:boolean;transform?:number[]};
export async function extractPdf(file:File):Promise<string>{
 if(file.size>MAX_BYTES)throw Error('Choose a PDF up to 2 MiB.');
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(!new TextDecoder().decode(bytes.subarray(0,1024)).includes('%PDF-'))throw Error('This file is not a valid PDF.');
 let pdfjs:any;
 try{const moduleUrl=PDFJS_BASE+'pdf.mjs';pdfjs=await import(/* @vite-ignore */ moduleUrl);}
 catch{throw Error('PDF reader could not load (ORION-PDF-LOADER). Paste the job description as text or refresh the page.');}
 pdfjs.GlobalWorkerOptions.workerSrc=PDFJS_BASE+'pdf.worker.mjs';
 const task=pdfjs.getDocument({data:bytes,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,enableXfa:false});
 let timedOut=false;
 const timeout=window.setTimeout(()=>{timedOut=true;void task.destroy().catch(()=>{});},15000);
 try{
   const doc=await task.promise;
   if(doc.numPages>MAX_PAGES)throw Error('PDF has more than 30 pages. Copy the relevant job-description sections instead.');
   const pages:string[]=[];
   let total=0;
   for(let i=1;i<=doc.numPages;i++){
     const page=await doc.getPage(i);
     try{
       const content=await page.getTextContent();
       const chunks:string[]=[];
       let lastY:number|undefined;
       let ended=true;
       for(const item of content.items as TextItem[]){
         if(typeof item.str!=='string')continue;
         const y=item.transform?.[5];
         if(!ended&&lastY!==undefined&&y!==undefined&&Math.abs(y-lastY)>4)chunks.push('\n');
         else if(!ended)chunks.push(' ');
         chunks.push(item.str);
         if(item.hasEOL)chunks.push('\n');
         ended=!!item.hasEOL;
         lastY=y;
       }
       const text=chunks.join('').replace(/[\t ]+/g,' ').replace(/ *\n */g,'\n').trim();
       total+=text.length+2;
       if(total>MAX_TEXT)throw Error('Extracted PDF text exceeds 12,000 characters. Copy the relevant sections instead.');
       pages.push(text);
     }finally{page.cleanup();}
   }
   const text=pages.join('\n\n').trim();
   if(text.length<20)throw Error('No usable selectable text found. This may be a scanned PDF; paste its job-description text instead. (ORION-PDF-TEXT)');
   return text;
 }catch(e){
   if(timedOut)throw Error('PDF extraction timed out. Paste the relevant job-description text instead. (ORION-PDF-TIMEOUT)');
   if((e as Error)?.name==='PasswordException')throw Error('This PDF is password-protected. Use an unlocked copy or paste the text.');
   if((e as Error)?.name==='InvalidPDFException')throw Error('This PDF could not be read. Try a different file or paste its text.');
   throw e;
 }finally{window.clearTimeout(timeout);await task.destroy().catch(()=>{});}
}
