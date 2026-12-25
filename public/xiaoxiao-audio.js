/* Include this file in the HSK3 page. Set DYNAMIC_API to your deployed backend URL. */
(() => {
  const DYNAMIC_API='http://localhost:8787/api/speak'; let current=null;
  const speed=()=>{const n=Number(document.getElementById('speechSpeed')?.value??1);return Number.isFinite(n)?Math.min(1.3,Math.max(.6,n)):1;};
  window.HSK3Audio={
    async playFile(id,folder='vocabulary'){if(!/^[\w-]+$/.test(id)||!['vocabulary','sentences','lessons','grammar','conversations'].includes(folder))throw Error('Invalid audio reference');if(current)current.pause();current=new Audio(`./audio/${folder}/${id}.mp3`);current.playbackRate=speed();await current.play();return current;},
    async speak(text){if(typeof text!=='string'||!text.trim())throw Error('Please enter text');if(current)current.pause();const r=await fetch(DYNAMIC_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:text.trim(),rate:speed()})});if(!r.ok){let m='Speech request failed';try{m=(await r.json()).error||m;}catch{}throw Error(m);}const u=URL.createObjectURL(await r.blob());current=new Audio(u);current.onended=()=>URL.revokeObjectURL(u);await current.play();return current;},
    stop(){if(current)current.pause();}
  };
})();
