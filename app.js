'use strict';
{
const $=i=>document.getElementById(i),view=$('view');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const ko=t=>`<span lang="ko">${esc(t)}</span>`;

// ---- Ngày (giờ địa phương, dạng YYYY-MM-DD) ----
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day=s=>{const[y,m,d]=s.split('-');return new Date(+y,m-1,+d)};
const today=()=>ymd(new Date());
const plus=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return ymd(d)};
const WD=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
const nice=s=>{const d=day(s);return`${WD[d.getDay()]}, ${d.getDate()}/${d.getMonth()+1}`};

// ---- Lưu trữ ----
const KEY='hoc1',BLANK={v:1,min:25,off:[0],skip:{},done:{},pin:null,srs:{},err:{},own:{},del:[],mine:[],vid:{},note:{},log:{},remind:'20:30'};
let S=structuredClone(BLANK),stored=true;
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const load=x=>{const r=structuredClone(BLANK);if(!isObj(x))return r;for(const k in BLANK)if(k in x&&(BLANK[k]===null||(Array.isArray(BLANK[k])?Array.isArray(x[k]):typeof x[k]===typeof BLANK[k])))r[k]=x[k];if(!Array.isArray(r.pin?.ids))r.pin=null;return r};
try{S=load(JSON.parse(localStorage.getItem(KEY)))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{stored=false}};
try{navigator.storage?.persist?.()}catch{}

// ---- Từ vựng ----
const base=new Map(THEMES.flatMap((t,i)=>t.words.map(w=>[w.ko,{...w,t:i}])));
const word=k=>S.own[k]?{t:base.get(k)?.t??-1,...S.own[k],ko:k}:base.get(k);
const words=()=>[...new Set([...base.keys(),...Object.keys(S.own)])].filter(k=>!S.del.includes(k)).map(word);
const INT=[1,3,7,14,30];
const grade=(k,ok)=>{const s=S.srs[k],t=today();if(ok&&s&&s.due>t)return;const l=ok?(s?Math.min(s.l+1,4):0):0;S.srs[k]={l,due:plus(t,INT[l])};S.log[t]=1;save()};
const due=(d=today())=>words().filter(w=>S.srs[w.ko]&&(d===today()?S.srs[w.ko].due<=d:S.srs[w.ko].due===d));

// ---- Chương trình và xếp lịch ----
const TASKS=LESSONS.flatMap(l=>[{id:l.id+'h',k:'c',min:10,name:'Học: '+l.name,sub:'Xem video, nghe và đọc theo',go:['les',l.id]},...(l.fin?[{id:'c5g',k:'c',min:10,name:'Ghép 10 âm tiết có patchim',sub:'Tự ghép rồi đọc to',go:['les','ghep']}]:[{id:l.id+'v',k:'c',min:10,name:'Tập viết: '+l.name,sub:'Viết theo thứ tự nét',go:['write',l.id]}]),{id:l.id+'t',k:'c',min:5,name:'Kiểm tra: '+l.name,sub:'10 câu, đạt từ 7 câu',go:['ltest',l.id]}])
.concat(THEMES.flatMap((t,i)=>[{id:`w${i}a`,k:'w',min:15,name:`5 từ mới: ${t.name}`,sub:t.words.slice(0,5).map(w=>w.ko).join(', '),go:['learn',i,0]},{id:`w${i}b`,k:'w',min:15,name:`5 từ tiếp theo: ${t.name}`,sub:t.words.slice(5).map(w=>w.ko).join(', '),go:['learn',i,5]},{id:`w${i}t`,k:'w',min:10,name:`Kiểm tra từ: ${t.name}`,sub:'10 câu, đạt từ 7 câu',go:['wtest',i,10]},...(GRAMMAR[i]?[{id:GRAMMAR[i].id+'h',k:'g',min:15,name:'Ngữ pháp: '+GRAMMAR[i].name,sub:GRAMMAR[i].pat,go:['gram',GRAMMAR[i].id]},{id:GRAMMAR[i].id+'t',k:'g',min:10,name:'Bài tập ngữ pháp: '+GRAMMAR[i].name,sub:'10 câu, đạt từ 7 câu',go:['gtest',GRAMMAR[i].id]}]:[])]));
const TM=new Map(TASKS.map(t=>[t.id,t]));
const mine=m=>({id:m.id,k:'m',min:+m.min||10,name:m.name,sub:'Mục bạn tự thêm',d:m.d});
const task=id=>TM.get(id)||(m=>m&&mine(m))(S.mine.find(m=>m.id===id));
const rest=d=>!!S.skip[d]||S.off.includes(day(d).getDay());
const sum=a=>a.reduce((n,t)=>n+t.min,0);
// Xếp các mục chưa xong lần lượt vào ngày học, không quá số phút mỗi ngày.
const plan=(fresh)=>{const t=today(),P={},put=(d,x)=>(P[d]??=[]).push(x);
 const pinned=!fresh&&S.pin?.d===t?S.pin.ids.filter(i=>!S.done[i]&&task(i)):null;
 S.mine.filter(m=>!S.done[m.id]&&!pinned?.includes(m.id)).forEach(m=>put(m.d>t?m.d:t,mine(m)));
 pinned?.forEach(i=>put(t,task(i)));
 const q=TASKS.filter(x=>!S.done[x.id]&&!pinned?.includes(x.id));let d=pinned?plus(t,1):t;
 for(let g=0;q.length&&g<900;g++,d=plus(d,1)){if(rest(d))continue;let n=sum(P[d]||[])+(d===t?sum(Object.keys(S.done).filter(i=>S.done[i]===t).map(task).filter(Boolean)):0);while(q.length&&(n===0||n+q[0].min<=S.min)){n+=q[0].min;put(d,q.shift())}}
 return P};
let notice='';
const repin=()=>{S.pin={d:today(),ids:(plan(true)[today()]||[]).map(x=>x.id)};save()};
const roll=()=>{const t=today();if(S.pin?.d===t)return;
 if(S.pin&&S.pin.d<t){const n=S.pin.ids.filter(i=>!S.done[i]&&task(i)).length;notice=n?`Lần trước còn ${n} mục chưa xong. Lịch đã được dời, bắt đầu lại từ ${rest(t)?'ngày học tới':'hôm nay'}.`:''}
 repin()};
