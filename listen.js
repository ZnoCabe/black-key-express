const $=id=>document.getElementById(id),song=$('song'),ctx=new AudioContext({sampleRate:48000}),canvas=$('wave'),pen=canvas.getContext('2d')
function button(id,name,fn){let el=document.createElement('button');el.textContent=name;el.onclick=fn;$(id).append(el);return el}
function mark(id,n){[...$(id).children].forEach((el,i)=>{el.classList.toggle('on',i===n);el.setAttribute('aria-pressed',i===n)})}
for(const [name,bar] of Object.entries({'开场':1,'主题':9,'Breakcore':33,'Hi-tech':65,'Build':81,'Hardcore':89,'Reply':93,'再现':105}))
 button('jump',name,()=>{song.currentTime=(bar-1)*1.25;song.play()})
for(const [file,no,name] of [['intro','A','和弦初稿'],['top','B','最高音修订'],['piano','C','全曲钢琴'],[2,'02','碎核重音'],[3,'03','电音初排'],[7,'07','跟随和弦'],[8,'08','分支回填'],[9,'09','长音与抽吸'],[18,'18','应答句分层']]){
 let a=document.createElement('a');a.href='studio/'+file+'.html';a.innerHTML='<b>'+no+'</b>'+name;$('links').append(a)
}
let scheduled=0,group=0,rev=0,buf=[],nodes=[],idx=0,pos=0,zero=0,loop=false,part=0,amp=[]
const time=()=>nodes.length&&ctx.currentTime>=scheduled?(loop?part*5+((ctx.currentTime-zero-part*5)%5+5)%5:Math.min(20,ctx.currentTime-zero)):pos
function stop(){pos=time();for(let [s,g] of nodes){s.stop();s.disconnect();g.disconnect()}nodes=[];$('play').textContent='▶ 播放'}
function run(){
 if(!buf.length)return
 song.pause();ctx.resume();if(pos>=20)pos=0
 let start=ctx.currentTime+.018;scheduled=start;zero=start-pos
 nodes=buf.map((b,i)=>{let s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;g.gain.value=i===idx?1:0;s.connect(g).connect(ctx.destination);s.loop=loop;s.loopStart=part*5;s.loopEnd=part*5+5;s.start(start,pos);return [s,g]})
 $('play').textContent='Ⅱ 暂停'
}
function seek(t){let on=nodes.length;stop();pos=Math.max(0,Math.min(t,19.999));part=Math.floor(pos/5);if(on)run()}
function choose(i){idx=i;mark('mix',i);nodes.forEach(([,g],j)=>g.gain.setTargetAtTime(j===idx?1:0,ctx.currentTime,.006))}
async function load(i){
 let token=++rev;stop();song.pause();group=i;idx=pos=part=0;buf=[];amp=[];loop=false;mark('groups',i);$('loop').classList.remove('on')
 let [name,info,guide,bar,tracks]=sets[i]
 $('title').textContent=name;$('meta').textContent=info;$('guide').textContent=guide
 $('mix').replaceChildren();$('beats').replaceChildren();$('play').disabled=true;$('play').textContent='载入中'
 tracks.forEach(([label],k)=>button('mix',label,()=>choose(k)));choose(0)
 for(let k=0;k<4;k++)button('beats',(bar+4*k)+'–'+(bar+4*k+3),()=>seek(k*5))
 try{
 let result=await Promise.all(tracks.map(([,data])=>ctx.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)))
 if(token!==rev)return
 buf=result
 amp=result.map(b=>{let a=b.getChannelData(0),peaks=[];for(let k=0;k<400;k++){let peak=0;for(let j=k*2400;j<(k+1)*2400;j+=5)peak=Math.max(peak,Math.abs(a[j]||0));peaks.push(peak)}return peaks})
 $('play').disabled=false;$('play').textContent='▶ 播放'
 }catch(e){$('guide').textContent='音频解码失败，请用新版浏览器打开。';console.error(e)}
}
$('play').onclick=()=>nodes.length?stop():run()
song.onplay=stop
$('back').onclick=()=>seek(0)
$('loop').onclick=()=>{let on=nodes.length;stop();loop=!loop;part=Math.min(3,Math.floor(pos/5));$('loop').classList.toggle('on',loop);if(on)run()}
canvas.onclick=e=>seek(e.offsetX/canvas.clientWidth*20)
sets.forEach(([name],i)=>button('groups','0'+(i+1)+'　'+name,()=>load(i)))
function draw(){
 let t=Math.max(0,time());if(t>=20&&nodes.length)stop()
 let block=Math.min(3,Math.floor(t/5))
 if(!loop)part=block
 if(!$('beats').children[block].classList.contains('on'))mark('beats',block)
 pen.clearRect(0,0,1600,210)
 if(loop){pen.fillStyle='#383444';pen.fillRect(400*part,0,400,210)}
 for(let k=0;k<400;k++){let h=2+Math.min(98,(amp[idx]?.[k]||0)*100);pen.fillStyle=k/20<t?'#ddfc94':'#b19dda';pen.fillRect(k*4,105-h,3,2*h)}
 pen.fillStyle='white';pen.fillRect(t*80,0,3,210)
 $('clock').textContent='BAR '+(sets[group][3]+Math.min(15,Math.floor(t/1.25)))+'　'+t.toFixed(1)+' / 20 s'
 requestAnimationFrame(draw)
}
const special={ripple:2,colour:3}
load(special[location.hash.slice(1)]??0);draw()
if(location.hash.slice(1) in special)$('lab').scrollIntoView()
