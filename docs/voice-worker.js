// One isolated worker per narration. Scripts and models are pinned; text is synthesized locally.
'use strict';
const ortBase='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/';
const phoneBase='https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';
const phonesJS='https://cdn.jsdelivr.net/gh/Mintplex-Labs/piper-tts-web@5f06fa07a4284d846a43a0477a09fb15b4769157/src/piper.js';
function report(message){self.postMessage({message})}
async function bytes(url){
    let cache;
    try{cache=await caches.open('kinetic-voice-v1');const hit=await cache.match(url);if(hit)return hit.arrayBuffer()}catch{}
    const response=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(180000)});
    if(!response.ok)throw Error('Voice download returned '+response.status+'. Check your internet connection and retry.');
    const data=await response.arrayBuffer();
    if(cache){try{await cache.put(url,new Response(data))}catch{}}
    return data;
}
self.onmessage=async({data})=>{
    try{
        const speaker=data.voice==='meera'?'meera':'arjun';
        const name='ml_IN-'+speaker+'-medium';
        const model='https://huggingface.co/rhasspy/piper-voices/resolve/36915ed3d066024c63841a1d20f29edcdbc37c14/ml/ml_IN/'+speaker+'/medium/'+name+'.onnx';
        report('Loading Malayalam voice and speech engine. The first download can take a few minutes…');
        importScripts(ortBase+'ort.wasm.min.js');
        ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=ortBase;ort.env.wasm.proxy=false;
        const [mod,modelBytes,configBytes,wasm,dataFile]=await Promise.all([import(phonesJS),bytes(model),bytes(model+'.json'),bytes(phoneBase+'.wasm'),bytes(phoneBase+'.data')]);
        const conf=JSON.parse(new TextDecoder().decode(configBytes));
        const session=await ort.InferenceSession.create(modelBytes,{executionProviders:['wasm']});
        let ids=[];
        const phone=await mod.createPiperPhonemize({
            noInitialRun:true, noExitRuntime:true, wasmBinary:new Uint8Array(wasm),
            getPreloadedPackage:()=>dataFile,locateFile:path=>path.endsWith('.data')?phoneBase+'.data':phoneBase+'.wasm',
            print:line=>{try{const val=JSON.parse(line);if(Array.isArray(val.phoneme_ids))ids.push(...val.phoneme_ids)}catch{}},printErr:()=>{}
        });
        const rate=conf.audio.sample_rate,clips=[];
        let samples=0;
        for(const [i,text] of data.lines.entries()){
            report('Voicing scene '+(i+1)+' of '+data.lines.length+'…');
            const pieces=[];
            for(const sentence of text.match(/[^.!?।]+[.!?।]*/gu)||[text]){
                if(!sentence.trim())continue;
                ids=[];
                phone.callMain(['-l',conf.espeak.voice,'--input',JSON.stringify([{text:sentence.trim()}]),'--espeak_data','/espeak-ng-data']);
                if(!ids.length)throw Error('Could not read the pronunciation of scene '+(i+1)+'.');
                const f={input:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(ids.length)),[1]),scales:new ort.Tensor('float32',Float32Array.of(conf.inference.noise_scale,conf.inference.length_scale/data.pace,conf.inference.noise_w),[3])};
                const result=await session.run(f);const out=result.output;pieces.push(new Float32Array(out.data));
                out.dispose?.();for(const v of Object.values(f))v.dispose?.();
            }
            const count=pieces.reduce((n,a)=>n+a.length,0);
            if(count<rate*.06)throw Error('Scene '+(i+1)+' produced no speech.');
            const combined=new Float32Array(count);let k=0;for(const p of pieces){combined.set(p,k);k+=p.length}
            clips.push(combined);samples+=count;if(samples>rate*120)throw Error('The narration exceeds two minutes. Shorten the script or increase the pace.');
        }
        self.postMessage({rate,clips},clips.map(x=>x.buffer));
    }catch(e){self.postMessage({error:e.message||String(e)})}
};
