{
const $=id=>document.getElementById(id);
const P={in:{cur:"₹",tax:.18,taxL:"GST 18%",idL:"GSTIN (optional, for business invoice)"},ae:{cur:"AED ",tax:.05,taxL:"VAT 5%",idL:"TRN (optional, for business invoice)"}};
const PLANS=[["self","Self-paced","Recordings, lab, AI mentor, skill passport",{in:4999,ae:499}],["live","Live batch","Everything + live classes, coach, virtual company, demo day",{in:14999,ae:1499}]];
// code, title, audience, icon, colour, [term 1 weeks], [term 2 weeks], lab company, boss, lessons
const CO=[
["acc","AI Accounts Officer","For accountants and commerce graduates","📒","#7c3aed",["Accounting basics, double entry and the books","Tally Prime: vouchers, ledgers and GST","Receivables, payables and bank reconciliation","Excel for accountants","Power BI and MIS reports"],["AI accounting basics and NextAiERP setup","Sales and receivables automation","Purchases and payables: AI bill reading","Bank, cash, expenses, payroll and stock","Tax and compliance: GST, TDS and UAE VAT","MIS, month-end close and the AI Manager","Capstone: a full month, WhatsApp to final reports"],"Al Noor Trading, Dubai and Kochi","Rahim, owner",56],
["sal","AI Sales Officer","For sales teams and freshers","🤝","#db2777",["Selling basics, buyer types and the pipeline","Lead capture and BANT qualification","Calls, objections and WhatsApp selling","CRM hygiene and follow-up discipline","Proposals, quotes and closing"],["AI prospect research and outreach","AI sales agent on WhatsApp (Leadvyne)","AI call summaries and self-coaching","Social, WhatsApp and multilingual selling","AI lead scoring and honest forecasting","Daily AI role-play and negotiation","Capstone: a real outreach campaign"],"Zaha Smart Homes, Dubai and Kochi","Meera Nair, sales manager",48],
["mkt","AI Marketing Officer","For marketers and creators","📣","#ea580c",["Marketing basics, brand and local festivals","Content, reels and creators","Meta and Google ads, delivery app listings","WhatsApp commerce and email with consent","Website, SEO, Google profile and tracking"],["AI customer insights and brand voice","AI creative at scale with brand guardrails","Advantage+, Performance Max and creative tests","WhatsApp AI agents and marketing agents","AI search: get recommended by ChatGPT and Google AI","Measuring honestly and an AI client simulation","Capstone: a real small-budget live campaign"],"Spice Route Kitchen, Kochi and Karama, Dubai","Anjali Menon, founder",49],
["biz","AI Business Manager","For owners and managers","🏭","#0891b2",["How a business makes money: margins and costs","Cash flow, budgets and pricing","Operations, SOPs and inventory","People: hiring, training and performance","KPIs and dashboards"],["Where AI pays: process maps and ROI","AI copilots and the NextAiERP AI Manager","AI cash flow, pricing and KPI dashboards","Operations and service with AI and ERP","AI policy and team adoption","Risk: AI mistakes, fraud and deepfakes","Capstone: one automation live, measured"],"Coastline Furniture, Kochi and Sharjah","Thomas Varghese, MD",49],
["sup","AI Startup Consultant","For founders and consultants","🚀","#16a34a",["Problems, ideas and customer interviews","Market sizing and competitors","Business models and unit economics","Financial projections","Pitch decks and investor documents"],["AI research and honest customer discovery","Market sizing with verified sources","Unit economics with AI checks","AI-built MVPs, WhatsApp-first","Pitch decks and funding in India and UAE","AI go-to-market and consulting practice","Capstone: a real engagement with an MVP"],"LaunchPad Studio, Kochi and Dubai","Sara Al Mansoori, partner",46]];
const C=Object.fromEntries(CO.map(c=>[c[0],c[1]]));
const wk=(l,o)=>l.map((w,i)=>`<li><i>W${i+o}</i><span>${w}</span></li>`).join("");
$("course-cards").innerHTML=CO.map(c=>`<article class="card course spot rv" id="c-${c[0]}" style="--c1:${c[4]}"><div class="top2"><span class="ic">${c[3]}</span><div><h3>${c[1]}</h3><span class="mut">${c[2]} · ${c[9]} story lessons</span></div></div><p class="labline">🏢 Lab company: <b style="color:#fff">${c[7]}</b> · your boss: ${c[8]}</p><div class="terms"><div class="term"><b>Term 1 · by hand</b><ol>${wk(c[5],1)}</ol></div><div class="term"><b>Term 2 · with AI and automated</b><ol>${wk(c[6],6)}</ol></div></div><a class="btn glow" href="#checkout" data-course="${c[0]}">Enrol in ${c[1]}</a></article>`).join("");
$("rail").innerHTML=CO.map(c=>`<a class="card cc spot rv" href="#courses" data-jump="${c[0]}" style="--c1:${c[4]}"><span class="ic">${c[3]}</span><h3>${c[1]}</h3><span class="aud">${c[2]}</span><span class="mut" style="font-size:14px">${c[5][1]} · ${c[6][2]} · ${c[6][4]}</span><span class="lab"><b>${c[7].split(",")[0]}</b>${c[8]}</span><span class="go">View the 12 weeks →</span></a>`).join("");
$("rail").addEventListener("click",e=>{const a=e.target.closest("[data-jump]");if(a)jump=a.dataset.jump});
const BOSS=[["👨🏽‍💼","Rahim","Owner, Al Noor Trading","Book these 14 bills before Thursday."],["👩🏽‍💼","Meera Nair","Sales manager, Zaha Smart Homes","3 hot leads went cold. Why?"],["👩🏽‍🍳","Anjali Menon","Founder, Spice Route Kitchen","CTR is up but orders are down."],["👨🏽‍🔧","Thomas Varghese","MD, Coastline Furniture","Can we afford two more carpenters?"],["👩🏽‍💻","Sara Al Mansoori","Partner, LaunchPad Studio","Noora wants a pitch deck by Monday."]];
$("bosses").innerHTML=BOSS.map((b,i)=>`<div class="card boss spot rv d${i%4}"><span class="av">${b[0]}</span><div><b>${b[1]}</b><small>${b[2]}</small></div><span class="msg">“${b[3]}”</span></div>`).join("");
const TL=["NextAiERP","Tally Prime","BUSY","ERPNext","Excel","Power BI","n8n","Leadvyne","ChatGPT","Claude","Perplexity","Zoho","Xero","QuickBooks","HubSpot","WATI","Canva AI","HeyGen","Looker Studio","Glide","Bubble","Zapier","Meta Ads","Google Ads"];
$("track").innerHTML=[...TL,...TL].map(t=>`<span>${t}</span>`).join("");
let jump="";
$("f-course").innerHTML=CO.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join("");
const fmt=(r,n)=>P[r].cur+Math.round(n).toLocaleString(r=="in"?"en-IN":"en-US");
let region="in",disc=0,last={};
// routing
const views=["home","courses","tools","skill-score","simoffice","daily-check","coach","careers","money","roleplay","parents","wellbeing","startup","mentor","path","passport","earn","business","features","checkout","enrolled"];
document.getElementById("course-cards").addEventListener("click",e=>{const a=e.target.closest("[data-course]");if(a){$("f-course").value=a.dataset.course;sum()}});
const go=()=>{let h=location.hash.slice(1);if(!views.includes(h))h="home";const sw=()=>{document.querySelectorAll(".view").forEach(v=>v.classList.toggle("on",v.id=="v-"+h));document.querySelectorAll("#links a,#tabs a").forEach(a=>a.classList.toggle("here",a.getAttribute("href")=="#"+h));const el=jump&&h=="courses"&&$("c-"+jump);jump="";if(el)el.scrollIntoView({block:"start"});else window.scrollTo(0,0);reveal()};if(document.startViewTransition&&!matchMedia("(prefers-reduced-motion:reduce)").matches&&go.ready)document.startViewTransition(sw);else sw();go.ready=1};
addEventListener("hashchange",go);
// courses table
const rows=()=>{$("plan-rows").innerHTML=`<tr><td><b>Week 0</b></td><td>Free AI basics on WhatsApp</td><td class="p">Free</td></tr>`+PLANS.map(p=>`<tr><td><b>${p[1]}</b></td><td>${p[2]}</td><td class="p">${fmt(region,p[3][region])}</td></tr>`).join("")+`<tr><td><b>Corporate</b></td><td>Private batch up to 15 staff, progress reports</td><td class="p">On quote</td></tr>`};
const setReg=r=>{region=r;$("c-in").setAttribute("aria-pressed",r=="in");$("c-ae").setAttribute("aria-pressed",r=="ae");$("f-region").value=r;rows();opts()};
$("c-in").onclick=()=>setReg("in");$("c-ae").onclick=()=>setReg("ae");
document.querySelectorAll("[data-course]").forEach(a=>a.addEventListener("click",()=>{$("f-course").value=a.dataset.course;sum()}));
// checkout
const opts=()=>{const sel=document.querySelector("input[name=plan]:checked")?.value||"live";$("plan-opts").innerHTML=PLANS.map(p=>`<label class="opt"><input type="radio" name="plan" value="${p[0]}" ${p[0]==sel?"checked":""}><span><b>${p[1]} · ${fmt(region,p[3][region])}</b><span class="mut">${p[2]}</span></span></label>`).join("");
$("f-tax-l").textContent=P[region].idL;sum()};
const sum=()=>{const pid=document.querySelector("input[name=plan]:checked")?.value||"live";const p=PLANS.find(x=>x[0]==pid);const base=p[3][region],d=base*disc,tax=(base-d)*P[region].tax,tot=base-d+tax;
$("s-item").textContent=C[$("f-course").value]+", "+p[1];$("s-base").textContent=fmt(region,base);$("s-disc-row").style.display=disc?"flex":"none";$("s-disc").textContent="− "+fmt(region,d);$("s-tax-l").textContent=P[region].taxL;$("s-tax").textContent=fmt(region,tax);$("s-tot").textContent=fmt(region,tot);$("paybtn").textContent="Submit enrolment · "+fmt(region,tot);
last={course:C[$("f-course").value]+", "+p[1],amt:fmt(region,tot),total:Math.round(tot*100)/100,plan:p[1]}};
$("f-region").onchange=e=>setReg(e.target.value);$("f-course").onchange=sum;$("pay").addEventListener("change",sum);
$("cp-go").onclick=()=>{const v=$("f-cp").value.trim().toUpperCase();if(v=="LAUNCH20"){disc=.2;$("cp-msg").textContent="20% launch discount applied."}else{disc=0;$("cp-msg").textContent=v?"That code isn't valid.":"Enter a code first."}sum()};
const WA="919292004435",wa=t=>"https://wa.me/"+WA+"?text="+encodeURIComponent(t);
// Enrolment is saved straight to the admin console; WhatsApp is optional.
$("pay").addEventListener("submit",async e=>{e.preventDefault();sum();const v=id=>$(id).value.trim(),nm=v("f-name").split(/\s+/)[0],ref="AIA-"+Date.now().toString().slice(-8)+Math.random().toString(36).slice(2,4).toUpperCase();
const btn=$("paybtn"),err=$("pay-err"),label=btn.textContent;btn.disabled=true;btn.textContent="Submitting…";err.textContent="";
const msg=["Hi, I just enrolled at Aii Academy.","Reference: "+ref,"Name: "+v("f-name"),"Course: "+last.course,"Amount payable: "+last.amt].join("\n");
try{const r=await fetch("/api/public/enrol",{method:"POST",headers:{"content-type":"application/json","x-requested-with":"aii"},body:JSON.stringify({ref,name:v("f-name"),email:v("f-mail"),phone:v("f-wa"),region,tax_id:v("f-tax"),course_code:$("f-course").value,course_label:last.course,plan:last.plan,term_number:1,amount:last.total,coupon:disc?"LAUNCH20":"",note:v("f-note")})});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"We couldn't save your enrolment.");}
catch(x){btn.disabled=false;btn.textContent=label;err.textContent=(x.message&&x.message!=="Failed to fetch"?x.message:"No internet connection?")+" Please try again in a moment.";return}
btn.disabled=false;btn.textContent=label;
$("r-wa").href=wa(msg);$("r-su").href="/student/?signup=1&"+new URLSearchParams({name:v("f-name"),email:v("f-mail"),wa:v("f-wa")});
$("r-h").textContent=(nm?"Thank you, "+nm+"! ":"Thank you! ")+"Your enrolment is received.";$("r-id").textContent=ref;$("r-c").textContent=last.course;$("r-a").textContent=last.amt;location.hash="enrolled";scrollTo(0,0)});
// mentor chat
const R={"what should i learn today?":"Today: 10 minutes on bank reconciliation, then find the last planted mistake in your November ledger. After that, a 2-minute teach-back on input VAT.","explain vat simply":"VAT is tax added at each step of a sale. You collect it on what you sell (output VAT), subtract what you paid on what you bought (input VAT), and pay the difference. In the UAE the rate is 5%.","my progress":"4 of 12 skills mastered. Bank reconciliation is 2 of 3 tasks done. Your virtual company internship unlocks after the VAT skill.","explain vat in malayalam":"VAT എന്നത് ഓരോ വിൽപ്പനയിലും ചേർക്കുന്ന നികുതിയാണ്. നിങ്ങൾ വിൽക്കുമ്പോൾ VAT ഈടാക്കുന്നു, വാങ്ങുമ്പോൾ VAT നൽകുന്നു. ഈ രണ്ടിന്റെയും വ്യത്യാസമാണ് സർക്കാരിന് അടയ്ക്കേണ്ടത്. UAE-യിൽ നിരക്ക് 5% ആണ്.","talk to a coach":"I've passed your chat to Coach Anwar with your lab history attached. Expect a reply on WhatsApp within 2 hours."};
const add=(t,me)=>{const d=document.createElement("div");d.className="m"+(me?" me":"");d.textContent=t;$("log").appendChild(d);$("log").scrollTop=1e6};
const ask=t=>{add(t,true);setTimeout(()=>add(R[t.toLowerCase()]||"Good question. I'll answer from your course notes and lab, and flag it for your coach if I'm unsure."),450)};
add("Hi Fathima, welcome back. You're 1 mistake away from finishing bank reconciliation.");
$("quick").addEventListener("click",e=>{if(e.target.tagName=="BUTTON")ask(e.target.textContent)});
$("send").addEventListener("submit",e=>{e.preventDefault();const v=$("msg").value.trim();if(v){ask(v);$("msg").value=""}});
// skill map
const SK=[["AI prompting","done"],["Invoice capture","done"],["Expense categories","done"],["Excel with AI","done"],["Bank reconciliation","now"],["VAT and GST","lock"],["MIS reports","lock"],["Tally and Odoo data","lock"],["Virtual company","lock"],["Teach-back","lock"],["AI interview","lock"],["Month-end capstone","lock"]];
$("skills").innerHTML=SK.map(s=>`<div class="sk ${s[1]}"><b>${s[0]}</b><span style="font-size:13px">${s[1]=="done"?"Mastered":s[1]=="now"?"Learning now":"Locked"}</span></div>`).join("");
// illustrative QR
{let s=4182,cells="";const f=(x,y)=>`<rect x="${x}" y="${y}" width="7" height="7" fill="#141414"/><rect x="${x+1}" y="${y+1}" width="5" height="5" fill="#fff"/><rect x="${x+2}" y="${y+2}" width="3" height="3" fill="#141414"/>`;
for(let y=0;y<25;y++)for(let x=0;x<25;x++){if((x<8&&y<8)||(x>16&&y<8)||(x<8&&y>16))continue;s=s*16807%2147483647;if(s%2)cells+=`<rect x="${x}" y="${y}" width="1" height="1" fill="#141414"/>`}
$("qr").innerHTML=cells+f(0,0)+f(18,0)+f(0,18)}
$("share").addEventListener("click",e=>{e.preventDefault();navigator.clipboard?.writeText("aiiacademy.in/passport/AIA-KL-2026-0418").then(()=>e.target.textContent="Link copied",()=>e.target.textContent="aiiacademy.in/passport/AIA-KL-2026-0418")});
document.querySelectorAll("[data-take]").forEach(b=>b.addEventListener("click",()=>{b.textContent="Taken";b.disabled=true}));
$("biz").addEventListener("submit",e=>{e.preventDefault();const link=wa(["Business request · Aii Academy","Company: "+$("b-name").value.trim(),"Need: "+$("b-type").value,$("b-msg").value.trim()?"Details: "+$("b-msg").value.trim():""].filter(Boolean).join("\n"));window.open(link,"_blank","noopener");$("b-ok").innerHTML=`WhatsApp opened with your request. Press send, and our team replies within one working day. Didn't open? <a href="${link}" target="_blank" rel="noopener">Send it here</a>.`});