const tick=(id,on)=>{roll();const t=today(),x=task(id);if(!x)return;
 if(on){const early=!S.pin.ids.includes(id);S.done[id]=t;S.log[t]=1;
  if(x.go?.[0]==='learn')THEMES[x.go[1]].words.slice(x.go[2],x.go[2]+5).forEach(w=>{if(!S.srs[w.ko]&&!S.del.includes(w.ko))S.srs[w.ko]={l:0,due:plus(t,1)}});
  if(early)notice='Đã tính vào hôm nay. Các mục sau được đẩy lên sớm hơn.'}
 else{delete S.done[id];notice='Đã bỏ tick. Mục này quay lại lịch.'}
 save()};

// ---- Âm thanh ----
const sy=window.speechSynthesis;try{sy?.getVoices()}catch{}
const voice=()=>{try{return sy?.getVoices().find(v=>/^ko/i.test(v.lang))}catch{}};
let tm,cur;
let hide;const toast=h=>{$('st').innerHTML=h;$('say').hidden=false;clearTimeout(hide);hide=setTimeout(()=>$('say').hidden=true,7000)};
const link=t=>toast(`Không phát được giọng Hàn ở đây. <a target="_blank" rel="noopener" href="https://translate.google.com/?sl=ko&tl=vi&op=translate&text=${encodeURIComponent(t)}">Nghe trên Google Dịch</a>`);
const say=t=>{clearTimeout(tm);$('say').hidden=true;try{if(!sy)return link(t);const k=voice();if(sy.getVoices().length&&!k)return link(t);sy.cancel();const u=cur=new SpeechSynthesisUtterance(t);u.lang='ko-KR';if(k)u.voice=k;u.rate=.8;u.onstart=()=>{if(u===cur){clearTimeout(tm);$('say').hidden=true}};u.onerror=e=>{if(u===cur&&!/cancel|interrupt/.test(e.error)){clearTimeout(tm);link(t)}};tm=setTimeout(()=>link(t),2500);sy.speak(u)}catch{link(t)}};

// ---- Chữ ----
const CI=new Map(CONS.map((c,i)=>[c[0],i])),VI=new Map(VOWS.map((c,i)=>[c[0],i])),LT=new Map([...CONS,...VOWS].map(x=>[x[0],x]));
const syl=(c,v,f)=>String.fromCharCode(0xAC00+(CI.get(c)*21+VI.get(v))*28+(f?FINS[f][0]:0));
const sound=l=>VI.has(l)?syl('ㅇ',l):syl(l,'ㅏ');
const TWIN=['ㅐㅔ','ㅒㅖ','ㅙㅚㅞ'],twin=(a,b)=>LT.get(a)[1]===LT.get(b)[1]||TWIN.some(s=>s.includes(a)&&s.includes(b));
let act=null; // hoạt động đang mở: {html(), on(action,el), key(e)}
let sel=today(),mon=today().slice(0,7),B={c:'ㅎ',v:'ㅏ',f:'ㄴ'},find='',editing=null;

const first=()=>(plan()[today()]||[]).find(x=>x.go);
const nextBtn=()=>{const x=first();return`<div class="row" style="justify-content:center">${x?`<button class="main" data-a="first">Tiếp theo: ${esc(x.name)}</button>`:'<p style="width:100%">Bạn đã học xong hôm nay.</p>'}<button data-a="home">Về lịch học</button></div>`};
// ---- Trang lịch ----
const taskRow=(x,d)=>{const dn=S.done[x.id];return`<div class="task ${dn?'d':''}"><label for="t-${esc(x.id)}"><input type="checkbox" id="t-${esc(x.id)}" data-tick="${esc(x.id)}" ${dn?'checked':''}><span><b>${esc(x.name)}</b><small>${esc(x.sub)} · ${x.min} phút</small></span></label>${x.go?`<button data-a="go" data-id="${x.id}">${dn?'Học lại':'Học'}</button>`:`<button data-a="rm" data-id="${esc(x.id)}">Xóa</button>`}</div>`};
const pageCal=()=>{const t=today(),P=plan(),[y,m]=mon.split('-').map(Number),n=new Date(y,m,0).getDate(),lead=(new Date(y,m-1,1).getDay()+6)%7;
 const by={};for(const id in S.done){const x=task(id);if(x)(by[S.done[id]]??=[]).push(x)}
 let cells='<span></span>'.repeat(lead);
 for(let i=1;i<=n;i++){const d=`${mon}-${String(i).padStart(2,'0')}`,D=by[d]||[],U=P[d]||[],all=[...D.map(x=>[x,1]),...U.map(x=>[x,0])];
  cells+=`<button data-a="day" data-d="${d}" class="${d===t?'now':''} ${rest(d)&&!all.length?'offd':''}" aria-pressed="${d===sel}" aria-label="${nice(d)}, ${all.length} mục, ${D.length} đã xong">${i}<div class="dots">${all.slice(0,4).map(([x,o])=>`<i class="${x.k} ${o?'d':''}"></i>`).join('')}</div></button>`}
 const last=Object.keys(P).sort().pop(),mo=plus(t,-((day(t).getDay()+6)%7)),wk=Object.keys(S.log).filter(d=>d>=mo).length;
 const list=[...(by[sel]||[]),...(P[sel]||[])],R=sel>=t?due(sel):[],back=sel<t;
 const head=sel===t?'Hôm nay':sel===plus(t,1)?'Ngày mai':nice(sel);
 return`<section class="band red"><div class="home"><div><h1>${sel===t?'Hôm nay học gì?':head}</h1><p class="sub" style="margin-top:10px">${nice(t)}. Học xong mục nào thì tick mục đó. Chưa kịp học, lịch tự dời sang ngày học tiếp theo.</p>
 ${(f=>f?`<div class="first"><span>${Object.keys(S.done).length?'Việc tiếp theo':'Bắt đầu từ đây'}</span><b>${esc(f.name)}</b><small>${esc(f.sub)} · ${f.min} phút</small><button class="main" data-a="first">Bắt đầu</button></div>`:'')(first())}<div class="stat"><div><b>${(P[t]||[]).length}</b>mục còn lại hôm nay</div><div><b>${due().length}</b>từ cần ôn</div><div><b>${wk}/${7-S.off.length}</b>ngày học tuần này</div></div></div>
 <div class="cal"><div class="top"><button data-a="mon" data-n="-1" aria-label="Tháng trước">‹</button>Tháng ${m}, ${y}<button data-a="mon" data-n="1" aria-label="Tháng sau">›</button></div><div class="days">${['T2','T3','T4','T5','T6','T7','CN'].map(x=>`<span>${x}</span>`).join('')}${cells}</div></div></div></section>
 <section class="band">${notice?`<p class="info" role="status">${esc(notice)}</p>`:''}${stored?'':'<p class="info">Trình duyệt này không cho lưu tiến độ. Hãy tắt chế độ ẩn danh.</p>'}
 <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="margin:0">${head}${head===nice(sel)?'':`, ${day(sel).getDate()}/${day(sel).getMonth()+1}`}</h2>${sel>=t?`<div class="row"><button data-a="skip">${S.skip[sel]?'Học lại ngày này':'Nghỉ ngày này'}</button>${sel===t&&!(P[t]||[]).length&&TASKS.some(x=>!S.done[x.id])?'<button class="main" data-a="more">Học thêm</button>':''}</div>`:''}</div>
 ${R.length?`<div class="task"><label style="cursor:default"><span><b>Ôn ${R.length} từ đến hạn</b><small>${R.slice(0,6).map(w=>esc(w.ko)).join(', ')}${R.length>6?'…':''}</small></span></label>${sel===t?'<button class="main" data-a="review">Ôn</button>':''}</div>`:''}
 ${list.map(x=>taskRow(x,sel)).join('')||(R.length?'':`<p class="sub">${back?'Ngày này chưa ghi nhận mục nào.':rest(sel)?'Ngày nghỉ, không xếp bài.':sel===t?'Hôm nay đã xong.':'Chưa có mục nào.'}</p>`)}
 ${back?'':`<form data-f="mine"><label class="full" for="mn">Thêm mục của bạn vào ${head===nice(sel)?head:head.toLowerCase()}</label><input id="mn" required maxlength="120" placeholder="Ví dụ: xem video ngữ pháp 이에요/예요"><div class="row" style="flex-wrap:nowrap"><select id="mm" aria-label="Số phút"><option value="10">10 phút</option><option value="15">15 phút</option><option value="20">20 phút</option><option value="30">30 phút</option></select><button class="main">Thêm</button></div></form>`}
 <p class="sub" style="margin-top:18px">${last?`Theo nhịp hiện tại, bạn học hết các mục đang có vào ${nice(last)}.`:'Bạn đã học hết các mục đang có.'} Chấm đỏ là chữ cái, chấm xanh là từ vựng, chấm tím là ngữ pháp, chấm đen là mục tự thêm.</p></section>`};

