import {createServer} from 'node:http';
import {readFile, readdir} from 'node:fs/promises';
import {extname} from 'node:path';
const root = new URL('./',import.meta.url);
const files = new Set(['index.html','style.css','reference.css','studio.js','robots.txt',...(await readdir(new URL('assets/',root))).map(n=>'assets/'+n)]);
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webm':'video/webm','.mp4':'video/mp4','.txt':'text/plain'};
const port=Number(process.env.PORT || 3000);
createServer(async (req,res)=>{
 const filename=req.url.split('?')[0].slice(1)||'index.html';
 if(filename==='favicon.ico'){res.writeHead(204);res.end();return}
 if(!files.has(filename)){res.writeHead(404);res.end();return}
 try{
  const bytes=await readFile(new URL(filename,root));
  const length=bytes.length;
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
  let start=0,end=length-1;
  if(range){
   start=Number(range[1]);
   if(range[2])end=Math.min(Number(range[2]),end);
   if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+length});res.end();return}
   res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+length);
  }
  res.writeHead(range?206:200,{'Content-Type':mime[extname(filename)],'Accept-Ranges':'bytes','Content-Length':end-start+1});
  res.end(req.method==='HEAD'?undefined:bytes.subarray(start,end+1));
 }catch{res.writeHead(500);res.end()}
}).listen(port,process.env.HOST||'0.0.0.0',()=>console.log('Synergy running on port '+port));