// ===== 15 TOOLS =====
const TOOLS=[
["simoffice","AI SimOffice","Learn the real job, not just theory","Work simulator"],
["daily-check","2-minute daily check","Feedback every day, not only at exams","Daily feedback"],
["coach","Coach radar","Personal attention for every learner","For coaches"],
["path","Personal pace path","Fast or slow, everyone moves at their own speed","Adaptive path"],
["careers","Career explorer","See real roles and how close you are","Career guidance"],
["passport","Skill passport with work replay","Proof of ability, not attendance","Proof of skill"],
["money","First salary simulator","Money skills schools skip","Finance skills"],
["roleplay","AI role-play coach","Practise interviews, calls and tough talks","Soft skills"],
["mentor","WhatsApp micro-learning","10 minutes a day for working adults","Lifelong learning"],
["parents","Weekly family note","Parents stay in the loop, even from the Gulf","Family connect"],
["wellbeing","Wellbeing check-in","Stress noticed early, privately","Wellbeing"],
["tools","Live curriculum updates","Courses change with the job market","Always current"],
["startup","Startup sandbox","Test an idea and pitch to AI investors","Entrepreneurship"],
["mentor","Mother-tongue tutor","Explanations in Malayalam or English","Language"],
["earn","Local business projects","Solve real problems for local firms","Real projects"]];
$("tgrid").innerHTML=TOOLS.map((t,i)=>`<a class="tl" href="#${t[0]}"><em>${i+1}. ${t[3]}</em><b>${t[1]}</b><small>${t[2]}</small></a>`).join("")+`<a class="tl" href="#skill-score" style="border-color:rgba(196,181,253,.35)"><em>Free</em><b>AI Skill Score</b><small>Your AI readiness in 5 minutes</small></a>`;