// ---- Bảng chữ cái ----
const ytid=u=>{try{const x=new URL(u);const h=x.hostname.replace(/^(www|m|music)\./,'');let id;if(h==='youtu.be')id=x.pathname.slice(1);else if(h==='youtube.com'||h==='youtube-nocookie.com')id=x.searchParams.get('v')||x.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];if(!/^[\w-]{11}$/.test(id||''))return;const t=(x.searchParams.get('t')||x.searchParams.get('start')||'').match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);return{id,s:t?(+t[1]||0)*3600+(+t[2]||0)*60+(+t[3]||0):0}}catch{}};
const frame=(v,t,ch)=>`<figure class="vid"><iframe title="${esc(t||'Video bài giảng')}" src="https://www.youtube-nocookie.com/embed/${v.id}?start=${v.s}&rel=0" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe><figcaption>${t?`${esc(t)}. Kênh ${esc(ch)}. `:''}<a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${v.id}&t=${v.s}s">Không phát được? Mở trên YouTube</a></figcaption></figure>`;
const vid=id=>{const u=S.vid[id],own=u&&ytid(u),d=VIDEOS[id]||[];if(own)return frame(own)+`<button data-a="unvid" data-id="${id}">Dùng lại video có sẵn</button>`;
 return d.map(([k,t,ch])=>frame({id:k,s:0},t,ch)).join('')+`<details><summary>Dùng video khác</summary><form data-f="vid" data-id="${id}"><label class="full" for="v-${id}">Link YouTube</label><input id="v-${id}" type="url" required><button>Gắn video</button></form></details>`};
const letGrid=l=>`<div class="grid">${[...l.set].map(x=>{const a=LT.get(x);return`<button class="l" data-a="say" data-s="${l.fin?syl('ㅇ','ㅏ',x):sound(x)}"><b lang="ko" class="${VI.has(x)?'v':''}">${l.fin?syl('ㅇ','ㅏ',x):x}</b><span>${l.fin?'cuối: '+FINS[x][1]:a[1]}</span><i>${l.fin?ko(x):a[2]}</i></button>`}).join('')}</div>`;
const pageLes=l=>`<section class="band red"><h1>${l.name}</h1><ol class="steps"><li>Xem video.</li><li>Bấm từng chữ bên dưới, nghe rồi đọc to theo.</li><li>Bấm “Học xong” để sang bước tiếp theo.</li></ol></section><section class="band">${vid(l.id)}<h2 style="margin-top:28px">Nghe và đọc theo</h2><p class="sub">${l.note}</p>${letGrid(l)}<button class="main" data-a="lesdone" data-id="${l.id}">Học xong</button></section>`;
const pageLet=()=>`<section class="band red" id="ghep"><div class="build"><div><h1>Ghép chữ</h1><p class="sub" style="margin:10px 0 16px">Chọn phụ âm đầu, nguyên âm và patchim nếu muốn.</p>${[['c','Phụ âm đầu',CONS.map(x=>x[0])],['v','Nguyên âm',VOWS.map(x=>x[0])],['f','Patchim',['',...Object.keys(FINS)]]].map(([k,n,a])=>`<b>${n}</b><div class="keys" role="group" aria-label="${n}" lang="ko">${a.map(x=>`<button data-a="b" data-k="${k}" data-x="${x}" aria-pressed="${B[k]===x}" ${x?'':'aria-label="Không có"'}>${x||'–'}</button>`).join('')}</div>`).join('')}</div>
 <div style="text-align:center"><div class="tile" lang="ko">${syl(B.c,B.v,B.f)}</div><p style="margin:28px 0 12px;font-weight:600">${ko([B.c,B.v,B.f].filter(Boolean).join(' + '))}${B.f?`, âm cuối đọc là “${FINS[B.f][1]}”`:''}</p><button class="main" data-a="say" data-s="${syl(B.c,B.v,B.f)}">Nghe</button></div></div></section>
 <section class="band"><h2>Bảng chữ cái theo bài</h2><p class="sub">Bấm vào chữ để nghe. Cách đọc bằng chữ Việt chỉ gần đúng.</p>${LESSONS.map(l=>`<div class="les" id="${l.id}"><h3>${l.name}</h3><p class="sub">${l.note}</p>${letGrid(l)}<div class="row"><button data-a="write" data-id="${l.id}">Tập viết</button><button class="main" data-a="ltest" data-id="${l.id}">Kiểm tra 10 câu</button></div>${vid(l.id)}</div>`).join('')}</section>`;

