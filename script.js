const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const ADMIN_PASS='admin123';
const SEED=[
{id:1,title:'HackSprint 2027',cat:'Tech',date:'2027-01-18',time:'10:00',venue:'Main Auditorium',seats:120,desc:'A one-day build sprint. Form a team, pick a problem and demo on stage.'},
{id:2,title:'Cyber Safety Workshop',cat:'Workshop',date:'2027-01-22',time:'14:00',venue:'Seminar Hall B',seats:60,desc:'Learn how to spot phishing, UPI fraud and fake job offers.'},
{id:3,title:'Annual Cultural Night',cat:'Cultural',date:'2027-02-05',time:'18:30',venue:'Open Air Theatre',seats:300,desc:'Music, dance and drama performed by students from every department.'},
{id:4,title:'Inter-College Cricket Cup',cat:'Sports',date:'2027-02-12',time:'08:00',venue:'College Ground',seats:40,desc:'Knockout tournament. Register your squad of 11 plus 2 substitutes.'},
{id:5,title:'AI and ML Career Talk',cat:'Tech',date:'2027-02-20',time:'11:00',venue:'Lab Block, Room 204',seats:5,desc:'Industry mentors share how to land your first AI internship.'},
{id:6,title:'Photography Walk',cat:'Cultural',date:'2027-03-02',time:'06:30',venue:'Campus Gate 1',seats:25,desc:'Golden-hour campus walk with a pro photographer. Bring any camera.'}];
function load(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v||d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
let events=load('eh_events',SEED),regs=load('eh_regs',[]),isAdmin=false,q='',cat='All',openEv=null;
const persist=()=>{save('eh_events',events);save('eh_regs',regs)};
const left=e=>e.seats-regs.filter(r=>r.eid==e.id).length;
const fmt=d=>{const[y,m,dd]=d.split('-');return{d:dd,m:MON[+m-1],y}};
function toast(t){const x=$('#toast');x.textContent=t;x.style.display='block';clearTimeout(x._t);x._t=setTimeout(()=>x.style.display='none',2600)}
function modal(h){$('#box').innerHTML=h;$('#modal').classList.add('open')}
function closeM(){$('#modal').classList.remove('open')}
$('#modal').addEventListener('click',e=>{if(e.target.id=='modal')closeM()});
document.addEventListener('keydown',e=>{if(e.key=='Escape')closeM()});

function render(){
 const h=location.hash||'#/';
 ['n1','n2','n3'].forEach(i=>$('#'+i).classList.remove('on'));
 if(h.startsWith('#/tickets')){$('#n2').classList.add('on');viewTickets()}
 else if(h.startsWith('#/admin')){$('#n3').classList.add('on');viewAdmin()}
 else{$('#n1').classList.add('on');viewHome()}
}
window.addEventListener('hashchange',render);

function viewHome(){
 const cats=['All',...new Set(events.map(e=>e.cat))];
 $('#app').innerHTML=`<h1>Find an event. Get your ticket.</h1>
 <p class="sub">All college events in one place. Browse, register in 20 seconds and show your QR pass at the gate.</p>
 <div class="stats"><div><strong>${events.length}</strong>events live</div><div><strong>${regs.length}</strong>registrations</div><div><strong>${events.reduce((a,e)=>a+Math.max(0,left(e)),0)}</strong>seats open</div></div>
 <div class="tools"><input id="q" placeholder="Search events or venues" value="${esc(q)}" aria-label="Search events">
 ${cats.map(c=>`<button class="chip ${c==cat?'on':''}" onclick="cat='${esc(c)}';viewHome()">${esc(c)}</button>`).join('')}</div>
 <div class="grid" id="grid"></div>`;
 $('#q').addEventListener('input',e=>{q=e.target.value;drawGrid()});
 drawGrid();
}
function drawGrid(){
 const s=q.toLowerCase();
 const list=events.filter(e=>(cat=='All'||e.cat==cat)&&(e.title+e.venue+e.desc).toLowerCase().includes(s)).sort((a,b)=>a.date.localeCompare(b.date));
 $('#grid').innerHTML=list.length?list.map(e=>{const l=left(e),f=fmt(e.date);
 return`<div class="tk" tabindex="0" onclick="detail(${e.id})" onkeydown="if(event.key=='Enter')detail(${e.id})">
 <div class="main"><span class="tag">${esc(e.cat)}</span><h3>${esc(e.title)}</h3>
 <div class="meta">${esc(e.time)} at ${esc(e.venue)}</div>
 <div class="seats ${l<=10?'low':''}">${l<=0?'Event full':l+' seats left'}</div></div>
 <div class="stub"><div class="d">${f.d}</div><div class="m">${f.m} ${f.y}</div></div></div>`}).join(''):'<div class="empty">No events match your search. Try another word or category.</div>';
}
function detail(id){
 const e=events.find(x=>x.id==id),l=left(e),f=fmt(e.date);
 modal(`<span class="tag">${esc(e.cat)}</span><h2 style="margin-top:8px">${esc(e.title)}</h2>
 <p class="meta">${f.d} ${f.m} ${f.y}, ${esc(e.time)} at ${esc(e.venue)}</p><p>${esc(e.desc)}</p>
 <div class="seats ${l<=10?'low':''}">${l<=0?'Event full':l+' of '+e.seats+' seats left'}</div>
 <div class="row"><button class="btn" ${l<=0?'disabled':''} onclick="regForm(${e.id})">${l<=0?'Event full':'Register now'}</button><button class="btn alt" onclick="closeM()">Close</button></div>`);
}
function regForm(id){
 const e=events.find(x=>x.id==id);
 modal(`<h2>Register for ${esc(e.title)}</h2><p class="meta">Your QR ticket appears right after you register.</p>
 <label for="rn">Full name</label><input id="rn" autocomplete="name">
 <label for="re">Email</label><input id="re" type="email" autocomplete="email">
 <label for="rp">Phone</label><input id="rp" type="tel" autocomplete="tel">
 <div class="row"><button class="btn" onclick="doReg(${id})">Get my ticket</button><button class="btn alt" onclick="closeM()">Cancel</button></div>`);
}
function doReg(id){
 const e=events.find(x=>x.id==id),n=$('#rn').value.trim(),m=$('#re').value.trim().toLowerCase(),p=$('#rp').value.trim();
 if(!n||!/^\S+@\S+\.\S+$/.test(m)||p.replace(/\D/g,'').length<10)return toast('Enter a name, a valid email and a 10-digit phone number');
 if(left(e)<=0)return toast('Sorry, this event just filled up');
 if(regs.some(r=>r.eid==id&&r.email==m))return toast('This email is already registered for this event');
 const r={id:Date.now(),eid:id,name:n,email:m,phone:p,code:'EH-'+Math.random().toString(36).slice(2,8).toUpperCase(),inn:false,at:new Date().toISOString()};
 regs.push(r);persist();showPass(r.id);toast('Registered. Your ticket is ready');
}
function showPass(rid){
 const r=regs.find(x=>x.id==rid),e=events.find(x=>x.id==r.eid),f=fmt(e.date);
 modal(`<div class="pass"><span class="tag">Your ticket</span><h2 style="margin-top:8px">${esc(e.title)}</h2>
 <p class="meta">${f.d} ${f.m} ${f.y}, ${esc(e.time)} at ${esc(e.venue)}</p><strong>${esc(r.name)}</strong><br>
 <div id="qr"></div><div class="code">${esc(r.code)}</div><p class="meta">Show this QR at the entry gate.</p>
 <div class="row" style="justify-content:center"><button class="btn" onclick="closeM()">Done</button></div></div>`);
 try{new QRCode($('#qr'),{text:r.code,width:150,height:150})}catch(x){$('#qr').textContent='QR unavailable offline'}
}
function viewTickets(){
 $('#app').innerHTML=`<h1>My tickets</h1><p class="sub">Enter the email you registered with to see your tickets and QR passes.</p>
 <div class="tools"><input id="te" type="email" placeholder="you@college.edu" aria-label="Email"><button class="btn" onclick="findT()">Show tickets</button></div><div class="grid" id="tl"></div>`;
}
function findT(){
 const m=$('#te').value.trim().toLowerCase(),mine=regs.filter(r=>r.email==m);
 $('#tl').innerHTML=mine.length?mine.map(r=>{const e=events.find(x=>x.id==r.eid);if(!e)return'';const f=fmt(e.date);
 return`<div class="tk" onclick="showPass(${r.id})"><div class="main"><span class="tag">${r.inn?'Checked in':'Confirmed'}</span><h3>${esc(e.title)}</h3><div class="meta">${esc(r.code)} | ${esc(e.venue)}</div></div><div class="stub"><div class="d">${f.d}</div><div class="m">${f.m}</div></div></div>`}).join(''):'<div class="empty">No tickets found for this email. Check the spelling or register for an event first.</div>';
}
function viewAdmin(){
 if(!isAdmin){
  $('#app').innerHTML=`<h1>Organiser login</h1><p class="sub">Enter the organiser password to manage events. (Demo password: admin123)</p>
  <div class="tools"><input id="ap" type="password" placeholder="Password" aria-label="Password" onkeydown="if(event.key=='Enter')login()"><button class="btn" onclick="login()">Log in</button></div>`;return}
 const ci=regs.filter(r=>r.inn).length;
 $('#app').innerHTML=`<h1>Organiser dashboard</h1>
 <div class="stats"><div><strong>${events.length}</strong>events</div><div><strong>${regs.length}</strong>registrations</div><div><strong>${ci}</strong>checked in</div></div>
 <div class="panel"><h2>Check in a guest</h2><div class="tools" style="margin:0"><input id="cc" placeholder="Ticket code, e.g. EH-7K2M9Q"><button class="btn" onclick="checkIn()">Check in</button></div></div>
 <div class="panel"><h2>Create an event</h2><div class="f2">
 <div class="full"><label for="nt">Title</label><input id="nt"></div>
 <div><label for="nc">Category</label><select id="nc"><option>Tech</option><option>Workshop</option><option>Cultural</option><option>Sports</option><option>Other</option></select></div>
 <div><label for="ns">Seat limit</label><input id="ns" type="number" min="1" value="50"></div>
 <div><label for="nd">Date</label><input id="nd" type="date"></div><div><label for="nm">Time</label><input id="nm" type="time" value="10:00"></div>
 <div class="full"><label for="nv">Venue</label><input id="nv"></div>
 <div class="full"><label for="nx">Description</label><textarea id="nx" rows="2"></textarea></div></div>
 <div class="row"><button class="btn" onclick="addEv()">Publish event</button></div></div>
 <div class="panel"><h2>Your events</h2>${events.length?events.map(e=>`<div class="ev"><div><strong>${esc(e.title)}</strong><div class="meta">${esc(e.date)} | ${e.seats-left(e)}/${e.seats} registered</div></div>
 <div class="row" style="margin:0"><button class="btn alt sm" onclick="viewRegs(${e.id})">Participants</button><button class="btn alt sm" onclick="csv(${e.id})">Download CSV</button><button class="btn bad sm" onclick="delEv(${e.id})">Delete</button></div></div>`).join(''):'<p class="meta">No events yet. Create your first one above.</p>'}</div>
 <p><button class="btn alt" onclick="isAdmin=false;viewAdmin()">Log out</button></p>`;
}
function login(){if($('#ap').value===ADMIN_PASS){isAdmin=true;viewAdmin()}else toast('Wrong password. Try again')}
function addEv(){
 const e={id:Date.now(),title:$('#nt').value.trim(),cat:$('#nc').value,date:$('#nd').value,time:$('#nm').value,venue:$('#nv').value.trim(),seats:Math.max(1,+$('#ns').value||1),desc:$('#nx').value.trim()};
 if(!e.title||!e.date||!e.venue)return toast('Title, date and venue are required');
 events.push(e);persist();viewAdmin();toast('Event published');
}
function delEv(id){if(!confirm('Delete this event and its registrations?'))return;events=events.filter(e=>e.id!=id);regs=regs.filter(r=>r.eid!=id);persist();viewAdmin();toast('Event deleted')}
function viewRegs(id){
 const e=events.find(x=>x.id==id),list=regs.filter(r=>r.eid==id);
 modal(`<h2>${esc(e.title)}</h2><p class="meta">${list.length} registered</p>${list.length?`<div class="scroll"><table><tr><th>Name</th><th>Email</th><th>Phone</th><th>Code</th><th>Status</th></tr>${list.map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.email)}</td><td>${esc(r.phone)}</td><td>${esc(r.code)}</td><td>${r.inn?'Checked in':'Pending'}</td></tr>`).join('')}</table></div>`:'<p>No one has registered yet.</p>'}<div class="row"><button class="btn" onclick="closeM()">Close</button></div>`);
}
function checkIn(){
 const c=$('#cc').value.trim().toUpperCase(),r=regs.find(x=>x.code==c);
 if(!r)return toast('Code not found');if(r.inn)return toast(r.name+' is already checked in');
 r.inn=true;persist();toast('Checked in: '+r.name);viewAdmin();
}
function csv(id){
 const e=events.find(x=>x.id==id),rows=[['Name','Email','Phone','Ticket code','Checked in'],...regs.filter(r=>r.eid==id).map(r=>[r.name,r.email,r.phone,r.code,r.inn?'Yes':'No'])];
 const t=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=e.title.replace(/\W+/g,'_')+'_participants.csv';a.click();
}
render();