// Skill score
const SQ=[["How often do you use AI tools at work?",["Never","Sometimes","Daily"]],["Can you write a prompt that gets a usable result first time?",["No","Sometimes","Usually"]],["Have you automated any task (reports, follow-ups, entries)?",["No","One or two","Several"]],["Do you check AI output for errors before using it?",["No","Sometimes","Always"]],["Could you explain to your manager how AI saves time in your role?",["No","Roughly","Clearly"]]];
$("ss-form").innerHTML=SQ.map((q,i)=>`<div class="q"><p>${i+1}. ${q[0]}</p>${q[1].map((o,j)=>`<label><input type="radio" name="sq${i}" value="${j}">${o}</label>`).join("")}</div>`).join("");
$("ss-form").addEventListener("change",()=>{const a=SQ.map((_,i)=>document.querySelector(`input[name=sq${i}]:checked`));const done=a.filter(Boolean);const sc=Math.round(done.reduce((s,x)=>s+ +x.value,0)/(SQ.length*2)*100);
$("ss-num").textContent=done.length<SQ.length?`${done.length}/5`:sc;$("ss-bar").style.width=(done.length<SQ.length?0:sc)+"%";
if(done.length==SQ.length){const weak=SQ.map((q,i)=>[q,+a[i].value]).sort((x,y)=>x[1]-y[1]).slice(0,3).map(x=>["Daily AI use","Prompt writing","Task automation","Checking AI output","Explaining AI value"][SQ.indexOf(x[0])]);$("ss-tip").innerHTML=`<b>Learn first:</b> ${weak.join(", ")}.<br><a class="btn" style="margin-top:12px" href="#simoffice">Try a free SimOffice task</a>`}});