// ---- Ngữ pháp ----
let gsel='g1',gfind='';
const gram=id=>GRAMMAR.find(g=>g.id===id);
const gList=()=>{const q=gfind.trim().toLowerCase();return GRAMMAR.filter(g=>!q||[g.name,g.pat,...g.pts.flat(),...g.ex.flat()].join(' ').toLowerCase().includes(q)).map(g=>{const a=S.done[g.id+'h'],b=S.done[g.id+'t'];return`<button data-a="gsel" data-id="${g.id}" aria-pressed="${g.id===gsel}"><b>${GRAMMAR.indexOf(g)+1}. ${g.name}</b><span>${ko(g.pat)}</span><small>${a&&b?'Đã xong':a||b?'Đang học':'Chưa học'}</small></button>`}).join('')||'<p class="sub">Không tìm thấy bài nào.</p>'};
const pageGram=()=>{const g=gram(gsel);return`<section class="band red"><h1>Ngữ pháp</h1><p class="sub" style="margin-top:10px">Xem video, đọc tóm tắt, rồi làm bài tập.</p></section><section class="band gr"><div><label for="gf">Tìm bài</label><input id="gf" type="search" value="${esc(gfind)}" placeholder="Mẫu câu hoặc nghĩa"><div id="gl">${gList()}</div></div>
 <article id="gb"><h2>${g.name}</h2><p class="sub">${g.sum}</p>${vid(g.id)}<h3>Cách dùng</h3>${g.pts.map(([p,t])=>`<div class="pt"><b>${ko(p)}</b><span>${t}</span></div>`).join('')}<h3>Ví dụ</h3>${g.ex.map(([k,v])=>`<div class="pt"><span><b>${ko(k)}</b><br>${v}</span><button data-a="say" data-s="${k}">Nghe</button></div>`).join('')}
 <label for="gn" style="display:block;margin-top:22px">Ghi chú của bạn</label><textarea id="gn" data-id="${g.id}" rows="4" maxlength="5000">${esc(S.note[g.id]||'')}</textarea><div class="row" style="margin-top:16px"><button class="main" data-a="gtest" data-id="${g.id}">Làm 10 câu bài tập</button><button data-a="gdone" data-id="${g.id}">${S.done[g.id+'h']?'Bỏ đánh dấu đã học':'Đánh dấu đã học bài này'}</button></div></article></section>`};
const gramQ=(id,i)=>{const g=gram(id),key=`g:${id}:${i}`;if(i[0]==='x'){const[k,v]=g.ex[i[1]];return{key,ask:'Sắp xếp thành câu',q:v,a:k,tok:shuf(k.split(' ')),s:k,why:`${k} ${v}`}}const[q,a,o,v,w]=g.q[i];return{key,ask:'Điền vào chỗ trống',q,ko:1,sm:1,hint:v,a,o:shuf(o),ok:1,s:q.replace('___',a),why:w}};
const gramQs=id=>shuf([...gram(id).q.map((_,i)=>gramQ(id,String(i))),...gram(id).ex.map((_,i)=>gramQ(id,'x'+i))]);
const errQ=k=>{const[t,x,i]=k.split(':');return t==='w'?wordQ(word(x)):t==='g'?gramQ(x,i):letQ(x,t==='f')};

// ---- Từ vựng ----
const wordRows=()=>{const q=find.trim().toLowerCase(),a=words().filter(w=>!q||w.ko.includes(q)||w.vi.toLowerCase().includes(q));return a.map(w=>{const s=S.srs[w.ko];return`<div class="wd"><b lang="ko">${esc(w.ko)}</b><span class="m">${esc(w.vi)}<br><small class="sub">${s?(s.due<=today()?'Đến hạn ôn':'Ôn '+nice(s.due)):'Chưa học'}</small></span><span class="row"><button data-a="say" data-s="${esc(w.ko)}">Nghe</button><button data-a="edit" data-id="${esc(w.ko)}">Sửa</button></span></div>`}).join('')||'<p class="sub">Không tìm thấy từ nào.</p>'};
const pageVoc=()=>{const W=words(),e=editing&&word(editing),f=(id,n,v,r)=>`<div><label for="${id}">${n}</label><input id="${id}" value="${esc(v||'')}" maxlength="160" ${r?'required':''} ${id==='wk'?`lang="ko" ${e?'readonly':''}`:''}></div>`;
 return`<section class="band red"><h1>Từ vựng</h1><div class="stat"><div><b>${due().length}</b>từ cần ôn hôm nay</div><div><b>${W.filter(w=>S.srs[w.ko]).length}/${W.length}</b>từ đã học</div><div><b>${W.filter(w=>S.srs[w.ko]?.l>=3).length}</b>từ nhớ lâu</div></div><div class="row" style="margin-top:20px"><button class="main" data-a="review" ${due().length?'':'disabled'}>${due().length?'Ôn ngay':'Hôm nay không còn từ cần ôn'}</button></div></section>
 <section class="band"><h2>Theo chủ đề</h2><div class="th">${THEMES.map((t,i)=>{const w=t.words.filter(x=>!S.del.includes(x.ko)),n=w.filter(x=>S.srs[x.ko]).length;return`<div><h3>${t.name}</h3><p class="sub">${n}/${w.length} từ đã học</p><div class="bar"><div style="width:${w.length?n/w.length*100:0}%"></div></div><div class="row"><button data-a="learnAll" data-id="${i}">Học</button><button data-a="wtest" data-id="${i}">Kiểm tra</button></div></div>`}).join('')}</div></section>
 <section class="band" style="padding-top:0"><h2>Bài kiểm tra tự chọn</h2><form data-f="test"><div><label for="tt">Phạm vi</label><select id="tt"><option value="l">Các từ đã học</option><option value="all">Tất cả từ</option>${THEMES.map((t,i)=>`<option value="${i}">${t.name}</option>`).join('')}</select></div><div><label for="tn">Số câu</label><select id="tn"><option>10</option><option>20</option><option>30</option></select></div><button class="main full">Bắt đầu</button></form></section>
 <section class="band" style="padding-top:0"><h2 id="wh">${e?'Sửa từ':'Thêm từ của bạn'}</h2><form data-f="word">${f('wk','Từ tiếng Hàn',e?.ko,1)}${f('wv','Nghĩa',e?.vi,1)}${f('we','Câu ví dụ',e?.ex)}${f('wx','Dịch câu ví dụ',e?.exv)}<div class="row full"><button class="main">${e?'Lưu':'Thêm và đưa vào lịch ôn'}</button>${e?'<button type="button" data-a="delw">Xóa từ này</button><button type="button" data-a="cancel">Hủy</button>':''}</div></form>
 <h2 style="margin-top:32px">Danh sách từ</h2><label for="wf">Tìm từ</label><input id="wf" type="search" value="${esc(find)}" placeholder="Tiếng Hàn hoặc tiếng Việt" style="margin-bottom:14px"><div id="wl">${wordRows()}</div></section>`};

