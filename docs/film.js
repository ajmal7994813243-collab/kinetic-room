'use strict';

const Film = (() => {
    const limit = 120;
    const formats = {'16:9':[1280,720], '9:16':[720,1280], '1:1':[960,960]};
    const moves = ['Push in','Pull out','Pan left','Pan right','Locked off'];
    const cache = new Map();
    let project, initPromise, database, lastExport, selected=0, cursor=0, status='';
    let playback, locked=false, recording, stopped=false, visible=false, revision=0, drawID=0;
    let reelController;
    let video, context, audioBuffer, voice, frameID, saveTimer;
    const clock = sec => Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
    const round = n => Math.round(n*10)/10;
    const shot = (artIndex,seconds=5) => ({id:crypto.randomUUID(),artIndex,seconds,caption:'',prompt:scenes[artIndex].desc,move:scenes[artIndex].motion,countdown:false,file:null,name:'',job:null});
    const fresh = () => ({title:'Untitled film',ratio:'16:9',brief:'',shots:[shot(0)],audio:null});
    const total = () => round(project.shots.reduce((s,item)=>s+item.seconds,0));
    const startOf = i => round(project.shots.slice(0,i).reduce((n,item)=>n+item.seconds,0));
    const btn = (id,title,primary=false) => '<button class="btn'+(primary?' primary':'')+'" type="button" data-f="'+id+'">'+title+'</button>';
    const fileButton = (id,label,accept) => '<label class="btn filelabel">'+label+'<input type="file" id="'+id+'" aria-label="'+label+'" accept="'+accept+'"></label>';
    function message(s){status=s;if(visible&&$('fStatus'))$('fStatus').textContent=s}
    function getDB(){
        return database ||= new Promise((res,rej)=>{
            const q=indexedDB.open('kinetic-film-project',1);
            q.onupgradeneeded=()=>q.result.createObjectStore('draft');
            q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);
        });
    }
    async function draft(write=false){
        const d=await getDB();
        return new Promise((res,rej)=>{
            const tx=d.transaction('draft',write?'readwrite':'readonly'),store=tx.objectStore('draft');
            const q=write?store.put(project,'current'):store.get('current');
            tx.oncomplete=()=>res(q.result);tx.onabort=tx.onerror=()=>rej(tx.error);
        });
    }
    function save(){clearTimeout(saveTimer);draft(true).catch(()=>message('Draft storage is unavailable. Keep the tab open and download your film.'))}
    function init(){return initPromise ||= draft().then(p=>{project=p||fresh()}).catch(()=>{project=fresh()})}
    function drop(id){
        const e=cache.get(id);if(!e)return;
        if(e.video){e.video.pause();e.video.removeAttribute('src');e.video.load()}
        if(e.url)URL.revokeObjectURL(e.url);
        cache.delete(id);
    }
    function media(s){
        if(s.board&&!s.file)return Promise.resolve(null);
        if(cache.has(s.id))return cache.get(s.id).promise;
        const e={},src=s.file?(e.url=URL.createObjectURL(s.file)):art(scenes[s.artIndex]);
        if(s.file?.type.startsWith('video/')){
            const v=e.video=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.loop=true;
            e.promise=new Promise((res,rej)=>{v.onloadeddata=()=>res(v);v.onerror=()=>rej(Error('Cannot decode '+s.name+'. Replace this clip.'))});
            v.src=src;
        }else e.promise=img(src);
        cache.set(s.id,e);return e.promise;
    }
    function at(t){
        let start=0;
        for(const [i,s] of project.shots.entries()){
            if(t<start+s.seconds||i===project.shots.length-1)return {s,i,offset:Math.max(0,Math.min(s.seconds,t-start))};
            start+=s.seconds;
        }
    }
    function caption(ctx,text,w,h){
        const pad=Math.min(w,h)*.065, available=w-pad*2;
        let size=Math.round(Math.min(w,h)*.06), lines=[];
        do{
            ctx.font='600 '+size+'px "Noto Sans Malayalam","Nirmala UI",Kartika,system-ui,sans-serif';lines=[];
            for(const paragraph of text.split('\n')){
                let line='';
                for(const word of paragraph.trim().split(/\s+/)){
                    const next=line?line+' '+word:word;
                    if(line&&ctx.measureText(next).width>available){lines.push(line);line=word}else line=next;
                }
                lines.push(line);
            }
            if(lines.length*size*1.5<h*.58 && lines.every(s=>ctx.measureText(s).width<=available))break;
        }while(--size>16);
        const lineH=size*1.5,top=h-pad-lines.length*lineH;
        const g=ctx.createLinearGradient(0,Math.max(0,top-pad),0,h);g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(0,0,0,.93)');
        ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.fillStyle='white';ctx.textBaseline='middle';
        lines.forEach((line,i)=>ctx.fillText(line,pad,top+(i+.5)*lineH,available));
    }
    function paint(c,item,d){
        const [w,h]=formats[project.ratio];if(c.width!==w||c.height!==h){c.width=w;c.height=h}
        const ctx=c.getContext('2d',{alpha:false}),{s,offset}=item,u=offset/s.seconds;
        if(s.board&&!d){
            drawLessonBoard(ctx,w,h,s,item.i,project.shots.length,offset);
        }else{
        const zoom=d.videoWidth?1:s.move==='Push in'?1+.16*u:s.move==='Pull out'?1.16-.16*u:s.move.startsWith('Pan')?1.16:1;
        const iw=d.videoWidth||d.naturalWidth,ih=d.videoHeight||d.naturalHeight;
        const scale=Math.max(w/iw,h/ih)*zoom,sw=iw*scale,sh=ih*scale;
        const x=s.move==='Pan left'?1-u:s.move==='Pan right'?u:.5;
        ctx.drawImage(d,(w-sw)*x,(h-sh)/2,sw,sh);
        }
        if(s.caption.trim())caption(ctx,s.caption,w,h);
        if(s.countdown){
            const r=Math.min(w,h)*.057,cx=w-2.2*r,cy=2.2*r;
            ctx.fillStyle='#171615c9';ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
            ctx.strokeStyle='#ff9b67';ctx.lineWidth=5;ctx.beginPath();ctx.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+2*Math.PI*(1-u));ctx.stroke();
            ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 '+Math.round(r)+'px system-ui';
            ctx.fillText(String(Math.max(1,Math.ceil(s.seconds-offset))),cx,cy);ctx.textAlign='left';
        }
    }
    async function draw(t,live=false){
        const seq=++drawID,c=$('fCanvas');if(!c)return;
        cursor=Math.min(total(),Math.max(0,t));const item=at(cursor),d=await media(item.s);
        if(seq!==drawID||!visible||c!==$('fCanvas'))return;
        const v=d?.tagName==='VIDEO'?d:null;
        if(video&&video!==v)video.pause();
        if(v){
            if(!live||video!==v){
                const dest=Number.isFinite(v.duration)&&v.duration>0?item.offset%v.duration:item.offset;
                if(Math.abs(v.currentTime-dest)>.08){
                    if(!live)v.addEventListener('seeked',()=>{if(visible&&seq===drawID)paint(c,item,v)},{once:true});
                    v.currentTime=dest;
                }
            }
            if(live&&v.paused)await v.play();
        }
        video=v;if(seq!==drawID||!visible)return;paint(c,item,d);
        $('fScrub').value=cursor;$('fClock').textContent=clock(cursor)+' / '+clock(total());
        document.querySelectorAll('.fSegment').forEach(el=>el.classList.toggle('at',+el.dataset.n===item.i));
    }
    function halt(){
        if(playback){playback.stop=true;playback.done?.();playback=null}
        cancelAnimationFrame(frameID);
        if(video){video.pause();video=null}
        if(voice){try{voice.stop()}catch{}voice.disconnect();voice=null}
        if($('fPlay'))$('fPlay').textContent='Play film';
    }
    function leave(){visible=false;revision++;drawID++;halt();if(project)save();for(const id of cache.keys())drop(id)}
    async function open(){
        visible=true;const visit=++revision;main.innerHTML=heading('Film builder');
        await init();if(visible&&visit===revision)renderUI();
    }
    function edited(msg=''){
        halt();if(msg)message(msg);cursor=startOf(selected);save();renderUI();
    }
    function template(kind){
        if(!kind)return;
        if((project.shots.length>1||project.shots[0].file||project.shots[0].caption||project.audio||project.title!=='Untitled film')&&!confirm('Replace this timeline and its narration with the template?')){renderUI();return}
        for(const id of cache.keys())drop(id);
        project=fresh();selected=0;audioBuffer=null;
        if(kind==='quiz'){
            project.title='Malayalam exam reel';project.ratio='9:16';
            project.shots=[shot(3,7.5),shot(3,5),shot(1,7.5),shot(1,10)];
            ['ഒരു ഉൽപ്പന്നത്തിന്റെ വില ₹500. യൂണിറ്റിന് മാറുന്ന ചെലവ് ₹300. കോൺട്രിബ്യൂഷൻ എത്ര?','ഉത്തരം ആലോചിക്കൂ','ഉത്തരം  ₹200','കോൺട്രിബ്യൂഷൻ = വിൽപ്പന വില − മാറുന്ന ചെലവ്. ₹500 − ₹300 = ₹200.'].forEach((c,i)=>project.shots[i].caption=c);
            project.shots[1].countdown=true;
        }else{
            project.title='Two-minute sequence';project.shots=Array.from({length:12},(_,i)=>shot(i%scenes.length,10));
        }
        edited('Template loaded. Select a scene to edit it.');
    }
    function renderUI(){
        if(!visible)return;
        const s=project.shots[selected],n=total(),sourceLabel=s.board?'<option selected value="board">Animated lesson board</option>':s.file?'<option selected value="file">'+escapeHTML(s.name)+'</option>':'';
        const timeline=project.shots.map((x,i)=>'<button type="button" class="fSegment '+(i===selected?'sel':'')+'" style="flex-grow:'+x.seconds+'" data-f="select" data-n="'+i+'" aria-label="Edit scene '+(i+1)+'"><b>'+String(i+1).padStart(2,'0')+'</b><span>'+x.seconds+'s</span></button>').join('');
        main.innerHTML=heading('Film builder','<a class="btn" href="#library">Asset library</a>')+
        '<div id="fRoot">'+Reel.panel()+'<div class="fBar"><label class="field">Film title<input id="fTitle" maxlength="80" value="'+escapeHTML(project.title)+'"></label><label class="field">Format<select id="fRatio">'+opts(Object.keys(formats),project.ratio)+'</select></label><label class="field">Start from a template<select id="fTemplate"><option value="">Choose template…</option><option value="long">Two-minute sequence</option><option value="quiz">Malayalam exam reel</option></select></label></div>'+
        '<div class="fGrid"><section class="box"><div class="fScreen"><canvas id="fCanvas" aria-label="Film preview"></canvas></div><div class="fTransport"><button class="btn" data-f="play" id="fPlay">Play film</button><input type="range" id="fScrub" aria-label="Film playhead" min="0" max="'+n+'" step=".1" value="'+cursor+'"><span id="fClock">'+clock(cursor)+' / '+clock(n)+'</span></div>'+
        '<div class="fCap"><h2>Timeline</h2><span>'+project.shots.length+' scenes · '+n+' / 120s</span></div><div class="fStrip">'+timeline+'</div><div class="row">'+btn('add','Add scene')+btn('left','Move earlier')+btn('right','Move later')+btn('remove','Remove')+'</div>'+
        '<div class="fBlock"><h2>Narration</h2><p class="hint">'+(project.audio?escapeHTML(project.audio.name):'Import your voice-over. Source clips play muted.')+'</p><div class="row">'+fileButton('fAudio','Choose audio','audio/*')+(project.audio?btn('fit','Match cuts to narration')+btn('unvoice','Remove audio'):'')+'</div></div></section>'+
        '<section class="box"><div class="fCap"><h2>Scene '+(selected+1)+'</h2><span>'+s.seconds+'s</span></div><label class="field">Visual<select id="fVisual">'+sourceLabel+scenes.map((item,i)=>'<option value="'+i+'" '+(!s.board&&!s.file&&s.artIndex===i?'selected':'')+'>'+item.name+'</option>').join('')+'</select></label>'+
        '<div class="row fFiles">'+fileButton('fMedia','Upload image or clip','image/*,video/*')+btn('assets','Use saved asset')+'</div>'+
        '<div class="split"><label class="field">Seconds<input type="number" id="fLength" step=".1" min="1" max="'+round(limit-n+s.seconds)+'" value="'+s.seconds+'"></label><label class="field">Camera<select id="fMove" '+(s.board||s.file?.type.startsWith('video/')?'disabled':'')+'>'+opts(moves,s.move)+'</select></label></div>'+
        '<label class="field">On-screen caption<textarea id="fCaption" maxlength="220" placeholder="മലയാളം or English">'+escapeHTML(s.caption)+'</textarea></label><label class="fCheck"><input type="checkbox" id="fCount" '+(s.countdown?'checked':'')+'> Show answer countdown</label>'+
        '<details class="fBlock"><summary>AI shot direction</summary><label class="field">Film-wide direction<textarea id="fBrief" maxlength="400">'+escapeHTML(project.brief)+'</textarea></label><label class="field">This scene<textarea id="fPrompt" maxlength="550">'+escapeHTML(s.prompt)+'</textarea></label>'+btn('ai','Generate timeline clips')+'<p class="hint">The desktop Runway engine generates separate 5s or 10s clips. Imported media stays in its scene.</p></details></section></div>'+
        '<div class="fOutput"><div><b>Final film</b><p class="hint">Export runs in real time. Keep this tab visible.</p></div><div class="row">'+(lastExport?btn('download','Download last export'):'')+btn('export','Export film · '+clock(n),true)+'<button id="fCancel" hidden class="btn" data-f="cancel">Cancel</button></div></div><p class="hint" id="fStatus" role="status">'+escapeHTML(status)+'</p></div>';
        Reel.bind();
        const root=$('fRoot');
        root.onclick=e=>{const b=e.target.closest('button[data-f]');if(b)action(b.dataset.f,+b.dataset.n).catch(err=>message(err.message))};
        root.onchange=e=>change(e.target).catch(err=>{message(err.message);renderUI()});
        root.oninput=e=>{
            const el=e.target;
            if(el.id==='fScrub'){halt();draw(+el.value).catch(err=>message(err.message));return}
            const pair={fTitle:[project,'title'],fCaption:[s,'caption'],fBrief:[project,'brief'],fPrompt:[s,'prompt']}[el.id];if(!pair)return;
            pair[0][pair[1]]=el.value;clearTimeout(saveTimer);saveTimer=setTimeout(save,250);
            if(el.id==='fCaption'&&!playback)draw(cursor).catch(err=>message(err.message));
        };
        draw(cursor).catch(err=>message(err.message));
    }
    function lock(on){
        locked=on;if(!$('fRoot'))return;
        $('fRoot').querySelectorAll('button,input,select,textarea').forEach(el=>el.disabled=on);
        $('fCancel').hidden=!on;$('fCancel').disabled=false;
    }
    function setMedia(s,file,name){drop(s.id);delete s.board;s.file=file;s.name=name;s.job=null}
    async function change(el){
        if(locked)return;const s=project.shots[selected];
        switch(el.id){
            case 'fTemplate':halt();template(el.value);return;
            case 'fRatio':project.ratio=el.value;break;
            case 'fMove':s.move=el.value;break;
            case 'fCount':s.countdown=el.checked;break;
            case 'fVisual':if(el.value==='file'||el.value==='board')return;setMedia(s,null,'');s.artIndex=+el.value;s.prompt=scenes[s.artIndex].desc;break;
            case 'fLength':{
                const max=round(limit-total()+s.seconds),v=round(el.valueAsNumber);
                if(!Number.isFinite(v)||v<1||v>max){el.value=s.seconds;message('Choose 1 to '+max+' seconds for this scene. The film limit is 120 seconds.');return}
                s.seconds=v;break;
            }
            case 'fMedia':{
                const f=el.files[0];if(!f)return;if(!/^(image|video)\//.test(f.type))throw Error('Choose an image or video.');
                const test={...s,id:crypto.randomUUID(),file:f,name:f.name};try{await media(test)}finally{drop(test.id)}
                setMedia(s,f,f.name);break;
            }
            case 'fAudio':{
                const f=el.files[0];if(!f)return;
                context ||= new AudioContext();const buf=await context.decodeAudioData(await f.arrayBuffer());
                if(buf.duration>120.005)throw Error('Trim this voice-over to two minutes or less.');
                audioBuffer=buf;project.audio=f;edited('Narration loaded · '+buf.duration.toFixed(1)+'s. Choose Match cuts to narration to fit the recording.');return;
            }
            default:return;
        }
        edited();
    }
    async function getAudio(){
        if(!project.audio)return null;context ||= new AudioContext();
        return audioBuffer ||= await context.decodeAudioData(await project.audio.arrayBuffer());
    }
    async function fit(){
        const a=await getAudio(), duration=Math.min(limit,Math.ceil(a.duration*10)/10), shots=project.shots;
        if(duration<shots.length)throw Error('Allow at least one second of narration per scene.');
        const x=a.getChannelData(0),hop=Math.max(1,Math.round(a.sampleRate*.05)),levels=[];
        for(let i=0;i<x.length;i+=hop){
            let energy=0,n=0;for(let j=i;j<Math.min(i+hop,x.length);j+=4){energy+=x[j]*x[j];n++}
            levels.push(Math.sqrt(energy/n));
        }
        const sorted=[...levels].sort((a,b)=>a-b),threshold=Math.max(.001,sorted[Math.floor(sorted.length*.8)]*.13),pauses=[];
        for(let i=0;i<levels.length;){
            if(levels[i]>threshold){i++;continue}
            const first=i;while(i<levels.length&&levels[i]<=threshold)i++;
            if(i-first>=4&&first>0&&i<levels.length)pauses.push(round((first+i)*.025));
        }
        const before=total(),cuts=[0];let pos=0,matches=0;
        for(let i=0;i<shots.length-1;i++){
            pos+=shots[i].seconds;const ideal=pos*duration/before,lo=cuts[i]+1,hi=duration-(shots.length-i-1);
            const nearby=pauses.filter(t=>t>=lo&&t<=hi&&Math.abs(t-ideal)<=1.5).sort((a,b)=>Math.abs(a-ideal)-Math.abs(b-ideal))[0];
            if(nearby!==undefined)matches++;
            cuts.push(nearby??round(Math.max(lo,Math.min(hi,ideal))));
        }
        cuts.push(duration);shots.forEach((s,i)=>s.seconds=round(cuts[i+1]-cuts[i]));
        edited('Timeline fitted to '+duration+'s. '+matches+' cuts matched to pauses in the narration.');
    }
    async function pickAsset(){
        const assets=(await records('getAll')).sort((a,b)=>b.time-a.time);
        if(!assets.length){message('Your library is empty. Upload media or export a shot first.');return}
        show('<h2>Choose a saved asset</h2><div class="fAssetList">'+assets.map((a,i)=>'<button class="btn" data-choice="'+i+'">'+escapeHTML(a.name)+' · '+escapeHTML(a.kind)+'</button>').join('')+'</div>');
        $('dialogBody').onclick=e=>{
            const b=e.target.closest('[data-choice]');if(!b)return;
            const a=assets[+b.dataset.choice];setMedia(project.shots[selected],a.blob,a.name);close();edited();
        };
        dialog.addEventListener('close',()=>{$('dialogBody').onclick=null},{once:true});
    }
    // Supply the duration field missing from stream-recorded Chromium WebM files.
    // Keep indexed or unfamiliar containers intact.
    async function finalizeWebM(blob,seconds){
        if(!blob.type.startsWith('video/webm'))return blob;
        const h=new Uint8Array(await blob.slice(0,65536).arrayBuffer());
        function element(at){
            if(at>=h.length||!h[at])return null;
            let n=1,mask=128;while(n<=4&&!(h[at]&mask)){n++;mask>>=1}
            if(n>4||at+n>=h.length)return null;
            let id=0;for(let i=0;i<n;i++)id=id*256+h[at+i];
            const sizeAt=at+n;let k=1;mask=128;while(k<8&&!(h[sizeAt]&mask)){k++;mask>>=1}
            if(sizeAt+k>h.length)return null;
            let size=h[sizeAt]&(mask-1);for(let i=1;i<k;i++)size=size*256+h[sizeAt+i];
            return {id,sizeAt,data:sizeAt+k,size,end:sizeAt+k+size};
        }
        const header=element(0),seg=header&&element(header.end);
        if(!seg||seg.id!==0x18538067||seg.end<blob.size+11)return blob;
        let info;
        for(let i=seg.data;i<h.length;){
            const e=element(i);if(!e||e.id===0x114d9b74)return blob;
            if(e.id===0x1549a966){info=e;break}i=e.end;
        }
        if(!info||info.end>h.length)return blob;
        let scale=1e6;
        for(let i=info.data;i<info.end;){
            const e=element(i);if(!e||e.end>info.end||e.id===0x4489)return blob;
            if(e.id===0x2ad7b1){scale=0;for(let j=e.data;j<e.end;j++)scale=scale*256+h[j]}
            i=e.end;
        }
        const duration=new Uint8Array(11);duration.set([0x44,0x89,0x88]);new DataView(duration.buffer).setFloat64(3,seconds*1e9/scale);
        let value=info.size+11,n=1;while(value>=2**(7*n)-1)n++;
        const bytes=new Uint8Array(n);for(let j=n-1;j>=0;j--){bytes[j]=value%256;value=Math.floor(value/256)}bytes[0]|=1<<(8-n);
        return new Blob([blob.slice(0,info.sizeAt),bytes,blob.slice(info.data,info.end),duration,blob.slice(info.end)],{type:blob.type});
    }
    async function play(exporting){
        if(playback||locked)return;
        const run=playback={stop:false}, length=total(), from=exporting||cursor>=length?0:cursor;
        const c=$('fCanvas');let capture,sink,output,poster,failed,rec;
        stopped=false;if(exporting)lock(true);
        try{
            message('Preparing film…');
            const buffer=await getAudio();if(buffer)await context.resume();
            await Promise.all(project.shots.map(media));if(run.stop)return;
            await draw(from);if(run.stop)return;
            if(exporting){
                if(!window.MediaRecorder||!c.captureStream)throw Error('Use a browser with canvas video recording, such as Chrome or Edge.');
                const options=buffer?['video/webm;codecs=vp8,opus','video/webm','video/mp4']:['video/webm;codecs=vp8','video/webm','video/mp4'];
                const mimeType=options.find(t=>MediaRecorder.isTypeSupported(t));if(!mimeType)throw Error('No supported recording codec is available.');
                poster=await canvasBlob(c,'image/jpeg',.82);if(run.stop)return;
                capture=c.captureStream(24);
                if(buffer){sink=context.createMediaStreamDestination();sink.stream.getAudioTracks().forEach(t=>capture.addTrack(t))}
                rec=recording=new MediaRecorder(capture,{mimeType,videoBitsPerSecond:3000000});
                output=new Promise(resolve=>{
                    const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
                    rec.onstop=()=>resolve(new Blob(chunks,{type:rec.mimeType}));
                    rec.onerror=()=>{failed=Error('The video encoder stopped.');halt()};
                });rec.start(1000);
            }
            if(buffer && from<buffer.duration){
                voice=context.createBufferSource();voice.buffer=buffer;voice.connect(exporting?sink:context.destination);voice.start(0,from);
            }
            $('fPlay').textContent='Pause film';message(exporting?'Exporting · 0%':'Playing film');
            const begin=performance.now();
            await new Promise(resolve=>{
                run.done=resolve;
                async function step(){
                    if(run.stop){resolve();return}
                    const t=Math.min(length,from+(performance.now()-begin)/1000);
                    try{await draw(t,true)}catch(e){failed=e;resolve();return}
                    if(run.stop){resolve();return}
                    if(exporting){const pct=Math.floor(t/length*100);if(run.pct!==pct){run.pct=pct;message('Exporting · '+pct+'%')}}
                    if(t>=length)resolve();else frameID=requestAnimationFrame(step);
                }
                step();
            });
            if(rec?.state==='recording')rec.stop();
            const raw=output?await output:null;
            if(failed)throw failed;if(run.stop||stopped)return;
            if(!exporting){message('Preview complete.');return}
            if(!raw?.size)throw Error('The encoder returned an empty file.');
            const blob=await finalizeWebM(raw,length);
            lastExport={id:crypto.randomUUID(),time:Date.now(),name:project.title.trim()||'Untitled film',ratio:project.ratio,kind:'Film',prompt:project.shots.length+' scenes · '+length+'s',blob,poster};
            try{await records('put',lastExport);message('Export complete · '+clock(length)+'. Saved to Asset library.')}
            catch{message('Export complete. Download the film now; browser storage is full.')}
        }catch(e){message(e.message)}
        finally{
            if(playback===run)halt();
            if(rec?.state==='recording')rec.stop();
            capture?.getTracks().forEach(t=>t.stop());sink?.disconnect();
            if(exporting){recording=null;lock(false);if(visible)renderUI()}
        }
    }
    async function generate(){
        if(!hasServer||!connected){settings();return}
        const jobs=project.shots.filter(s=>s.job||!s.file);
        if(!jobs.length){message('All scenes have media.');return}
        if(jobs.some(s=>![5,10].includes(s.seconds)||!s.prompt.trim()))throw Error('Set each AI scene to 5 or 10 seconds and enter its direction. The two-minute template uses twelve 10s scenes.');
        const freshJobs=jobs.filter(s=>!s.job);
        if(!confirm('Use your Runway credits to create '+freshJobs.length+' clips ('+freshJobs.reduce((sum,s)=>sum+s.seconds,0)+' seconds total) and resume '+(jobs.length-freshJobs.length)+' submitted jobs?'))return;
        stopped=false;lock(true);
        try{
            for(const s of jobs){
                if(stopped)break;
                const sceneNo=project.shots.indexOf(s)+1;
                if(!s.job){const job=await api('generate',{mode:'video',ratio:project.ratio==='1:1'?'16:9':project.ratio,prompt:[project.brief,s.prompt].filter(Boolean).join('. '),duration:s.seconds});s.job=job.id;await draft(true)}
                for(let tries=0;tries<240&&!stopped;tries++){
                    const r=await api('task/'+encodeURIComponent(s.job));message('Scene '+sceneNo+' / '+project.shots.length+' · '+r.status);
                    if(r.status==='SUCCEEDED'){
                        const response=await fetch('/api/media/'+encodeURIComponent(s.job));if(!response.ok)throw Error('Could not fetch the clip. Resume to retry.');
                        setMedia(s,await response.blob(),'Generated clip '+sceneNo);await draft(true);break;
                    }
                    if(['FAILED','CANCELED','CANCELLED'].includes(r.status)){s.job=null;await draft(true);throw Error(r.failure||'Runway ended this task.')}
                    await pause(5000);
                }
                if(s.job&&!stopped)throw Error('Runway is still processing. Use Generate timeline clips to resume.');
            }
            message(stopped?'Queue stopped. Submitted jobs can be resumed.':'Timeline clips are ready to preview or export.');
        }finally{lock(false);renderUI()}
    }
    async function makeReel(review){
        if(!review&&(project.audio||project.shots.length>1||project.shots[0].file||project.shots[0].caption||project.title!=='Untitled film')&&!confirm('Replace the current timeline and narration with the new reel?'))return;
        const controller=reelController=new AbortController();
        lock(true);$('rAbort').hidden=false;$('rAbort').disabled=false;
        try{
            Reel.msg('Preparing your script…');
            const p=await Reel.plan(controller.signal);
            if(review){Reel.msg('Edit the spoken lines, then choose Create voiced reel.');return}
            const {clips,rate}=await Reel.synth(p.scenes.map(s=>s.line),controller.signal);
            const {durations,audio}=Reel.soundtrack(p,clips,rate);
            const shots=p.scenes.map((s,i)=>({...shot(0,durations[i]),move:'Locked off',board:{...s,series:p.series}}));
            for(const id of cache.keys())drop(id);
            project={title:p.title,ratio:'9:16',brief:Reel.state.prompt,shots,audio};selected=0;cursor=0;audioBuffer=null;lastExport=null;
            save();Reel.msg('Ready · '+shots.length+' scenes · '+total()+'s. Play the film or export it with narration.');message('Malayalam narration and timed scenes are ready.');
            Reel.state.draft=null;
        }catch(e){Reel.msg(controller.signal.aborted?'Generation cancelled.':e.message)}
        finally{reelController=null;lock(false);renderUI()}
    }
    async function action(op,index){
        if(op==='cancel'){reelController?.abort();stopped=true;halt();if(recording?.state==='recording')recording.stop();message('Stopped. Your timeline is saved.');return}
        if(locked)return;
        if(op==='play'){if(playback){halt();message('Preview paused.')}else await play(false);return}
        halt();
        switch(op){
            case 'reel-script':case 'reel-create':await makeReel(op==='reel-script');return;
            case 'select':selected=index;cursor=startOf(index);renderUI();return;
            case 'add':{
                const left=round(limit-total());if(left<1){message('Shorten a scene to make room. The limit is 120 seconds.');return}
                project.shots.splice(++selected,0,shot(project.shots.length%scenes.length,Math.min(left,5)));break;
            }
            case 'left':case 'right':{
                const to=selected+(op==='left'?-1:1);if(to<0||to>=project.shots.length)return;
                [project.shots[to],project.shots[selected]]=[project.shots[selected],project.shots[to]];selected=to;break;
            }
            case 'remove':if(project.shots.length===1){message('Keep at least one scene.');return}drop(project.shots[selected].id);project.shots.splice(selected,1);selected=Math.min(selected,project.shots.length-1);break;
            case 'assets':await pickAsset();return;
            case 'fit':await fit();return;
            case 'unvoice':project.audio=null;audioBuffer=null;break;
            case 'ai':await generate();return;
            case 'export':await play(true);return;
            case 'download':if(lastExport)download(lastExport);return;
            default:return;
        }
        edited();
    }
    document.addEventListener('visibilitychange',()=>{
        if(document.hidden&&visible&&playback){halt();message('Playback stopped because the tab was hidden. Keep the tab visible during export.')}
    });
    return {open,leave,get locked(){return locked}};
})();
