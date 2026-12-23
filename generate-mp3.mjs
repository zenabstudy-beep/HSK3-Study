import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
dotenv.config();
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const key=process.env.AZURE_SPEECH_KEY, region=process.env.AZURE_SPEECH_REGION;
if(!key||!region) throw new Error('Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION in .env');
const csv=await fs.readFile(path.join(root,'scripts/audio-list.csv'),'utf8');
function parse(line){const a=[];let s='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){s+='"';i++;}else q=!q;}else if(c===','&&!q){a.push(s);s='';}else s+=c;}a.push(s);return a;}
for(const line of csv.trim().split(/\r?\n/).slice(1)){if(!line.trim())continue;const[id,text,folder='vocabulary']=parse(line);if(!/^[\w-]+$/.test(id||''))continue;const f=['vocabulary','sentences','lessons','grammar','conversations'].includes(folder)?folder:'vocabulary';const escaped=String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');const ssml=`<speak version="1.0" xml:lang="zh-CN"><voice name="zh-CN-XiaoxiaoNeural">${escaped}</voice></speak>`;const r=await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,{method:'POST',headers:{'Ocp-Apim-Subscription-Key':key,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'audio-24khz-48kbitrate-mono-mp3'},body:ssml});if(!r.ok)throw new Error(`Azure ${r.status}: ${await r.text()}`);const dir=path.join(root,'public/audio',f);await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,`${id}.mp3`),Buffer.from(await r.arrayBuffer()));console.log(`Created ${f}/${id}.mp3`);}