// ---- Sổ lỗi sai ----
const errs=()=>Object.entries(S.err).filter(([k])=>k[0]==='w'?word(k.slice(2))&&!S.del.includes(k.slice(2)):k[0]==='g'?(p=>{const g=gram(p[1]);return g&&(p[2]?.[0]==='x'?g.ex[p[2][1]]:g.q[p[2]])})(k.split(':')):LT.has(k.slice(2))).sort((a,b)=>b[1]-a[1]);
const pageErr=()=>{const E=errs();return`<section class="band red"><h1>Sổ lỗi sai</h1><p class="sub" style="margin:10px 0 18px">${E.length?`${E.length} mục cần làm lại. Trả lời đúng thì mục đó rời khỏi sổ.`:'Chưa có lỗi nào. Câu sai trong các bài kiểm tra sẽ được gom về đây.'}</p>${E.length?'<button class="main" data-a="fix">Làm lại các câu sai</button>':''}</section><section class="band">${E.map(([k,n])=>{if(k[0]==='g'){const q=errQ(k);return`<div class="wd"><b lang="ko">${esc(q.s)}</b><span class="m">${esc(q.hint||q.q)}<br><small class="sub">Sai ${+n} lần</small></span><button data-a="say" data-s="${esc(q.s)}">Nghe</button></div>`}const x=k.slice(2),w=k[0]==='w'&&word(x);return`<div class="wd"><b lang="ko">${esc(k[0]==='f'?syl('ㅇ','ㅏ',x):x)}</b><span class="m">${esc(w?w.vi:k[0]==='f'?'âm cuối '+FINS[x][1]:LT.get(x)[1])}<br><small class="sub">Sai ${+n} lần</small></span><button data-a="say" data-s="${esc(w?x:k[0]==='f'?syl('ㅇ','ㅏ',x):sound(x))}">Nghe</button></div>`}).join('')}</section>`};

// ---- Tùy chọn ----
const pageSet=()=>`<section class="band"><h1 style="margin-bottom:20px">Tùy chọn</h1>
 <div class="set"><label for="sm">Thời gian học mỗi ngày</label><select id="sm">${[15,25,40,60].map(n=>`<option value="${n}" ${S.min===n?'selected':''}>${n} phút</option>`).join('')}</select><p class="sub">Không tính thời gian ôn từ đến hạn.</p></div>
 <div class="set"><b>Ngày nghỉ trong tuần</b><div class="wk">${[1,2,3,4,5,6,0].map(i=>`<label for="o${i}"><input type="checkbox" id="o${i}" data-off="${i}" ${S.off.includes(i)?'checked':''}>${WD[i]}</label>`).join('')}</div></div>
 <div class="set"><label for="sr">Nhắc học mỗi ngày</label><input id="sr" type="time" value="${esc(S.remind)}"><button data-a="ics">Tải lịch nhắc</button><p class="sub">Mở file vừa tải để thêm vào lịch điện thoại. Muốn tắt, xóa sự kiện đó trong lịch.</p></div>
 <div class="set"><b>Sao lưu và chuyển máy</b><p class="sub">Tiến độ chỉ nằm trên trình duyệt này. Tải file ở máy này rồi nhập vào máy kia.</p><button data-a="exp">Tải file tiến độ</button><label for="im">Nhập file tiến độ</label><input id="im" type="file" accept=".json,application/json"><p class="sub">File nhập vào sẽ thay toàn bộ tiến độ trên máy này.</p></div></section>`;
const file=(n,t,s)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:t}));a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};

// ---- Hoạt động: thẻ từ ----
const open=a=>{act=a;if(location.hash!=='#hoc')location.hash='hoc';else render()};
const flash=(ws,title,end,intro)=>{let q=[...(intro?ws.map(w=>({w,i:1})):[]),...(intro?ws:shuf(ws)).map(w=>({w}))],n=0,tot=q.length,show=false,seen=new Set();if(!q.length)return;
 const auto=()=>q[0]&&(q[0].i||show)&&say(q[0].w.ko);
 const ans=ok=>{const x=q.shift();if(!seen.has(x.w.ko)){seen.add(x.w.ko);grade(x.w.ko,ok)}if(ok)n++;else q.push(x);show=false;if(!q.length)end?.();render()};
 open({html:()=>{if(!q.length)return`<h1>Xong ${ws.length} từ</h1><p style="margin:14px 0 22px">Từ nhớ được sẽ quay lại thưa dần, từ quên quay lại vào ngày mai.</p>${nextBtn()}`;
  const{w,i}=q[0],full=i||show;return`<p>${esc(title)}</p><div class="track"><div style="width:${n/tot*100}%"></div></div><div class="big" lang="ko">${esc(w.ko)}</div>${full?`<p style="font-size:22px;font-weight:600">${esc(w.vi)}</p>${w.hv?`<p>Hán Việt: ${esc(w.hv)}</p>`:''}${w.ex?`<p style="margin-top:14px;font-size:20px" lang="ko">${esc(w.ex)}</p><p>${esc(w.exv)}</p>`:''}<div class="row" style="justify-content:center;margin-top:16px"><button data-a="say" data-s="${esc(w.ko)}">Nghe từ</button>${w.ex?`<button data-a="say" data-s="${esc(w.ex)}">Nghe câu</button>`:''}</div>`:'<p>Bạn nhớ nghĩa của từ này không?</p>'}
  ${i?'<div class="two" style="grid-template-columns:1fr"><button class="main" data-a="nx">Từ tiếp theo</button></div>':show?'<div class="two"><button data-a="no">Quên</button><button class="main" data-a="yes">Nhớ</button></div>':'<div class="two" style="grid-template-columns:1fr"><button class="main" data-a="rev">Lật thẻ</button></div>'}<p class="sub" style="margin-top:16px;font-size:14px">Phím tắt: Space để lật, 1 là quên, 2 là nhớ.</p>`},
 on:a=>{if(a==='nx'){n++;q.shift();render();auto()}else if(a==='rev'){show=true;render();auto()}else if(a==='yes'||a==='no')ans(a==='yes')},
 key:k=>{if(!q.length)return;if(k===' '||k==='Enter'){if(q[0].i)act.on('nx');else if(!show)act.on('rev');else return;return true}if(show&&(k==='1'||k==='2')){ans(k==='2');return true}}})};

