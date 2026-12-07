'use strict';

const Reel = (() => {
    const example = 'CMA Inter Day 16 – absorption costing PIT challenge. Explain in Malayalam, give four choices and reveal the working.';
    const state = {prompt:example, mode:'lesson', voice:'arjun', pace:'1.04', key:'', draft:null, status:''};
    const lesson = (tag,title,rows,line) => ({tag,title,rows,line});
    function worked(prompt){
        let subject, hook, question, facts, choices, ask, pit, working, answer, rule;
        if(/absorption|inventory profit|അബ്സോർപ്ഷൻ|അബ്സോർപ്ഷന്|അബ്സോർപ്|അബ്സോർഷ|അബ്സോപ്ഷ/i.test(prompt)){
            subject='Absorption costing';
            hook=['Can stock change profit?','Same sales. Different profit.','വിൽപ്പന മാറിയിട്ടില്ല. എന്നിട്ടും ലാഭം കൂടുമോ? സ്റ്റോക്കിൽ ഒളിഞ്ഞിരിക്കുന്ന ചെലവ് നോക്കാം.'];
            question='Find absorption profit';
            facts=['Marginal profit  ₹90,000','Stock increase  1,000 units','Fixed overhead absorbed  ₹20 per unit'];
            ask='മാർജിനൽ കോസ്റ്റിങ്ങിൽ ലാഭം തൊണ്ണൂറായിരം രൂപ. സ്റ്റോക്ക് ആയിരം യൂണിറ്റ് കൂടി. ഓരോ യൂണിറ്റിലും ഇരുപത് രൂപ സ്ഥിര ഉൽപ്പാദനച്ചെലവുണ്ട്. മറ്റു വ്യത്യാസങ്ങളില്ല. അബ്സോർപ്ഷൻ കോസ്റ്റിങ്ങിലെ ലാഭം എത്ര?';
            choices=['₹70,000','₹90,000','₹1,10,000','₹1,30,000'];
            pit=['Which way does it go?','Stock goes up → part of fixed cost stays in stock','സ്റ്റോക്ക് കൂടുമ്പോൾ ചെലവ് മുഴുവൻ ഈ കാലയളവിലെ വിൽപ്പനയ്ക്ക് വരില്ല. അതുകൊണ്ട് തുക കുറച്ചാൽ തെറ്റും.'];
            working=['Follow the stock','1,000 × ₹20 = ₹20,000','₹90,000 + ₹20,000','ആയിരം യൂണിറ്റിന് ഇരുപത് രൂപ വീതം. ഇരുപതിനായിരം രൂപ സ്റ്റോക്കിൽ ബാക്കി നിൽക്കുന്നു. അത് മാർജിനൽ ലാഭത്തോട് കൂട്ടാം.'];
            answer=['C  /  ₹1,10,000','ഒരു ലക്ഷത്തി പതിനായിരം രൂപ. ശരിയുത്തരം സി.'];rule=['Inventory rises','Absorption profit rises relative to marginal profit','ഓർക്കൂ. യൂണിറ്റിലെ സ്ഥിരച്ചെലവ് ഒരേ നിരക്കിൽ ആണെങ്കിൽ, സ്റ്റോക്ക് കൂടുമ്പോൾ അബ്സോർപ്ഷൻ ലാഭം മാർജിനൽ ലാഭത്തെക്കാൾ കൂടും.'];
        }else if(/break[ -]?even|ബ്രേക്ക്|ബ്രേക്കീവൻ/i.test(prompt)){
            subject='Break-even';hook=['How many must you sell?','Every unit brings in ₹120.','ഒരു യൂണിറ്റ് വിറ്റാൽ നൂറ്റിയിരുപത് രൂപ കിട്ടും. അതെല്ലാം സ്ഥിരച്ചെലവ് തീർക്കാൻ ഉപയോഗിക്കാമോ?'];
            question='Find break-even units';facts=['Selling price  ₹120','Variable cost  ₹80 per unit','Fixed cost  ₹60,000'];
            ask='വിൽപ്പന വില നൂറ്റിയിരുപത് രൂപ. യൂണിറ്റിന് മാറുന്ന ചെലവ് എൺപത് രൂപ. സ്ഥിരച്ചെലവ് അറുപതിനായിരം രൂപ. നഷ്ടവും ലാഭവും ഇല്ലാത്ത നിലയിലെത്താൻ എത്ര യൂണിറ്റ് വിൽക്കണം?';
            choices=['500 units','750 units','1,500 units','2,000 units'];
            pit=['Sales ≠ contribution','Cover variable cost first','മുഴുവൻ വിൽപ്പന വില കൊണ്ടും ഹരിക്കരുത്. മാറുന്ന ചെലവ് കഴിഞ്ഞുള്ള തുകയാണ് സ്ഥിരച്ചെലവ് തീർക്കുന്നത്.'];
            working=['Find the contribution','₹120 − ₹80 = ₹40','₹60,000 ÷ ₹40 = 1,500','ഒരു യൂണിറ്റിന്റെ കോൺട്രിബ്യൂഷൻ നാൽപ്പത് രൂപ. അറുപതിനായിരം രൂപയെ നാൽപ്പത് കൊണ്ട് ഹരിച്ചാൽ ആയിരത്തി അഞ്ഞൂറ് യൂണിറ്റ് കിട്ടും.'];
            answer=['C  /  1,500 units','ശരിയുത്തരം സി. ആയിരത്തി അഞ്ഞൂറ് യൂണിറ്റ്.'];rule=['Remember the denominator','Fixed cost ÷ unit contribution','യൂണിറ്റിൽ ഉത്തരം വേണമെങ്കിൽ സ്ഥിരച്ചെലവിനെ ഒരു യൂണിറ്റിന്റെ കോൺട്രിബ്യൂഷൻ കൊണ്ട് ഹരിക്കൂ.'];
        }else if(/variance|വേരിയൻസ്|വേരിയന്‍സ്/i.test(prompt)){
            subject='Material price variance';hook=['Favourable or adverse?','Start with what you actually paid.','ഒരു കിലോ വാങ്ങിയപ്പോൾ രണ്ട് രൂപ ലാഭിച്ചു. വിലയിലെ വ്യത്യാസം എങ്ങനെ കണക്കാക്കും?'];
            question='Find the price variance';facts=['Standard price  ₹12 / kg','Actual price  ₹10 / kg','Actual quantity purchased  100 kg'];
            ask='ഒരു കിലോയുടെ സ്റ്റാൻഡേർഡ് വില പന്ത്രണ്ട് രൂപ. നൂറ് കിലോ വാങ്ങിയത് കിലോയ്ക്ക് പത്ത് രൂപയ്ക്കാണ്. വാങ്ങുന്ന ഘട്ടത്തിലെ മെറ്റീരിയൽ പ്രൈസ് വേരിയൻസ് എത്ര?';
            choices=['₹200 favourable','₹200 adverse','₹100 favourable','₹20 adverse'];
            pit=['Check the direction','Actual price < standard price','വില കുറഞ്ഞാൽ പണം ലാഭിക്കുന്നു. അതിനാൽ ഉത്തരം പ്രതികൂലമായ വ്യത്യാസം ആകില്ല.'];
            working=['Price difference × quantity','₹12 − ₹10 = ₹2 saved per kg','₹2 × 100 kg = ₹200','ഒരു കിലോയിൽ രണ്ട് രൂപ ലാഭിച്ചു. നൂറ് കിലോയിൽ ആകെ ലാഭം ഇരുനൂറ് രൂപ.'];
            answer=['A  /  ₹200 favourable','ശരിയുത്തരം എ. ഇരുനൂറ് രൂപ അനുകൂല വ്യത്യാസം.'];rule=['Use actual quantity purchased','(Standard price − actual price) × actual quantity','വാങ്ങുമ്പോൾ വില വ്യത്യാസം കണക്കാക്കാൻ യഥാർത്ഥത്തിൽ വാങ്ങിയ അളവ് ഉപയോഗിക്കണം.'];
        }else if(/contribution|കോൺട്രിബ്യൂഷ|കോണ്ട്രിബ്യൂഷ/i.test(prompt)){
            subject='Unit contribution';hook=['Is it all profit?','A customer pays ₹500.','ഒരു ഉപഭോക്താവ് അഞ്ഞൂറു രൂപ കൊടുത്തു. ആ തുക മുഴുവനും ലാഭമാണോ?'];
            question='Find unit contribution';facts=['Selling price  ₹500 per unit','Variable cost  ₹300 per unit','Fixed cost per period  ₹8,000'];
            ask='വിൽപ്പന വില അഞ്ഞൂറ് രൂപ. യൂണിറ്റിന് മാറുന്ന ചെലവ് മുന്നൂറ് രൂപ. കാലയളവിലെ സ്ഥിരച്ചെലവ് എണ്ണായിരം രൂപ. ഒരു യൂണിറ്റിന്റെ കോൺട്രിബ്യൂഷൻ എത്ര?';
            choices=['₹800','₹200','₹500','₹300'];
            pit=['Fixed cost comes later','Contribution is measured before fixed costs','ആദ്യം സ്ഥിരച്ചെലവ് കുറയ്ക്കാൻ നോക്കിയോ? കോൺട്രിബ്യൂഷൻ കണ്ടുപിടിക്കുമ്പോൾ അത് കുറയ്ക്കേണ്ടതില്ല.'];
            working=['Sales less variable cost','₹500 − ₹300','₹200 per unit','അഞ്ഞൂറിൽ നിന്ന് മുന്നൂറ് കുറയ്ക്കാം. ബാക്കിയുള്ള ഇരുനൂറ് രൂപ സ്ഥിരച്ചെലവ് തീർക്കാൻ സഹായിക്കും.'];
            answer=['B  /  ₹200','ശരിയുത്തരം ബി. യൂണിറ്റിന് ഇരുനൂറ് രൂപ.'];rule=['Contribution comes first','Contribution − total fixed cost = profit','മൊത്തം കോൺട്രിബ്യൂഷനിൽ നിന്ന് സ്ഥിരച്ചെലവ് കുറച്ചാലാണ് ലാഭം കിട്ടുന്നത്.'];
        }else{throw Error('For a new topic choose “AI topic planner”, or select “My Malayalam script” and paste your narration. Worked lessons cover absorption costing, contribution, break-even and material price variance.')}
        const day=prompt.match(/(?:day|ദിവസം)\s*[-:#]?\s*(\d{1,3})/i)?.[1];
        return {title:subject,series:[(prompt.match(/\b(CMA(?:\s+(?:Inter|India|US))?|ACCA|CA Inter)\b/i)?.[0]||'Study').toUpperCase(),day?'DAY '+day:'CHALLENGE'].join('   /   '),scenes:[
            lesson('Hook',hook[0],[hook[1]],hook[2]),lesson('Question',question,facts,ask),
            lesson('Your turn','Pick your answer',choices,'നാല് ഓപ്ഷനുകൾ നോക്കൂ. നിങ്ങളുടെ ഉത്തരം മനസ്സിൽ കുറിക്കൂ.'),
            lesson('Pit stop',pit[0],[pit[1]],pit[2]),lesson('Work it out',working[0],working.slice(1,3),working[3]),
            lesson('Answer',answer[0],[],answer[1]),lesson('Remember',rule[0],[rule[1]],rule[2])
        ]};
    }
    function fromScript(input){
        const lines=input.split(/\n+/).map(x=>x.trim()).filter(Boolean);
        if(lines.length>16)throw Error('Use up to 16 scenes. Put one scene on each line.');
        const scenes=lines.map((line,i)=>{
            let [title, ...rest]=line.split('|').map(x=>x.trim());
            const voice=rest.length?rest.join(' '):title;
            if(!/[\u0d00-\u0d7f]/.test(voice))throw Error('Write the spoken text for scene '+(i+1)+' in Malayalam script.');
            if(voice.length>650)throw Error('Split scene '+(i+1)+' into shorter lines.');
            return lesson('Scene '+(i+1),rest.length?title:voice.split(/[.!?।]/)[0].split(/\s+/).slice(0,7).join(' '),[],voice);
        });
        return {title:scenes[0].title.slice(0,80),series:'MALAYALAM   /   EXPLAINER',scenes};
    }
    async function aiPlan(prompt,signal){
        if(!state.key.trim())throw Error('Enter your Gemini API key for the AI topic planner.');
        const api='https://generativelanguage.googleapis.com/v1beta/';
        const headers={'x-goog-api-key':state.key.trim(),'Content-Type':'application/json'};
        const names=await fetch(api+'models?pageSize=100',{headers,signal});
        if(!names.ok)throw Error('Gemini could not list models ('+names.status+'). Check your key and quota.');
        const list=(await names.json()).models||[];
        const candidates=list.filter(m=>m.supportedGenerationMethods?.includes('generateContent')&&/^models\/gemini-[\d.]+-flash(?:-lite)?$/.test(m.name));
        candidates.sort((a,b)=>b.name.localeCompare(a.name,undefined,{numeric:true}));
        const model=candidates.find(m=>!m.name.endsWith('-lite'))||candidates[0];
        if(!model)throw Error('This key has no supported Gemini Flash text model.');
        const rules='Create an original portrait educational challenge from the brief. Return JSON {title,series,scenes:[{tag,title,rows,line}]}. Use 4 to 8 scenes. Each title <= 45 characters, rows short, at most 4. Include a hook, question/options if relevant, trap, worked example, answer, recap. Tag a multiple-choice thinking pause "Your turn". Speak in natural conversational Malayalam script in line, 80 to 135 spoken words TOTAL; spell numbers naturally. Keep screen labels clear, short and accurate. Follow requested topic and duration up to 120 seconds. Do not claim official past exam provenance.';
        const res=await fetch(api+model.name+':generateContent',{method:'POST',headers,signal,body:JSON.stringify({systemInstruction:{parts:[{text:rules}]},contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}})});
        if(!res.ok)throw Error('Gemini could not generate a script ('+res.status+'). Check your key and quota.');
        const result=await res.json(),parts=result.candidates?.[0]?.content?.parts||[];
        let p;try{p=JSON.parse(parts.filter(v=>!v.thought).map(v=>v.text).join(''))}catch{throw Error('Gemini returned an incomplete script. Retry or use My Malayalam script.')}
        if(!Array.isArray(p.scenes)||p.scenes.length<2||p.scenes.length>12)throw Error('The script needs 2–12 scenes. Try again.');
        return {title:String(p.title||'Malayalam reel').slice(0,80),series:String(p.series||'STUDY REEL').slice(0,45),scenes:p.scenes.map((s,i)=>{
            if(typeof s.line!=='string'||!/[\u0d00-\u0d7f]/.test(s.line)||s.line.length>650)throw Error('Invalid Malayalam narration in scene '+(i+1)+'. Try again.');
            return lesson(String(s.tag||'Scene').slice(0,24),String(s.title||'').slice(0,78),Array.isArray(s.rows)?s.rows.slice(0,4).map(x=>String(x).slice(0,98)):[],s.line);
        })};
    }
    function panel(){
        const choice=(v,t,current)=>'<option value="'+v+'" '+(v===current?'selected':'')+'>'+t+'</option>';
        return '<section class="reelPanel"><div class="reelTop"><div><h2>Malayalam reel maker</h2><p>Turn a topic into a narrated challenge, with a thinking pause and a worked answer.</p></div><span>9:16 · up to 2 min</span></div><label class="field">Script source<select id="rMode">'+choice('lesson','Worked lesson',state.mode)+choice('script','My Malayalam script',state.mode)+choice('ai','AI topic planner · Gemini',state.mode)+'</select></label><div id="rKeyBox" '+(state.mode==='ai'?'':'hidden')+'><label class="field">Gemini API key<input type="password" id="rKey" autocomplete="off"></label><p class="hint">This mode sends the brief to Google using your key and quota. The key stays in this tab.</p></div><label class="field"><span id="rLabel">'+label()+'</span><textarea id="rPrompt" rows="3" maxlength="6500">'+escapeHTML(state.prompt)+'</textarea></label><p class="hint" id="rHint">'+hint()+'</p><div class="reelControls"><label class="field">Malayalam voice<select id="rVoice">'+choice('arjun','Arjun',state.voice)+choice('meera','Meera',state.voice)+'</select></label><label class="field">Delivery<select id="rPace">'+choice('0.92','Measured',state.pace)+choice('1.04','Conversational',state.pace)+choice('1.18','Brisk',state.pace)+'</select></label><button type="button" class="btn primary" data-f="reel-create">Create voiced reel</button><button type="button" class="btn" data-f="reel-script">Review script</button><button type="button" class="btn" id="rAbort" data-f="cancel" hidden>Cancel</button></div><div id="rDraft"></div><p class="hint voiceNote">First use downloads the selected voice. Narration is created on this device.</p><p role="status" class="hint reelStatus" id="rStatus">'+escapeHTML(state.status)+'</p></section>';
    }
    function label(){return state.mode==='script'?'On-screen title | Malayalam narration, one scene per line':'Reel prompt'}
    function hint(){return state.mode==='lesson'?'Choose absorption costing, break-even, contribution or material price variance. Each uses a built-in worked example.':state.mode==='script'?'Use a vertical bar to separate the title and spoken words. Malayalam text alone also works.':'Describe your topic, audience, length and the point you want the viewer to remember.'}
    function msg(s){state.status=s;if($('rStatus'))$('rStatus').textContent=s}
    function bind(){
        $('rKey').value=state.key;
        const refresh=()=>{const box=$('rDraft');box.replaceChildren();if(!state.draft)return;
            const details=document.createElement('details');details.open=true;const sum=document.createElement('summary');sum.textContent='Review narration · '+state.draft.scenes.length+' scenes';details.append(sum);
            state.draft.scenes.forEach((s,i)=>{const wrap=document.createElement('label');wrap.className='field';wrap.textContent=(i+1)+'. '+s.title;const area=document.createElement('textarea');area.rows=2;area.maxLength=650;area.value=s.line;area.oninput=()=>s.line=area.value;wrap.append(area);details.append(wrap)});box.append(details)};
        $('rPrompt').oninput=e=>{state.prompt=e.target.value;state.draft=null;refresh();msg('')};
        $('rMode').onchange=e=>{state.mode=e.target.value;state.draft=null;$('rLabel').textContent=label();$('rHint').textContent=hint();$('rKeyBox').hidden=state.mode!=='ai';
            if(state.mode==='script'&&state.prompt===example)state.prompt='';if(state.mode==='lesson'&&!state.prompt.trim())state.prompt=example;
            $('rPrompt').value=state.prompt;refresh();msg('')};
        $('rVoice').onchange=e=>state.voice=e.target.value;$('rPace').onchange=e=>state.pace=e.target.value;$('rKey').oninput=e=>state.key=e.target.value;
        refresh();
    }
    async function plan(signal){
        if(state.draft)return state.draft;
        if(!state.prompt.trim())throw Error('Enter a topic or Malayalam script first.');
        state.draft=state.mode==='lesson'?worked(state.prompt):state.mode==='script'?fromScript(state.prompt):await aiPlan(state.prompt,signal);
        return state.draft;
    }
    function synth(lines,signal){
        if(lines.some(x=>!x.trim()))throw Error('Fill in the narration for every scene.');
        return new Promise((resolve,reject)=>{
            const w=new Worker('voice-worker.js');let timer;
            const finish=(err,result)=>{clearTimeout(timer);w.terminate();signal.removeEventListener('abort',abort);err?reject(err):resolve(result)};
            const abort=()=>finish(Error('Generation cancelled.'));signal.addEventListener('abort',abort,{once:true});
            const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>finish(Error('Voice generation timed out. Retry with a shorter script and check your connection.')),300000)};reset();
            w.onmessage=({data})=>{reset();if(data.error)finish(Error(data.error));else if(data.clips)finish(null,data);else msg(data.message)};
            w.onerror=e=>finish(Error(e.message||'The voice engine could not start.'));w.postMessage({lines,voice:state.voice,pace:+state.pace});
        });
    }
    function soundtrack(plan,clips,rate){
        const durations=clips.map((c,i)=>Math.max(1,Math.ceil(10*(c.length/rate+(plan.scenes[i].tag.toLowerCase()==='your turn'?3:.35)))/10));
        const counts=durations.map(s=>Math.round(s*rate)),samples=counts.reduce((a,b)=>a+b,0);
        if(samples>rate*120)throw Error('This reel needs '+Math.ceil(samples/rate)+' seconds. Choose a faster delivery or shorten the narration to fit 120 seconds.');
        const buffer=new ArrayBuffer(44+samples*2),d=new DataView(buffer);const str=(n,s)=>[...s].forEach((c,i)=>d.setUint8(n+i,c.charCodeAt(0)));
        str(0,'RIFF');d.setUint32(4,buffer.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,rate,true);d.setUint32(28,rate*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);str(36,'data');d.setUint32(40,samples*2,true);
        let pos=0;clips.forEach((clip,i)=>{for(let j=0;j<clip.length;j++)d.setInt16(44+(pos+j)*2,Math.max(-1,Math.min(1,clip[j]))*32767,true);pos+=counts[i]});
        return {durations,audio:new File([buffer],'Malayalam – '+state.voice+'.wav',{type:'audio/wav'})};
    }
    return {panel,bind,msg,plan,synth,soundtrack,state};
})();