// SimOffice
const ST=[["9:05 am","Reconcile November bank statement","42 lines. Two entries look wrong.","Good catch on the duplicate cheque. You missed the bank charge of AED 52: check fees lines first."],["11:30 am","Reply to an unhappy customer","Invoice INV-2231 was sent twice. Customer is upset on WhatsApp.","Polite and clear. Add a fixed timeline next time: \"corrected invoice by 3 pm today\"."],["2:00 pm","VAT summary for October","Use the sales and purchase registers in the lab.","Output and input VAT are right. Format the summary as a table for the boss."]];
let soDone=0;$("so-tasks").innerHTML=ST.map((t,i)=>`<div class="task2"><span class="mut">${t[0]}</span><b>${t[1]}</b><span>${t[2]}</span><br><button class="btn ghost" data-so="${i}">Submit task</button></div>`).join("");
$("so-tasks").addEventListener("click",e=>{const b=e.target.closest("[data-so]");if(!b)return;b.disabled=true;b.textContent="Submitted";soDone++;$("so-score").textContent=soDone+"/3";if(soDone==1)$("so-review").innerHTML="";const p=document.createElement("p");p.textContent="Rahim: "+ST[+b.dataset.so][3];$("so-review").appendChild(p)});

// Daily check
const DQ=[["Input VAT is the VAT you…",["charge customers","pay on purchases","pay as salary tax"],1,"Input VAT is paid on purchases and can be reclaimed."],["UAE standard VAT rate is…",["5%","12%","18%"],0,"The UAE standard rate is 5%."],["Best first step in a bank reconciliation?",["Delete old entries","Match opening balances","Call the bank"],1,"Always start by matching opening balances."]];
let dqi=0,dqs=0;const dq=()=>{if(dqi>=DQ.length){$("dc").innerHTML=`<h3>${dqs}/3 today</h3><p>${dqs==3?"All clear. Tomorrow's check moves to MIS reports.":"Your mentor added a 5-minute recap on the topic you missed."}</p><button class="btn ghost" id="dc-r">Try again</button>`;$("dc-r").onclick=()=>{dqi=0;dqs=0;dq()};return}const q=DQ[dqi];$("dc").innerHTML=`<p class="mut">Question ${dqi+1} of 3</p><h3>${q[0]}</h3><div class="moods">${q[1].map((o,j)=>`<button data-a="${j}">${o}</button>`).join("")}</div><p id="dc-f" style="margin:12px 0 0"></p>`};
$("dc").addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b||$("dc").dataset.lock)return;const q=DQ[dqi],ok=+b.dataset.a==q[2];if(ok)dqs++;$("dc-f").textContent=(ok?"Correct. ":"Not quite. ")+q[3];$("dc").dataset.lock=1;setTimeout(()=>{delete $("dc").dataset.lock;dqi++;dq()},1400)});dq();