// ---- Hoạt động: kiểm tra ----
const pick=(a,pool)=>shuf([a,...shuf([...new Set(pool)].filter(x=>x!==a)).slice(0,3)]);
const letQ=(l,fin)=>{if(fin){const s=syl('ㅇ','ㅏ',l),a=FINS[l][1];return{key:'f:'+l,ask:'Âm cuối đọc là gì?',q:s,ko:1,a,o:pick(a,['k','n','t','l','m','p','ng']),s,why:`${s} có patchim ${l}, đọc là “${a}”.`}}
 const x=LT.get(l),pool=(VI.has(l)?VOWS:CONS).map(y=>y[0]).filter(y=>!twin(l,y)),s=sound(l),why=`${l} đọc là “${x[1]}”.`,r=Math.random();
 if(voice()&&r<.35&&l!=='ㅇ')return{key:'c:'+l,ask:'Nghe và chọn chữ',q:'',s,play:1,a:l,o:pick(l,pool),ok:1,why};
 return r<.7?{key:'c:'+l,ask:'Chữ này đọc là gì?',q:l,ko:1,a:x[1],o:pick(x[1],pool.map(y=>LT.get(y)[1])),s,why}:{key:'c:'+l,ask:'Chọn chữ có âm này',q:x[1],a:l,o:pick(l,pool),ok:1,s,why}};
const wordQ=w=>{const A=words(),k=w.ko,why=`${k} là “${w.vi}”.`,T=(w.ex||'').split(' ').filter(Boolean),ty=['a','b','t'];if(T.length>=3)ty.push('g');if(voice())ty.push('n');const t=ty[Math.random()*ty.length|0],b={key:'w:'+k,s:k,why};
 const vi=pick(w.vi,A.map(x=>x.vi)),kk=pick(k,A.filter(x=>x.vi!==w.vi).map(x=>x.ko));
 if(t==='a')return{...b,ask:'Từ này nghĩa là gì?',q:k,ko:1,a:w.vi,o:vi};if(t==='b')return{...b,ask:'Chọn từ tiếng Hàn',q:w.vi,a:k,o:kk,ok:1};if(t==='n')return{...b,ask:'Nghe và chọn từ',q:'',play:1,a:k,o:kk,ok:1};
 if(t==='g')return{...b,ask:'Sắp xếp thành câu',q:w.exv,a:w.ex,tok:shuf(T),s:w.ex,why:`${w.ex} ${w.exv}`};return{...b,ask:'Gõ từ tiếng Hàn',q:w.vi,a:k,type:1}};
const norm=s=>s.normalize('NFC').replace(/\s/g,'');
const quiz=(qs,title,{end,fix}={})=>{if(!qs.length)return toast('Chưa có câu nào để kiểm tra. Hãy học vài từ trước.');let n=0,good=0,res=null,got=[],bad=[],typed='';
 const judge=v=>{if(res)return;const x=qs[n],ok=norm(v)===norm(x.a);res={ok,v};S.log[today()]=1;if(ok){good++;if(fix)delete S.err[x.key]}else{bad.push(x);S.err[x.key]=(+S.err[x.key]||0)+1;if(x.key[0]==='w')S.srs[x.key.slice(2)]={l:0,due:plus(today(),1)}}save();render();say(x.s)};
 const next=()=>{n++;res=null;got=[];typed='';if(n===qs.length)end?.(good/qs.length);render();if(qs[n]?.play)say(qs[n].s);$('ty')?.focus()};
 open({html:()=>{if(n>=qs.length)return`<h1>${good}/${qs.length} câu đúng</h1><p style="margin:14px 0">${good/qs.length>=.7?'Đạt.':'Chưa đạt 70%. Bạn nên học lại phần này rồi thử lần nữa.'}${bad.length&&!fix?' Câu sai đã vào sổ lỗi sai.':''}</p>${bad.map(x=>`<p lang="ko">${esc(x.why)}</p>`).join('')}${nextBtn()}`;
  const x=qs[n];return`<p>${esc(title)}, câu ${n+1}/${qs.length}</p><div class="track"><div style="width:${n/qs.length*100}%"></div></div><p style="font-weight:600">${x.ask}</p>${x.play?`<div class="big"><button data-a="say" data-s="${esc(x.s)}">Nghe lại</button></div>`:`<div class="big ${x.ko&&!x.sm?'':'mid'}" ${x.ko?'lang="ko"':''}>${esc(x.q)}</div>${x.hint?`<p>${esc(x.hint)}</p>`:''}`}
  ${x.o?`<div class="opts">${x.o.map((o,i)=>`<button data-a="op" data-i="${i}" ${res?'disabled':''} class="${res?(o===x.a?'ok':o===res.v?'no':''):''}">${i+1}. <span ${x.ok?'lang="ko"':''}>${esc(o)}</span></button>`).join('')}</div>`:x.tok?`<p style="min-height:44px;font-size:22px" lang="ko">${esc((res?x.a:got.map(i=>x.tok[i]).join(' '))||'…')}</p><div class="row" lang="ko" style="justify-content:center;margin:12px 0">${x.tok.map((t,i)=>`<button data-a="tk" data-i="${i}" ${res||got.includes(i)?'disabled style="opacity:.4"':''}>${esc(t)}</button>`).join('')}</div>${res?'':'<button data-a="undo">Xóa làm lại</button>'}`:`<form data-f="type" style="grid-template-columns:minmax(0,1fr)"><input id="ty" lang="ko" autocomplete="off" autocapitalize="off" aria-label="Câu trả lời" value="${esc(res?res.v:typed)}" ${res?'readonly':''}>${res?'':'<div class="two"><button type="button" data-a="dk">Không biết</button><button class="main">Trả lời</button></div>'}</form>`}
  ${res?`<p role="status" style="margin:10px 0 16px">${res.ok?'Đúng rồi.':'Chưa đúng.'} ${esc(x.why)}</p><button class="main" data-a="next">${n+1<qs.length?'Câu tiếp':'Xem điểm'}</button>`:''}`},
 on:(a,el)=>{const x=qs[n];if(a==='op')judge(x.o[el.dataset.i]);else if(a==='next')next();else if(a==='dk')judge('');else if(a==='undo'){got=[];render()}else if(a==='tk'){got.push(+el.dataset.i);if(got.length===x.tok.length)judge(got.map(i=>x.tok[i]).join(' '));else render()}},
 submit:()=>{const v=$('ty').value;if(v.trim())judge(v)},key:k=>{const x=qs[n];if(!x)return;if(res){if(k==='Enter'){next();return true}}else if(x.o&&/^[1-4]$/.test(k)&&x.o[k-1]!==undefined){judge(x.o[k-1]);return true}}});
 if(qs[0].play)say(qs[0].s)};