function drawLessonBoard(ctx,w,h,shot,i,n,elapsed){
    const b=shot.board;
    const scale=Math.min(w/720,h/920);
    const W=w/scale,H=h/scale,L=Math.max(46,(W-750)/2),R=W-L,area=R-L;
    const mint='#c4ff63', pale='#eefff0', muted='#9ebaa6', warm='#ffd789';
    const accent=b.tag.toLowerCase()==='pit stop'?warm:mint;
    const font='system-ui,"Noto Sans Malayalam","Nirmala UI",sans-serif';
    function lines(value,size,max,weight){
        ctx.font=weight+' '+size+'px '+font;const all=[];let line='';
        for(const word of value.split(/\s+/)){const next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>max){all.push(line);line=word}else line=next}all.push(line);return all;
    }
    function write(value,x,y,width,size,maxLines,color,weight=650){
        let parts=lines(value,size,width,weight);
        while(size>17&&parts.length>maxLines){size-=2;parts=lines(value,size,width,weight)}
        ctx.fillStyle=color;ctx.textBaseline='top';parts.forEach((t,j)=>ctx.fillText(t,x,y+j*size*1.32,width));return parts.length*size*1.32;
    }
    ctx.save();ctx.scale(scale,scale);ctx.textAlign='left';ctx.textBaseline='top';
    const g=ctx.createLinearGradient(0,0,W*.8,H);g.addColorStop(0,'#183c2c');g.addColorStop(.52,'#0b231b');g.addColorStop(1,'#071611');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.lineWidth=1;ctx.strokeStyle='rgba(169,227,175,.065)';ctx.beginPath();
    for(let x=0;x<W;x+=52){ctx.moveTo(x,0);ctx.lineTo(x,H)}for(let y=0;y<H;y+=52){ctx.moveTo(0,y);ctx.lineTo(W,y)}ctx.stroke();
    write(b.series,L,H*.085,area*.8,22,2,muted,650);
    ctx.fillStyle=mint;ctx.fillRect(L,H*.15,area*(i+Math.min(1,elapsed/shot.seconds))/n,4);ctx.fillStyle='#58735c';ctx.fillRect(L+area*(i+Math.min(1,elapsed/shot.seconds))/n,H*.15,area*(1-(i+Math.min(1,elapsed/shot.seconds))/n),2);
    const y=H*.235;write(b.tag.toUpperCase(),L,y,area,23,1,accent,800);
    const titleH=write(b.title,L,y+50,area,(b.rows.length>2?65:78),3,pale,790);
    const top=Math.max(y+titleH+86,H*.46),gap=12;
    const rowH=Math.min(95,(H*.82-top-gap*Math.max(0,b.rows.length-1))/Math.max(1,b.rows.length));
    const isQuiz=b.tag.toLowerCase()==='your turn';
    b.rows.forEach((v,j)=>{
        const ry=top+j*(rowH+gap),reveal=Math.max(.24,Math.min(1,(elapsed+.22-j*.16)*2.8));
        ctx.save();ctx.globalAlpha=reveal;ctx.fillStyle=isQuiz?'#183a2a':'#153123';ctx.fillRect(L,ry,area,rowH);ctx.fillStyle=accent;ctx.fillRect(L,ry,4,rowH);
        if(isQuiz)write(String.fromCharCode(65+j),L+20,ry+rowH*.25,42,27,1,accent,800);
        const inset=isQuiz?76:23;write(v,L+inset,ry+rowH*.19,area-inset-12,Math.min(33,Math.max(19,rowH*.37)),2,pale);ctx.restore();
    });
    const tag=b.tag.toLowerCase();
    if(tag==='hook'||tag==='work it out'||tag==='remember'){
        const bandTop=top+b.rows.length*(rowH+gap)+32,bandBottom=H*.835;
        if(bandBottom-bandTop>58){
            const span=Math.min(area*.82,490),steps=tag==='remember'?3:8;
            const progress=Math.min(1,.12+elapsed/1.55),barW=span/steps;
            for(let k=0;k<steps;k++){
                const height=(bandBottom-bandTop)*(.18+.78*(k+1)/steps);
                const on=Math.min(1,Math.max(0,progress*steps-k));
                ctx.fillStyle='#254734';ctx.fillRect(L+k*barW,bandBottom-height,barW-7,height);
                ctx.fillStyle=tag==='work it out'?'#83c8a0':'#93bc68';ctx.fillRect(L+k*barW,bandBottom-height*on,barW-7,height*on);
            }
        }
    }
    if(!b.rows.length&&tag==='answer'){ctx.lineWidth=5;ctx.strokeStyle=accent;const cy=H*.63;ctx.beginPath();ctx.arc(L+54,cy,47,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,.18+elapsed),false);ctx.stroke();ctx.beginPath();ctx.moveTo(L+29,cy);ctx.lineTo(L+48,cy+19);ctx.lineTo(L+80,cy-20);ctx.stroke()}
    if(isQuiz&&shot.seconds-elapsed<=3.05)write('THINK   '+Math.max(1,Math.ceil(shot.seconds-elapsed)),L,H*.845,area,25,1,accent);
    ctx.fillStyle='#809e87';ctx.fillRect(L,H*.9,area,1);
    write('KINETIC ROOM',L,H*.918,area*.55,18,1,muted);ctx.textAlign='right';ctx.fillText(String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0'),R,H*.918);
    ctx.restore();
}