// Coach radar
const CR=[["Arjun M.","Bank reconciliation","var(--red)","3 failed attempts in 2 days","Book a 10-minute call"],["Sneha K.","Meta ads targeting","var(--gold)","No login for 5 days","Send a WhatsApp nudge"],["Fathima R.","VAT summary","var(--gold)","Slow on dates, scoring 60%","Assign a planted-mistake drill"],["Rahul P.","Ahead of plan","var(--ok)","Mastered 2 skills this week","Offer a paid micro-task"]];
$("cr").innerHTML=CR.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td><span class="dot" style="background:${r[2]}"></span>${r[3]}</td><td>${r[4]}</td><td><button class="btn ghost" data-take>Done</button></td></tr>`).join("");
$("cr").addEventListener("click",e=>{const b=e.target.closest("[data-take]");if(b){b.textContent="Done ✓";b.disabled=true}});

// Careers
const CX=[["AI Accounts Officer","Kerala, UAE",["AI prompting","Invoice capture","Bank reconciliation","VAT and GST"]],["AI Sales Executive","Kerala, UAE",["AI prompting","WhatsApp follow-ups","CRM pipeline"]],["Performance Marketing Executive","Remote, Dubai",["AI content","Meta ads","SEO and AI search"]],["Operations Manager (AI)","UAE",["SOPs and automation","KPI dashboards","AI customer service"]],["Startup Analyst","Kochi, Bengaluru",["Market sizing","Financial projections","Pitch decks"]],["AI Bookkeeper, freelance","Remote",["AI prompting","Invoice capture","Expense categories"]]];
const MINE=["AI prompting","Invoice capture","Expense categories","Excel with AI"];
const cx=()=>{const q=$("cx-q").value.toLowerCase();$("cx").innerHTML=CX.filter(c=>(c[0]+c[1]+c[2].join()).toLowerCase().includes(q)).map(c=>{const m=Math.round(c[2].filter(s=>MINE.includes(s)).length/c[2].length*100);return`<div class="tl"><em>${m}% match</em><b>${c[0]}</b><small>${c[1]}</small><div class="meter" style="margin:10px 0"><i style="width:${m}%"></i></div><small>Needs: ${c[2].join(", ")}</small></div>`}).join("")||`<p class="mut">No roles match that search.</p>`};
$("cx-q").addEventListener("input",cx);cx();

// Money
const inr=n=>"₹"+Math.round(n).toLocaleString("en-IN");
const money=()=>{const s=+$("m-sal").value,r=+$("m-rent").value,p=+$("m-save").value,y=+$("m-rate").value;const save=s*p/100,left=Math.max(0,s-r-save);
$("m-sal-v").textContent=inr(s);$("m-rent-v").textContent=inr(r);$("m-save-v").textContent=p+"% · "+inr(save);$("m-rate-v").textContent=y+"%";
const i=y/1200,n=60,fv=i?save*((1+i)**n-1)/i:save*n;$("m-out").textContent=inr(fv);
const rows=[["Rent and bills",r],["Savings",save],["Everything else",left]];$("m-bars").innerHTML=rows.map(x=>`<div class="bar"><span>${x[0]}</span><span><i style="width:${s?Math.min(100,x[1]/s*100):0}%"></i></span><span>${inr(x[1])}</span></div>`).join("");
$("m-note").textContent=r+save>s?"Rent and savings are more than the salary. Lower one of them.":`You put in ${inr(save*n)} over 5 years; growth adds ${inr(fv-save*n)}.`};
["m-sal","m-rent","m-save","m-rate"].forEach(id=>$(id).addEventListener("input",money));money();

// Role-play
const RP={int:["Interviewer · Finance manager, Dubai",["Tell me about yourself in 30 seconds.","How would you use AI to speed up month-end close?","Why should we hire you over someone with more experience?"]],cust:["Customer · Hotel guest, Alleppey",["I was charged twice for my booking! This is unacceptable.","I don't want excuses. When will I get my money back?","Fine. What will you do so this doesn't happen again?"]],sal:["HR manager · Trading company",["We can offer AED 4,000 a month. Does that work?","That's above our budget. What makes you worth more?","Let's say AED 4,500 with a review in 6 months. Deal?"]]};
let rpS="int",rpI=0,rpScore=[];const rpAdd=(t,me)=>{const d=document.createElement("div");d.className="m"+(me?" me":"");d.textContent=t;$("rp-log").appendChild(d);$("rp-log").scrollTop=1e6};
const rpStart=s=>{rpS=s;rpI=0;rpScore=[];$("rp-log").innerHTML="";$("rp-top").textContent=RP[s][0];$("rp-score").textContent="";document.querySelectorAll("#rp-pick button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s==s));rpAdd(RP[s][1][0])};
$("rp-pick").addEventListener("click",e=>{const b=e.target.closest("[data-s]");if(b)rpStart(b.dataset.s)});
$("rp-send").addEventListener("submit",e=>{e.preventDefault();const v=$("rp-msg").value.trim();if(!v||rpI>=3)return;rpAdd(v,true);$("rp-msg").value="";const w=v.split(/\s+/).length;const pol=/please|thank|sorry|understand|happy to/i.test(v)?1:0;rpScore.push(Math.min(10,3+Math.min(w,40)/8+pol*2));rpI++;
setTimeout(()=>{if(rpI<3)rpAdd(RP[rpS][1][rpI]);else{const a=rpScore.reduce((x,y)=>x+y,0)/3;rpAdd("Thank you. That's all from me.");$("rp-score").innerHTML=`<b>Score ${a.toFixed(1)}/10.</b> ${a>7?"Clear and confident.":"Give longer, specific answers with one example each, and stay polite under pressure."}`}},500)});
rpStart("int");

// Parents
const PN={en:"<h3>Fathima's week</h3><p>Fathima finished 2 new skills this week: invoice capture and expense categories. She attended both live classes and completed 5 lab tasks.</p><p>Next week: bank reconciliation. Her coach says she is doing well and should slow down on dates.</p>",ml:"<h3>ഫാത്തിമയുടെ ഈ ആഴ്ച</h3><p>ഈ ആഴ്ച ഫാത്തിമ രണ്ട് പുതിയ കഴിവുകൾ പൂർത്തിയാക്കി. രണ്ട് ലൈവ് ക്ലാസുകളിലും പങ്കെടുത്തു, 5 ലാബ് ടാസ്കുകൾ ചെയ്തു.</p><p>അടുത്ത ആഴ്ച: ബാങ്ക് റീകൺസിലിയേഷൻ. അവൾ നന്നായി പഠിക്കുന്നുണ്ടെന്ന് കോച്ച് പറയുന്നു.</p>"};
const pl=l=>{$("pnote").innerHTML=PN[l];$("pl-en").setAttribute("aria-pressed",l=="en");$("pl-ml").setAttribute("aria-pressed",l=="ml")};$("pl-en").onclick=()=>pl("en");$("pl-ml").onclick=()=>pl("ml");pl("en");

// Wellbeing
const MO=["Great to hear. Keep your streak going, and take a proper break this weekend.","Thanks for checking in. Your mentor will keep this week's plan light.","Stress is common mid-course. Your plan for the next 3 days is now shorter. Want to talk to a coach?","Thank you for telling us. A coach will message you privately today. If you feel unsafe, please contact someone you trust or local emergency services now."];
$("moods").addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(!b)return;document.querySelectorAll("#moods button").forEach(x=>x.setAttribute("aria-pressed",x==b));$("mood-out").textContent=MO[+b.dataset.m]});

// Startup sandbox
$("st-form").addEventListener("submit",e=>{e.preventDefault();const idea=$("st-idea").value.trim()||"your idea",who=$("st-who").value.trim()||"your customers",how=$("st-how").value.trim()||"your model";
const P=[["Asha · Market investor",`How many ${who} would pay for "${idea}" in year one? Bring one real number, not a guess.`,7],["Omar · Gulf angel",`"${how}" sounds thin. What stops customers booking directly after the first time?`,6],["Priya · Product investor","What's the smallest version you can test with 10 paying customers in 2 weeks?",8]];
const t=document.createElement("div");P.forEach(p=>{const d=document.createElement("div");d.className="task2";const b=document.createElement("b");b.textContent=p[0]+" · "+p[2]+"/10";const s=document.createElement("span");s.textContent=p[1];d.append(b,s);t.appendChild(d)});
$("st-out").innerHTML="<h3>The panel</h3>";$("st-out").appendChild(t);const avg=document.createElement("p");avg.style.marginTop="12px";avg.innerHTML="<b>Panel score 7/10.</b> Answer the three questions to unlock the next round.";$("st-out").appendChild(avg)});

// cinematic layer: scroll reveal, spotlight cards, app bar shadow, hero phone, neural canvas, counters
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px"});
function reveal(){document.querySelectorAll(".view.on .rv:not(.in)").forEach(el=>io.observe(el))}
document.addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest(".spot");if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty("--x",e.clientX-r.left+"px");c.style.setProperty("--y",e.clientY-r.top+"px")},{passive:true});
const top=$("top");addEventListener("scroll",()=>top.classList.toggle("scrolled",scrollY>8),{passive:true});
{const sc=[...document.querySelectorAll("#screens .scr")];let k=0;setInterval(()=>{if(document.hidden)return;sc[k].classList.remove("on");k=(k+1)%sc.length;sc[k].classList.add("on")},3400)}
{const cv=$("net"),x=cv.getContext("2d"),still=matchMedia("(prefers-reduced-motion:reduce)").matches;let W,H,pts=[];
const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=cv.offsetWidth;H=cv.offsetHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);const n=Math.round(Math.min(70,W*H/16000));pts=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25}))};
const draw=()=>{x.clearRect(0,0,W,H);for(const p of pts){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1}
for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){const a=pts[i],b=pts[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<130){x.strokeStyle=`rgba(196,181,253,${.16*(1-d/130)})`;x.lineWidth=1;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}
for(const p of pts){x.fillStyle="rgba(232,121,249,.55)";x.beginPath();x.arc(p.x,p.y,1.6,0,7);x.fill()}};
const loop=()=>{if($("v-home").classList.contains("on")&&!document.hidden)draw();if(!still)requestAnimationFrame(loop)};
size();addEventListener("resize",size);loop()}
$("yr").textContent=new Date().getFullYear();

// Top 3 point holders (students who opted in to the leaderboard) and any festival event.
(async()=>{try{const r=await fetch("/api/public/top").then(x=>x.ok?x.json():null);if(!r)return;
const E=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
if(r.top&&r.top.length){$("podium").innerHTML=r.top.map(t=>`<div class="card p${t.rank}"><span class="md">${["🥇","🥈","🥉"][t.rank-1]}</span><b>${E(t.name)}</b><small>${E(t.course)}</small><span class="pts">${Number(t.xp).toLocaleString("en-IN")}</span><small>points</small></div>`).join("");$("topband").hidden=false;$("topband").querySelectorAll(".rv").forEach(x=>x.classList.add("in"))}
if(r.festival){const f=$("festbar");f.textContent=`🎉 ${r.festival.name}: ${r.festival.x}× points for students until ${r.festival.end}${r.festival.note?" · "+r.festival.note:""}`;f.hidden=false}}catch{}})();

// Aii Tasks: the kinds of task businesses can post (from the API).
fetch("/api/public/task-templates").then(x=>x.ok?x.json():null).then(r=>{if(!r)return;const E=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
$("tchips").innerHTML=r.templates.map(t=>`<span>${t.icon} ${E(t.title)}</span>`).join("")}).catch(()=>{});

// Aii candidates: students who made their verified work history public (from the API). The band explains it until there are some.
fetch("/api/public/candidates").then(x=>x.ok?x.json():null).then(r=>{if(!r||!r.candidates.length)return;const E=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ini=n=>String(n).trim().split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase(),pl=(n,w)=>`${n} ${w}${n===1?"":"s"}`;
$("cands").innerHTML=r.candidates.slice(0,3).map(c=>`<a class="card cand in" href="/candidates/?id=${E(c.slug)}"><div class="cr"><span class="av">${E(ini(c.name))}</span><div><h3>${E(c.name)}</h3><span class="small mut">${E(c.headline||c.courses.join(" · "))}${c.city?" · "+E(c.city):""}</span></div></div>
<div class="vl"><span class="cv-ok">✔ ${pl(c.tasks,"verified paid task")}</span>${c.rating?`<span class="cv-st">★ ${c.rating}</span><span>from ${pl(c.ratings,"business")}</span>`:""}</div><div class="vl" style="margin-top:6px"><span>📚 ${pl(c.weeksDone,"week")} finished</span>${c.skills?`<span>🧩 ${pl(c.skills,"skill")} proven</span>`:""}</div></a>`).join("")}).catch(()=>{});

rows();opts();go();
}