const lesQs=l=>{const s=[...l.set],hot=s.filter(x=>S.err[(l.fin?'f:':'c:')+x]);let a=[...shuf(hot),...shuf(s)];while(a.length<10)a=[...a,...shuf(s)];return shuf(a.slice(0,10)).map(x=>letQ(x,l.fin))};
const wQs=(ws,n)=>shuf(ws).slice(0,n).map(wordQ);

// ---- Hoạt động: tập viết ----
const pathOf=s=>{if(typeof s==='string'){const[,x,y,r]=s.split(' ').map(Number);return`M${x} ${y-r}A${r} ${r} 0 1 0 ${x} ${y+r}A${r} ${r} 0 1 0 ${x} ${y-r}`}return'M'+s.map(p=>p.map(v=>+v.toFixed(1)).join(' ')).join('L')};
const head=s=>{if(typeof s==='string'){const[,x,y,r]=s.split(' ').map(Number);return[x,y-r]}return s[0]};
const write=(l,end)=>{const a=[...l.set];let n=0;const mv=k=>{n+=k;if(n===a.length)end?.();render()};
 open({html:()=>{if(n>=a.length)return`<h1>Đã viết xong</h1><p style="margin:14px 0 22px">Hãy viết lại vài chữ ra giấy để nhớ lâu hơn.</p>${nextBtn()}`;const x=a[n],st=STROKES[x];
  return`<p>Tập viết, chữ ${n+1}/${a.length}</p><h1><span lang="ko">${x}</span> đọc là “${LT.get(x)[1]}”</h1><div class="pad" id="pad"><svg viewBox="0 0 100 100" aria-hidden="true">${st.map(s=>`<path class="gh" d="${pathOf(s)}"/>`).join('')}${st.map((s,i)=>`<path class="an" pathLength="1" style="animation-delay:${i*.7}s" d="${pathOf(s)}"/>`).join('')}${st.map((s,i)=>{const[X,Y]=head(s);return`<text x="${Math.max(1,X-9)}" y="${Math.max(7,Y-3)}">${i+1}</text>`}).join('')}</svg><svg viewBox="0 0 100 100" id="ink"></svg></div><p>${st.length} nét. Viết đè lên theo số thứ tự.</p><div class="row" style="justify-content:center;margin-top:14px"><button data-a="re">Xem lại nét</button><button data-a="clr">Xóa</button><button data-a="say" data-s="${sound(x)}">Nghe</button></div><div class="two"><button data-a="pv" ${n?'':'disabled'}>Chữ trước</button><button class="main" data-a="nw">${n+1<a.length?'Chữ tiếp':'Xong'}</button></div>`},
 on:k=>{if(k==='nw')mv(1);else if(k==='pv')mv(-1);else if(k==='re')render();else if(k==='clr')$('ink').innerHTML=''}})};
let pen=null;
const pt=e=>{const r=$('pad').getBoundingClientRect();return`${((e.clientX-r.left)/r.width*100).toFixed(1)} ${((e.clientY-r.top)/r.height*100).toFixed(1)}`};
view.addEventListener('pointerdown',e=>{if(!e.target.closest('#pad'))return;e.preventDefault();pen=document.createElementNS('http://www.w3.org/2000/svg','path');pen.setAttribute('class','me');pen.setAttribute('d','M'+pt(e)+'L'+pt(e));$('ink').append(pen)});
addEventListener('pointermove',e=>{if(pen&&$('pad'))pen.setAttribute('d',pen.getAttribute('d')+'L'+pt(e))});
for(const v of['pointerup','pointercancel'])addEventListener(v,()=>pen=null);

// ---- Mở mục học từ lịch; học xong tự tick ----
const fin=id=>()=>{if(id&&!S.done[id])tick(id,true)},pass=id=>r=>{if(r>=.7)fin(id)()};
const les=id=>LESSONS.find(l=>l.id===id);
const start=x=>{const[k,a,b]=x.go;if(k==='les')location.hash=a==='ghep'?'chu-cai':'bai-'+a
 else if(k==='gram'){gsel=a;location.hash='ngu-phap'}else if(k==='gtest')quiz(gramQs(a),x.name,{end:pass(x.id)});
 else if(k==='write')write(les(a),fin(x.id));else if(k==='ltest')quiz(lesQs(les(a)),x.name,{end:pass(x.id)});
 else{const W=THEMES[a].words.map(w=>w.ko).filter(k=>!S.del.includes(k)).map(word);if(k==='learn'){const w=THEMES[a].words.slice(b,b+5).map(w=>w.ko).filter(k=>!S.del.includes(k)).map(word);if(w.length)flash(w,x.name,fin(x.id),true);else{tick(x.id,true);render()}}else quiz(wQs(W,10),x.name,{end:pass(x.id)})}};

const PAGES={'lich':pageCal,'chu-cai':pageLet,'tu-vung':pageVoc,'ngu-phap':pageGram,'loi-sai':pageErr,'tuy-chon':pageSet};
const render=()=>{roll();let h=location.hash.slice(1);const L=h.startsWith('bai-')&&les(h.slice(4));if(h==='hoc'&&!act){history.replaceState(null,'','#lich');h='lich'}
 if(h==='hoc')view.innerHTML=`<section class="band blue" style="min-height:calc(100vh - 48px)"><div class="act">${act.html()}</div></section>`;
 else if(L){act=null;view.innerHTML=pageLes(L)}
 else{if(!PAGES[h])h='lich';act=null;view.innerHTML=PAGES[h]()}
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))};

const A={closeSay:()=>$('say').hidden=true,say:e=>say(e.dataset.s),home:()=>{sel=today();location.hash='lich'},
 day:e=>{sel=e.dataset.d;notice='';render()},mon:e=>{const[y,m]=mon.split('-');mon=ymd(new Date(+y,m-1+ +e.dataset.n,1)).slice(0,7);render()},
 go:e=>{const x=task(e.dataset.id);if(x?.go)start(x)},rm:e=>{const id=e.dataset.id;S.mine=S.mine.filter(m=>m.id!==id);delete S.done[id];save();render()},
 skip:()=>{if(S.skip[sel])delete S.skip[sel];else S.skip[sel]=1;if(sel===today())repin();save();notice=S.skip[sel]?`Đã cho nghỉ ${nice(sel)}. Các mục được dời sang ngày học tiếp theo.`:'Đã xếp bài lại cho ngày này.';render()},
 more:()=>{const x=TASKS.find(x=>!S.done[x.id]);if(x){S.pin.ids.push(x.id);save()}notice='';render()},
 review:()=>flash(due(),'Ôn từ đến hạn'),b:e=>{B[e.dataset.k]=e.dataset.x;const y=scrollY,k=e.dataset;render();scrollTo(0,y);view.querySelector(`[data-k="${k.k}"][data-x="${k.x}"]`)?.focus({preventScroll:true});say(syl(B.c,B.v,B.f))},
 write:e=>write(les(e.dataset.id),fin(e.dataset.id+'v')),ltest:e=>quiz(lesQs(les(e.dataset.id)),les(e.dataset.id).name,{end:pass(e.dataset.id+'t')}),
 gsel:e=>{gsel=e.dataset.id;render();$('gb').scrollIntoView()},gtest:e=>start(TM.get(e.dataset.id+'t')),gdone:e=>{const id=e.dataset.id+'h',y=scrollY;tick(id,!S.done[id]);render();scrollTo(0,y)},
 first:()=>{const x=first();if(x)start(x)},lesdone:e=>{const id=e.dataset.id+'h';if(!S.done[id])tick(id,true);const x=first();if(x&&x.id!==id)start(x);else A.home()},
 unvid:e=>{delete S.vid[e.dataset.id];save();render()},
 learnAll:e=>{const i=e.dataset.id;flash(THEMES[i].words.map(w=>w.ko).filter(k=>!S.del.includes(k)).map(word),THEMES[i].name,()=>{fin(`w${i}a`)();fin(`w${i}b`)()},true)},
 wtest:e=>start(TM.get(`w${e.dataset.id}t`)),edit:e=>{editing=e.dataset.id;render();$('wh').scrollIntoView({block:'center'})},cancel:()=>{editing=null;render()},
 delw:()=>{if(base.has(editing))S.del.push(editing);delete S.own[editing];delete S.srs[editing];delete S.err['w:'+editing];editing=null;save();render()},
 fix:()=>quiz(errs().slice(0,20).map(([k])=>errQ(k)),'Làm lại câu sai',{fix:true}),
 exp:()=>file(`tieng-han-${today()}.json`,'application/json',JSON.stringify({app:KEY,data:S})),
 ics:()=>{const[h,m]=(S.remind||'20:30').split(':'),d=today().replace(/-/g,'');file('nhac-hoc-tieng-han.ics','text/calendar',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//hoc-tieng-han//VI','BEGIN:VEVENT',`UID:${Date.now()}@hoc-tieng-han`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART:${d}T${h}${m}00`,'DURATION:PT25M',`RRULE:FREQ=WEEKLY;BYDAY=${['SU','MO','TU','WE','TH','FR','SA'].filter((_,i)=>!S.off.includes(i)).join(',')}`,'SUMMARY:Học tiếng Hàn','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Học tiếng Hàn','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'))}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a;if(A[a])A[a](b);else act?.on?.(a,b)});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.f,v=i=>$(i).value.trim();
 if(f==='type')act.submit();
 else if(f==='mine'&&v('mn')){const id='m'+Date.now();S.mine.push({id,name:v('mn'),min:+v('mm'),d:sel});if(sel===today())S.pin.ids.push(id);save();render()}
 else if(f==='vid'){const id=e.target.dataset.id,u=v('v-'+id);if(!ytid(u))return toast('Link này không phải link video YouTube.');S.vid[id]=u;save();const y=scrollY;render();scrollTo(0,y)}
 else if(f==='test'){const t=v('tt'),W=words();quiz(wQs(t==='all'?W:t==='l'?W.filter(w=>S.srs[w.ko]):W.filter(w=>w.t===+t),+v('tn')),'Kiểm tra từ vựng')}
 else if(f==='word'&&v('wk')&&v('wv')){const k=v('wk').normalize('NFC');if(!editing&&words().some(w=>w.ko===k))return toast('Từ này đã có trong danh sách.');S.own[k]={vi:v('wv'),ex:v('we'),exv:v('wx'),hv:word(k)?.hv||''};S.del=S.del.filter(x=>x!==k);if(!editing)S.srs[k]={l:0,due:today()};toast(editing?'Đã lưu.':'Đã thêm. Từ này có trong lượt ôn hôm nay.');editing=null;save();render()}});
document.addEventListener('input',e=>{if(e.target.id==='gf'){gfind=e.target.value;$('gl').innerHTML=gList()}else if(e.target.id==='gn'){S.note[e.target.dataset.id]=e.target.value;save()}else if(e.target.id==='wf'){find=e.target.value;$('wl').innerHTML=wordRows()}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.tick){notice='';tick(t.dataset.tick,t.checked);const id=t.id;render();$(id)?.focus({preventScroll:true})}
 else if(t.id==='sm'){S.min=+t.value;repin()}else if(t.id==='sr'){S.remind=t.value;save()}
 else if(t.dataset.off){const i=+t.dataset.off;if(t.checked&&S.off.length>=6){t.checked=false;return toast('Cần ít nhất một ngày học mỗi tuần.')}S.off=t.checked?[...S.off,i]:S.off.filter(x=>x!==i);repin()}
 else if(t.id==='im'&&t.files[0])t.files[0].text().then(s=>{const j=JSON.parse(s);if(j.app!==KEY||!isObj(j.data))throw 0;S=load(j.data);save();notice='Đã nhập tiến độ.';location.hash='lich'}).catch(()=>toast('File này không phải file tiến độ của trang.'))});
document.addEventListener('keydown',e=>{if(!act||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.isComposing)return;const g=document.activeElement;if(g?.tagName==='INPUT'&&!g.readOnly)return;if((e.key==='Enter'||e.key===' ')&&g?.tagName==='BUTTON')return;if(act.key?.(e.key))e.preventDefault()});
addEventListener('hashchange',()=>{render();scrollTo(0,0)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.pin?.d!==today()&&!act){sel=today();mon=sel.slice(0,7);render()}});
render();
}
