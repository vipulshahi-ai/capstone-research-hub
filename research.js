/* Shared research workflow. Drafts stay local; confirmed records come from Sheets. */
const API=(window.CAPSTONE_CONFIG||{}).apiUrl||'https://script.google.com/macros/s/AKfycbx0OZPzIwgfNCkqVyfSg9wJqBN_dM2AzS2CD8sea0ZwpkrMgA3OY0CJrF8flbCJG2WMHw/exec';
const teams=[{id:'SoAI-092',title:'Face Recognition Attendance',students:['Prakriti Kumari','Prakriti Singh']},{id:'LA7187',title:'Traffic Control with Agentic AI',students:['Manthan Mehra','Ayush Mehta']},{id:'SoAI-424',title:'Smart Video Learning Assistant',students:['Aman Kaushal','Vedant Kasaudhan']}];
const field=(key,label,column,type='textarea',required=true,options=[])=>({key,label,column,type,required,options});
const definitions={
 problem:{title:'1 · Identify the problem',action:'saveProblem',collection:'problems',idColumn:'Record ID',help:'Describe a specific, testable problem. Agree scope with your guide before building. Save the shared Drive folder here; share PDFs only when their licence permits.',fields:[field('statement','Problem statement','Problem Statement'),field('motivation','Who faces this problem, and why does it matter?','Motivation'),field('question','Research question','Research Question'),field('objectives','Measurable objectives','Objectives'),field('scope','Scope and exclusions','Scope'),field('driveFolder','Team Drive folder link','Drive Folder','url',false)]},
 search:{title:'2 · Search and record',action:'saveSearch',collection:'searches',idColumn:'Record ID',help:'Combine task, method and evaluation keywords. Open Google Scholar, inspect results, then record what you found. Check publisher pages to verify venue and publication type.',fields:[field('query','Search query / keywords','Query','text'),field('date','Search date','Search Date','date'),field('notes','Filters, useful results and next search','Notes','textarea',false)]},
 paper:{title:'3 · Screen and organise papers',action:'savePaper',collection:'papers',idColumn:'Paper ID',help:'Read the title and abstract before downloading. Record include/exclude and the reason. Included papers count towards 30 journals + 10 conferences; excluded papers remain in the screening record. Add a legally shared Drive PDF link when available.',fields:[field('title','Paper title','Title','text'),field('authors','Author names','Authors','text'),field('year','Publication year','Year','number'),field('type','Publication type','Type','select',true,['Journal','Conference']),field('venue','Journal or conference name','Venue','text'),field('sourceUrl','DOI / publisher / legal source URL','DOI or Legal Link','url'),field('relevance','Relevance to our research question','Relevance Rationale'),field('screeningNotes','Title and abstract screening / decision reason','Screening Notes'),field('status','Screening decision','Screening Status','select',true,[['Screened','Include'],['Rejected','Exclude']]),field('driveUrl','Shared Drive PDF link (optional)','Drive Link','url',false)]},
 review:{title:'4 · Read and build the literature review',action:'saveReview',collection:'reviews',idColumn:'Paper ID',help:'Use your own words. Include metric values and test conditions in Results. Use “Not reported” when a paper does not provide a detail. Reading saves an in-progress review; Complete means every field has been checked against the paper.',fields:[field('paperId','Included paper','Paper ID','paper'),field('task','Research task / objective','Research Task'),field('algorithm','Algorithm or method','Algorithm or Method'),field('dataset','Dataset, size and train/test split','Dataset'),field('metrics','Evaluation metrics','Metrics'),field('result','Results with values and experimental context','Result'),field('limitations','Limitations and threats to validity','Limitations'),field('gap','Relevance / unresolved gap for our project','Research Gap'),field('status','Reading status','Review Status','select',true,['Reading','Complete'])]},
 gap:{title:'5 · Synthesize related work and identify the gap',action:'saveGap',collection:'gaps',idColumn:'Record ID',help:'Group studies by approach, compare findings, and explain the gap supported by the evidence. Cite Paper IDs. This supports the final team methodology and related-work section.',fields:[field('synthesis','Related-work synthesis: agreements, differences, trends','Synthesis'),field('gap','Evidence-backed research gap','Research Gap'),field('contribution','Proposed contribution and how to evaluate it','Proposed Contribution'),field('paperIds','Supporting Paper IDs, separated by commas','Supporting Paper IDs','text')]},
 methodology:{title:'6 · Submit the methodology plan',action:'saveMethodology',collection:'methodologies',idColumn:'Record ID',help:'Describe the study plan here. Finished code is not needed for plan approval. Each student submits an individual draft. After both drafts have approval, agree one Final Team Version. Keep code and results work moving in Steps 7-10 while reviews are pending.',fields:[field('submissionType','Submission type','Submission Type','select',true,['Individual Draft','Final Team Version']),field('comparison','For the final team version: what was kept or changed from each draft, and why?','Comparison Notes','textarea',false),field('scope','Method scope and boundary','Method Scope'),field('workflow','System workflow / architecture','System Workflow'),field('dataRecord','Data source, licence, consent and permissions','Data and Permission Record'),field('method','Proposed method / algorithm','Proposed Method'),field('baselines','Baseline method(s) for comparison','Baseline Methods'),field('evaluation','Evaluation design and test cases','Evaluation Plan'),field('metrics','Metrics, success criteria and claimed outcomes','Metrics and Success Criteria'),field('protocol','Experiment protocol','Experiment Protocol'),field('reproducibility','Reproducibility and environment','Reproducibility and Environment'),field('contribution','Contribution claim','Contribution Claim'),field('evidenceFolder','Methodology evidence folder','Evidence Folder','url')]},
 setup:{title:'7 · Set up reproducible workspace',action:'saveSetup',collection:'setups',idColumn:'Record ID',help:'Keep one team record. Record the repository, exact checkpoint, simple run instructions and evidence location. You can submit this step while other steps await guide review; link the final team method when available.',fields:[field('status','Setup status','Setup Status','select',true,['In progress','Ready for guide review']),field('methodologyId','Final team methodology (link when available)','Final Methodology ID','methodology',false),field('repositoryUrl','Team GitHub repository URL','Repository URL','url',false),field('checkpointUrl','GitHub commit or release URL for this checkpoint','Setup Checkpoint URL','url',false),field('readme','Briefly describe what your README says: project aim, how to run, and evidence location','README and Run Instructions'),field('environmentFile','Enter the file name or GitHub file link for dependencies, for example requirements.txt','Dependency / Environment File','text'),field('configuration','Configuration and fixed random seed','Configuration and Fixed Seed'),field('evidenceUrl','Drive evidence folder: raw outputs, tables, figures and logs','Evidence Archive URL','url',false),field('roles','Implementation and evidence roles for both members','Implementation Roles')]},
 result:RESULT_DEFINITION,
 publication:{title:'9 · Publication readiness',action:'savePublication',collection:'publications',idColumn:'Record ID',help:'Keep one team record. Save In progress while preparing; choose Ready for guide review only when the novelty comparison, claim limits and reproducibility evidence are complete. The guide checks novelty and reproducibility separately.',fields:[field('status','Readiness status','Readiness Status','select',true,['In progress','Ready for guide review']),field('title','Working paper title','Working Paper Title','text'),field('keywords','Keywords, separated by commas','Keywords','text'),field('contribution','One-sentence contribution claim','Contribution Claim'),field('closestPaperIds','Three closest included Paper IDs, separated by commas','Closest Paper IDs','text'),field('novelty','Novelty comparison: what is different from each closest paper, and how will we measure it?','Novelty Comparison'),field('boundaries','Claim boundaries: what the study supports and does not support','Claim Boundaries'),field('ethics','Ethics, consent, privacy and permissions record','Ethics, Consent and Permissions'),field('dataRecord','Data source, licence and access record','Data and Licence Record'),field('codeUrl','Verified GitHub checkpoint URL from Step 7','Code Version URL','url',false),field('environment','Environment, seeds and reproduction steps from Step 7','Environment, Seeds and Reproduction Steps'),field('evidenceUrl','Evidence archive folder: raw outputs, tables, figures and logs','Evidence Archive URL','url'),field('authors','Proposed author order and each author’s contribution','Author Order and Contributions'),field('venuePlan','2–3 suitable venue candidates and scope match; verify Scopus status only at submission','Venue Plan')]},
 draft:{title:'10 · Prepare conclusion and first draft',action:'saveDraft',collection:'drafts',idColumn:'Record ID',help:'Start the sections that do not depend on final results now. Keep one tracker record for each paper section. Use Ready for guide review only when the linked document and a concise evidence-backed summary are ready.',fields:[field('section','Paper section','Paper Section','select',true,['Title, keywords and authors','Abstract','Introduction and problem','Related work','Methodology','Results','Discussion and limitations','Conclusion and future work','Declarations and submission checklist']),field('workStatus','Work Status','Work Status','select',true,['In progress','Ready for guide review']),field('documentUrl','Shared team manuscript link (Google Docs or Drive)','Document URL','url',false),field('evidenceUrl','Supporting results, figures or evidence link','Evidence URL','url',false),field('summary','What is ready, what evidence it uses, and what remains?','Section Summary')]},
 interaction:{title:'Record guide interaction',action:'addInteraction',collection:'interactions',idColumn:'Interaction ID',help:'Record online or offline discussion and concrete next actions. Guide approval is recorded by the guide in the tracker.',fields:[field('date','Meeting date','Date','date'),field('mode','Mode','Mode','select',true,['Online','Offline']),field('feedback','Discussion and feedback','Feedback'),field('actionItems','Next actions, owners and due dates','Action Items')]}
};
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function readJSON(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback;}catch{return fallback;}}
let team=teams.find(t=>t.id===readJSON('capstone-research-hub-v2',{}).activeProjectId)||teams[0];
const emptyData=()=>({grades:[],actions:[],papers:[],reviews:[],problems:[],searches:[],gaps:[],methodologies:[],setups:[],results:[],publications:[],drafts:[],interactions:[]});
let shared=emptyData(),connected=false,busy=false,activeKind='problem',guideView=false,guideAccessCode='';
let drafts=readJSON('capstone-research-drafts-v3',{});
const dateToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const draftKey=kind=>team.id+':'+kind;
const safeURL=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:'';}catch{return '';}};
const link=(url,label)=>safeURL(url)?`<a href="${esc(safeURL(url))}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`:esc(label);
function guideDecision(row){
 if(['Work Status','Setup Status','Readiness Status'].some(key=>row?.[key]==='In progress'))return {approval:'Pending',tone:'reading',label:'Student work in progress'};
 const approval=String(row?.['Submission Type']==='Final Team Version'?row?.['Final Team Approval']||'Pending':row?.['Guide Approval']||'Pending').trim();
 if(approval==='Approved')return {approval,tone:'approved',label:'Approved'};
 if(approval==='Revise')return {approval,tone:'revise',label:'Revision required'};
 if(approval==='Superseded')return {approval,tone:'superseded',label:'History'};
 if(String(row?.['Review Status']||'').trim()==='Reading')return {approval:'Pending',tone:'reading',label:'Student work in progress'};
 return {approval:'Pending',tone:'pending',label:'Awaiting guide review'};
}
function guideFlag(row){
 const decision=guideDecision(row),icon=decision.tone==='approved'||decision.tone==='revise'?'●':decision.tone==='superseded'?'—':'○';
 return `<span class="guide-flag guide-flag-${decision.tone}"><span aria-hidden="true">${icon}</span>${esc(decision.label)}</span>`;
}
function guideFeedback(row,recordLabel='review'){
 const decision=guideDecision(row);
 if(decision.tone==='superseded'){
  const note=String(row?.['Guide Feedback']||'This earlier record is retained for history only. Work from the latest submitted version.');
  return `<div class="guide-feedback guide-feedback-superseded"><strong>Guide note</strong><p>${esc(note)}</p><small>This historical draft cannot be resubmitted.</small></div>`;
 }
 if(decision.tone!=='revise'){
  if(row?.['Guide Feedback']){
   const heading=decision.tone==='approved'?'Guide note':decision.tone==='reading'?'Guide feedback - continue your work':'Previous guide feedback - latest save awaits review';
   return `<div class="guide-feedback"><strong>${heading}</strong><p>${esc(row['Guide Feedback'])}</p></div>`;
  }
  return '';
 }
 const feedback=String(row?.['Guide Feedback']||`Please open this ${recordLabel}, make the requested corrections, then save to resubmit it for guide review.`);
 return `<div class="guide-feedback"><strong>Guide feedback</strong><p>${esc(feedback)}</p><small>Update this ${recordLabel}, then save to resubmit.</small></div>`;
}
function guideRecordLabel(kind){
 return kind==='result'?'result record':kind==='problem'?'problem statement':kind==='gap'?'research-gap synthesis':kind==='methodology'?'methodology plan':kind==='setup'?'reproducible-workspace record':kind==='publication'?'publication-readiness record':kind==='draft'?'paper-draft section':'review';
}
function showGuideNotice(row,recordLabel='review'){
 const notice=$('#guide-notice');if(!notice)return;
 if(!row){notice.hidden=true;notice.className='';notice.innerHTML='';return;}
 const decision=guideDecision(row);
 const feedback=String(row['Guide Feedback']||'');
 notice.hidden=false;notice.className=`guide-notice guide-notice-${decision.tone}`;
 if(decision.tone==='revise')notice.innerHTML=`<strong>🔴 Revision required</strong><p>${esc(feedback||`Please correct this ${recordLabel} before resubmitting it for guide approval.`)}</p><p class="helper">Make the corrections below and choose <strong>Save</strong> to resubmit this ${recordLabel} for guide approval.</p>`;
 else if(decision.tone==='superseded')notice.innerHTML=`<strong>— Superseded</strong><p>${esc(feedback||'This earlier record is retained for history. Please work from the latest submitted version.')}</p>`;
 else if(decision.tone==='approved')notice.innerHTML=`<strong>🟢 Guide approved</strong><p>This ${recordLabel} has passed the current guide check.</p>`;
 else if(decision.tone==='reading')notice.innerHTML=`<strong>◌ Student work in progress</strong><p>${recordLabel==='result record'?'Add real evidence. Choose Submit for guide review when ready.':recordLabel==='review'?'Finish reading this source. Choose Complete and save when ready.':'Keep filling this record. Choose Ready for guide review when the details and links are ready.'}</p>${feedback?`<p>${esc(feedback)}</p>`:''}`;
 else notice.innerHTML=`<strong>◌ Awaiting guide review</strong><p>Your latest saved ${recordLabel} is awaiting the guide’s decision.</p>`;
}
function saveDraft(kind,data){drafts[draftKey(kind)]=data;localStorage.setItem('capstone-research-drafts-v3',JSON.stringify(drafts));}
function methodologyFormRecord(data){
 const next={...data,submissionType:String(data.submissionType||'Individual Draft').trim()||'Individual Draft'};
 const saved=(shared.methodologies||[]).find(row=>String(row['Record ID'])===String(next.id));
 const savedType=String(saved?.['Submission Type']||'Individual Draft').trim()||'Individual Draft';
 // A different submission type is a separate record, never an edit to the source draft.
 return saved&&savedType!==next.submissionType?{...next,id:crypto.randomUUID(),revision:0}:next;
}
function resultFormRecord(data){
 const next={recordType:'Experiment Evidence',workStatus:'In progress',stage:'Pilot',execution:'Measured results',...data};
 const saved=(shared.results||[]).find(row=>String(row['Record ID'])===String(next.id));
 // A student's analysis is a separate record from a shared experiment or another student's work.
 return saved&&(saved.Owner!==next.owner||saved['Record Type']!==next.recordType)?{...next,id:crypto.randomUUID(),revision:0}:next;
}
function resultDraftConflict(data){
 if(data.recordType==='Experiment Evidence')return null;
 return (shared.results||[]).find(row=>String(row['Record ID'])!==String(data.id)&&row['Record Type']===data.recordType&&(data.recordType==='Final Team Synthesis'||row.Owner===data.owner))||null;
}
function resultTextForExisting(data,row){
 if(row.Owner!==data.owner||row['Record Type']!==data.recordType)throw new Error('Open the saved record first. Keep its student and record type.');
 return {...data,id:row['Record ID'],revision:row.Revision||0};
}
function startNewRecord(kind){
 const previous=formData();
 drafts[draftKey(kind)+':previous']=previous;
 const next={id:crypto.randomUUID(),revision:0,owner:team.students.includes(previous.owner)?previous.owner:team.students[0],date:dateToday(),...(kind==='methodology'?{submissionType:'Individual Draft'}:{}),...(kind==='result'?{recordType:previous.recordType||'Experiment Evidence',workStatus:'In progress'}:{})};
 saveDraft(kind,next);renderForm(kind,next);
 setMessage('#save-message','New record. I kept your previous form on this device.');
}
document.querySelector('main').innerHTML=`
 <section class="project-card"><div class="project-switch"><div><p class="eyebrow">THREE TEAMS · ONE GUIDED WORKFLOW</p><h2 id="team-title"></h2></div><label>Active project<select id="team-selector">${teams.map(t=>`<option value="${t.id}">${t.id} · ${esc(t.title)}</option>`).join('')}</select></label></div>
 <p>Keep one team study plan. Work on code, results and the paper together. Mark unfinished work clearly.</p>
 <form id="connect-form" class="connect-row"><label>Team access code or guide key<input id="access-code" type="password" autocomplete="off" required placeholder="Enter your team code or guide key"></label><button>Load shared records</button><button id="lock-team" type="button" class="secondary">Lock session</button></form><p id="connection-message" role="status">A team code can load and save its records. The guide key opens a read-only view of any team. Form drafts stay on this device.</p></section>
 <section class="metrics" id="metrics" aria-label="Confirmed shared progress"></section>
 <section class="panel" style="margin-bottom:18px"><h2>Your next steps</h2><p id="next-step"></p><div id="assignments"></div><p class="helper">Confirm the problem and screen sources → read and review → compare evidence and agree the gap. Each student targets 15 journals + 5 conferences. Quality and relevance matter; discuss any shortfall with your guide.</p></section>
 <section class="panel" aria-label="How to use the steps"><h2>You can work on these steps together</h2><ul><li><strong>Step 6: study plan.</strong> Say what you will build and how you will test it. Finished code is not needed for plan approval.</li><li><strong>Step 7: code and setup.</strong> Start In progress now. Leave the final-method link blank until it is available.</li><li><strong>Step 8: real results.</strong> Both members can use the same team experiment. Each member must add their own analysis and name their own work.</li><li><strong>Steps 9-10: paper.</strong> Check the claim and write the shared draft while other reviews are pending. Mark unfinished sections clearly. Add only real results.</li></ul><p class="helper">An open form lets you save work. It does not give guide approval. Keep one final team plan, one workspace and one shared paper. After both members submit their analysis, agree one final team result summary. If the team already has an approved method or saved results, use them. Do not restart or copy a teammate's analysis.</p></section>
 <nav id="steps" aria-label="Research steps">${Object.entries(definitions).map(([k,d])=>`<button type="button" data-step="${k}" class="secondary">${esc(d.title)}</button>`).join('')}</nav>
 <section class="panel" id="editor-panel"><h2 id="form-title"></h2><p id="form-help" class="helper"></p><aside id="methodology-guidance" class="methodology-guidance" hidden></aside><div id="guide-notice" hidden></div><form id="research-form"></form><p id="save-message" role="status"></p></section>
 <section class="panel results-overview"><h2>Results: individual work and team conclusion</h2><p class="helper">Evidence quality and understanding guide assessment; record counts are not marks. Student names are self-reported under the shared team code.</p><div id="result-progress" class="result-progress"></div><button id="export-results" type="button" class="secondary">Export result-analysis report</button><p class="helper">Download a readable report, open it and choose Print / save PDF.</p></section>
 <section class="panel" style="margin-top:18px"><div class="section-heading"><h2>Team research records</h2><button id="export-review" type="button" class="secondary">Export literature review CSV</button></div><p class="helper">Saved records appear below. Red entries need revision; green entries are approved; grey entries are in progress or retained history.</p><div id="records"></div></section>
 <section class="panel" style="margin-top:18px"><h2>University milestones</h2><p>University notice dated 10 December 2026: the deadline for problem identification, literature review, methodology, result analysis, conclusion and first draft was 10 December. The notice gives 12 December for presentation, viva and TRL/submission status. Your guide will examine each student and award marks out of 100. There is no separate reviewer.</p><p class="result-warning">ProjectFlow currently shows 11 December, 11:59 PM (IST) for the final stage. Finish before this portal cutoff while your guide confirms the difference with the coordinator.</p><p>Share three documents with your guide: the current research paper draft, its similarity/plagiarism report and its AI report. Use the same paper version for all three.</p><p class="helper">Keep your earlier submissions and dates. Fix the open comments and missing evidence. Use Step 7 for code and run details, Step 8 for measured results and your own analysis, and Step 10 for the shared paper. Arrange your presentation and viva with the guide. If you miss a deadline, email project.soai@galgotiasuniversity.edu.in and explain the reason. Check your marks and tasks below.</p></section>`;
const legacy=readJSON('capstone-research-hub-v2',{});
function setMessage(id,text){$(id).textContent=text;}
function updateProgress(){
 $('#result-progress').innerHTML=connected?resultProgress():'Load your team records to see result-analysis progress.';
 $('#team-title').textContent=team.title;$('#team-selector').value=team.id;
 const papers=shared.papers.filter(p=>p['Screening Status']!=='Rejected'),completed=shared.reviews.filter(r=>r['Review Status']==='Complete'&&papers.some(p=>p['Paper ID']===r['Paper ID']));
 const finalMethod=shared.methodologies.find(r=>r['Submission Type']==='Final Team Version');
 const methodStatus=finalMethod?(finalMethod['Final Team Approval']==='Approved'?'Final team version approved':finalMethod['Final Team Approval']==='Revise'?'Final team version needs revision':'Final team version awaiting guide'):shared.methodologies.length?'Individual drafts recorded; final needed':'Not started';
 const metrics=[['Included journals',papers.filter(p=>p.Type==='Journal').length+' / 30'],['Included conferences',papers.filter(p=>p.Type==='Conference').length+' / 10'],['Completed reviews',completed.length+' / 40'],['Drive links',papers.filter(p=>safeURL(p['Drive Link'])).length+' / '+papers.length],['Methodology',methodStatus]];
 $('#metrics').innerHTML=metrics.map(([label,value])=>`<article><span>${label}</span><strong>${connected?value:'—'}</strong></article>`).join('');
 const setup=(shared.setups||[])[0];
 $('#next-step').textContent=!connected?'Load your team records to see current progress.':!shared.problems.length?'Start with a problem statement and agree it with your guide.':papers.length<40?'Screen relevant sources, then review included papers in small batches.':!shared.methodologies.length?'Submit the individual methodology drafts: workflow, data/permissions, baselines and evaluation protocol.':!finalMethod?'Agree one final team plan after both drafts have approval. Continue Steps 7-10 now; leave the final-method link blank until it is available.':finalMethod['Final Team Approval']==='Revise'?'Fix the final team plan using the guide comment. Continue the workspace and paper. Record only real test results.':finalMethod['Final Team Approval']!=='Approved'?'Keep the final team method under guide review; continue the workspace, results and remaining literature work.':!setup?'Set up the team repository, reproducible checkpoint and evidence folder.':setup['Setup Status']!=='Ready for guide review'?'Finish the Step 7 record and request review. Continue real tests and paper writing while the review is pending.':completed.length<40?'Follow the approved team method and complete the remaining literature reviews.':'Follow the approved team method, keep the workspace current and preserve experiment evidence.';
 $('#assignments').innerHTML=team.students.map(owner=>`<p><strong>${esc(owner)}</strong> · ${connected?papers.filter(p=>p.Owner===owner).length:0}/20 included papers · 15 journals + 5 conferences target</p>`).join('');
}
const methodologyGuidance={
 'SoAI-092':{title:'Face Recognition Attendance — current scope check',items:['Keep the approved classroom workflow: authenticated login, FaceNet-style facial embedding verification, a threshold decision, unknown-face rejection and duplicate-attendance control.','Record consented participants or an approved research dataset, who may access biometric data, and retention/deletion controls. Do not store raw facial data in a public folder.','Evaluate recognition accuracy, unknown-face rejection, duplicate-entry prevention and response time. Photo/video liveness or anti-spoofing must remain out of scope unless the guide approves a formal scope update.']},
 'LA7187':{title:'Traffic Control with Agentic AI — current scope check',items:['Define one SUMO corridor or junction with one reversible-lane decision, demand inputs and safety/clearance rules before a lane switch.','Compare the same scenarios against fixed-time signals, adaptive signals and a reactive lane-allocation baseline. Keep bollards as simulated actuation or a supporting prototype, not a deployment claim.','Predefine demand scenarios and report average delay, queue length, travel time, congestion duration and lane-switch stability/safety. Keep the study within its recorded simulation scope.']},
 'SoAI-424':{title:'Smart Video Learning Assistant — current scope check',items:['Use the recorded scope: English YouTube learning videos with available captions/transcripts. Record source selection, permissions and how data is split or sampled.','Compare sentence-embedding semantic segmentation with fixed-length chunks. Keep note/quiz support secondary to the primary timestamp-retrieval question.','Evaluate segment boundaries separately with annotated ground truth or a benchmark (for example Boundary F1, Pk or WindowDiff), and retrieval with a query/relevance set (for example Recall@k or MRR). Do not use cosine similarity to generated notes as the primary validity measure.']}
};
function renderMethodologyGuidance(kind){
 const box=$('#methodology-guidance');
 if(kind==='result'){box.hidden=false;box.innerHTML=resultGuidance();return;}
 if(kind==='setup'){
  box.hidden=false;box.innerHTML=`<p class="eyebrow">SIMPLE GITHUB + EVIDENCE GUIDE</p><h3>Complete this in order — no coding experience is assumed</h3><ol><li><strong>Create one private GitHub repository for the team.</strong> Name it clearly, for example <em>soai-424-video-learning</em>. Add both teammates and the guide. Never upload passwords, API keys, private videos, faces, or restricted datasets.</li><li><strong>Add a short README.md.</strong> Write: project aim, team members, data source/permission, how to install, how to run, and where evidence is stored. Describe your current study plan. Link the final team method when available. You can start this workspace while the plan awaits review. Do not claim results that you have not measured.</li><li><strong>Add the files needed to repeat the work.</strong> Include the code/notebook, a dependency file such as <em>requirements.txt</em>, one configuration file, and the fixed random seed. If code is not ready, keep this step as a checklist in the README and save the workspace record as In progress.</li><li><strong>Make a named checkpoint.</strong> Commit the files and create a tag or release such as <em>v0.1-methodology</em> or <em>v0.2-results</em>. Open that exact commit or release on GitHub and paste its URL below — do not paste only the moving main-branch URL.</li><li><strong>Store matching evidence in Drive.</strong> Put raw outputs, result tables, figures, logs, and a short note of the configuration/seed in one evidence folder. Paste that folder link below.</li><li><strong>Request guide review only when ready.</strong> The guide first checks that the GitHub links open and match the evidence folder, then marks Links checked. A small successful rerun can later be marked Sample reproduced.</li></ol>`;return;
 }
 if(kind==='publication'){
  box.hidden=false;box.innerHTML=`<p class="eyebrow">PUBLICATION-READINESS CHECK</p><h3>Build the paper claim from checked evidence</h3><ol><li><strong>Use the verified Step 7 checkpoint.</strong> Paste the same exact GitHub commit or release URL and explain the environment and evidence it supports.</li><li><strong>Compare with three close papers.</strong> State one measurable difference from each paper and the metric that tests it.</li><li><strong>Set honest claim boundaries.</strong> State what the data and experiments support, and what remains outside the study scope.</li><li><strong>Keep consent, licences and author contributions clear.</strong> Verify venue indexing only when submitting to a venue.</li></ol>`;return;
 }
 if(kind==='draft'){
  const focus={'SoAI-424':'Compare semantic and fixed-length transcript segments for timestamp retrieval. Keep boundary scores separate from retrieval scores. Do not claim better learning without a learner study.','LA7187':'Compare forecast-driven lane control with the agreed SUMO baselines using the same scenarios and seeds. State that this is a simulation study.','SoAI-092':'Study login, face verification, unknown-person rejection and duplicate attendance within the approved scope. Do not claim photo/video attack protection while liveness stays outside the scope.'}[team.id];
  box.hidden=false;box.innerHTML=`<p class="eyebrow">SHARED TEAM PAPER</p><h3>One document for both students and the guide</h3><ol><li><strong>Create one shared Google Doc or Word file in Drive.</strong> Name it with your Project ID and working paper title. Share it with both members and give your guide comment or edit access. Keep the document private.</li><li><strong>Paste the shared manuscript link below.</strong> Use this same document for every paper section. After the first save, new section entries reuse the saved link. Keep one record per section so each student can show their work and read the guide feedback.</li><li><strong>Add these headings:</strong> title and authors, abstract, introduction, related work, methodology, results, discussion and limitations, conclusion, references and declarations. State who wrote or checked each part.</li><li><strong>Start writing now.</strong> Use checked sources and the approved method. Describe what you actually did. Add only measured results and clearly mark unfinished work as pending.</li><li><strong>Choose the publication route with your guide.</strong> Choose a suitable SCIE-indexed journal or a reputable conference with Scopus-covered proceedings with your guide. A suitable Scopus-indexed journal is another option. Check the current conference edition, proceedings publisher and publication conditions; earlier indexed editions do not guarantee indexing for a future paper. IEEE is a publisher and a family of templates. Scopus and SCIE describe indexing; an IEEE template does not guarantee either.</li><li><strong>Format after choosing the venue.</strong> Start with clear headings and numbered references. Then follow the selected journal or conference's official template, page limit, reference style and author instructions. Record the venue candidates and reasons in Step 9. Do not submit the manuscript before guide approval.</li><li><strong>Check indexing through official sources.</strong> For Scopus, check the source title, active status and coverage years. For a SCI/SCIE target, check that the journal profile specifically lists Science Citation Index Expanded; a general Web of Science listing is not enough. Recheck before submission.</li></ol><p><strong>Your project focus:</strong> ${esc(focus)}</p><details><summary>Official writing templates and indexing checks</summary><ul><li><a href="https://journals.ieeeauthorcenter.ieee.org/create-your-ieee-journal-article/authoring-tools-and-templates/tools-for-ieee-authors/ieee-article-templates/" target="_blank" rel="noopener noreferrer">IEEE journal templates</a></li><li><a href="https://conferences.ieeeauthorcenter.ieee.org/write-your-paper/authoring-tools-and-templates/" target="_blank" rel="noopener noreferrer">IEEE conference templates</a></li><li><a href="https://www.elsevier.support/scopus/answer/why-is-my-article-not-available-in-scopus" target="_blank" rel="noopener noreferrer">How to verify Scopus coverage</a></li><li><a href="https://mjl.clarivate.com/" target="_blank" rel="noopener noreferrer">Clarivate Master Journal List: check SCIE</a></li></ul></details>`;return;
 }
 if(kind!=='methodology'){box.hidden=true;box.innerHTML='';return;}
 const guidance=methodologyGuidance[team.id];box.hidden=false;
 box.innerHTML=`<p class="eyebrow">PROJECT-SPECIFIC METHOD CHECK</p><h3>${esc(guidance.title)}</h3><p>Describe what you plan to do. Mark unfinished work as Planned. Do not write a planned feature as completed. Keep code, package and test-log fixes in Step 7. Record real outcomes in Step 8.</p><ul>${guidance.items.map(item=>`<li>${esc(item)}</li>`).join('')}</ul>`;
}
function renderForm(kind,data){
 activeKind=kind;showGuideNotice(null);const d=definitions[kind];data=data||drafts[draftKey(kind)]||{id:crypto.randomUUID(),revision:0,owner:team.students[0],date:dateToday()};
 if(kind==='methodology'){const next=methodologyFormRecord(data);if(next.id!==data.id){saveDraft(kind,next);setMessage('#save-message','Separate methodology record. Your earlier submission stays unchanged.');}data=next;}
 if(kind==='result'){const next=resultFormRecord(data);if(next.id!==data.id){drafts[draftKey(kind)+':previous']={...data};saveDraft(kind,next);}data=next;}
 if(kind==='setup'){data={status:'In progress',...data};}
 if(kind==='publication'){data={status:'In progress',...data};}
 if(kind==='draft'){data={section:'Title, keywords and authors',workStatus:'In progress',...data};const manuscript=(shared.drafts||[]).find(row=>row['Document URL']);if(!data.documentUrl&&manuscript)data.documentUrl=manuscript['Document URL'];}
 const fields=kind==='result'?resultFields(data):d.fields;
 const resultSaved=kind==='result'&&(shared.results||[]).find(row=>String(row['Record ID'])===String(data.id));
 const resultConflict=kind==='result'?resultDraftConflict(data):null;
 $('#form-title').textContent=d.title;$('#form-help').textContent=d.help;renderMethodologyGuidance(kind);
 $('#research-form').innerHTML=`<input name="id" type="hidden" value="${esc(data.id||crypto.randomUUID())}"><input name="revision" type="hidden" value="${esc(data.revision||0)}">${kind==='methodology'?'<p class="methodology-stage">Step 6 is your study plan. You do not need finished code for plan approval. After both individual drafts have approval, agree one final team version. Create it once as a new record. If it already exists, update that record. Continue Steps 7-10 while reviews are pending.</p>':''}<div class="form-grid">${fields.map(f=>{
  const value=data[f.key]??'';let control;
  if(f.type==='records'){
   const selected=String(value).split(',').map(s=>s.trim()),opts=(shared.results||[]).filter(r=>r['Record Type']==='Experiment Evidence'&&r['Work Status']==='Submitted');
   control=`<div class="evidence-options">${opts.length?opts.map(r=>`<label><input type="checkbox" name="linkedIds" value="${esc(r['Record ID'])}" ${selected.includes(r['Record ID'])?'checked':''}>${esc(r.Title)} · ${esc(r.Owner)} · ${esc(r['Stage'])}</label>`).join(''):'No submitted experiment evidence is available for this selection yet.'}</div>`;
  }else if(f.type==='select'||f.type==='paper'||f.type==='methodology'){
   const opts=f.type==='methodology'?[['','Select final team method (when available)'],...shared.methodologies.filter(r=>r['Submission Type']==='Final Team Version').map(r=>[r['Record ID'],`${r['Final Team Approval']} · ${previewText(r['Method Scope'],85)}`])]:f.type==='paper'?[['','Select an included paper'],...shared.papers.filter(p=>p['Screening Status']!=='Rejected').map(p=>[p['Paper ID'],p.Title])]:f.options.map(o=>Array.isArray(o)?o:[o,o]);
   control=`<select name="${f.key}" ${f.required?'required':''}>${opts.map(([v,l])=>`<option value="${esc(v)}" ${v===value?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
  }else if(f.type==='textarea')control=`<textarea name="${f.key}" rows="3" maxlength="15000" ${f.required?'required':''}>${esc(value)}</textarea>`;
  else control=`<input name="${f.key}" type="${f.type}" value="${esc(value)}" ${f.type==='number'?'min="1900" max="'+(new Date().getFullYear()+1)+'"':''} ${f.type==='url'?'placeholder="https://..."':''} ${f.required?'required':''}>`;
  return `<label class="${f.type==='textarea'?'wide':''}">${esc(f.label)}${control}</label>`;
 }).join('')}<label>Recorded by<select name="owner">${team.students.map(s=>`<option ${s===data.owner?'selected':''}>${esc(s)}</option>`).join('')}</select></label></div>
 ${kind==='result'?`<p class="helper" role="status">${resultSaved?'Editing':'New record for'} ${esc(data.owner)} · ${esc(data.recordType)}. ${resultSaved?'Keep this record for this student and type.':'Your earlier saved records stay unchanged.'}</p>`:''}
 ${resultConflict?`<div class="guide-notice guide-notice-pending" role="status"><strong>A saved ${esc(data.recordType)} already exists${data.recordType==='Individual Analysis'?' for '+esc(data.owner):' for this team'}.</strong><p>Keep one analysis. Open the saved record to update it. Your current text will stay on this device.</p><button type="button" id="open-existing-result" class="secondary">Open saved record</button>${resultConflict.Owner===data.owner?'<button type="button" id="use-result-text" class="secondary">Use this text to update my saved record</button>':''}</div>`:''}
 ${kind==='result'&&data.recordType==='Experiment Evidence'?metricEditor(data.metrics):''}<div class="form-actions"><button type="submit" ${busy?'disabled':''}>Save</button><button type="button" id="save-draft" class="secondary">Save draft on this device</button><button type="button" id="new-record" class="secondary">New record</button>${drafts[draftKey(kind)+':previous']?'<button type="button" id="restore-previous-draft" class="secondary">Restore previous form</button>':''}${kind==='search'?'<a id="scholar-link" target="_blank" rel="noopener noreferrer">Open Google Scholar</a>':''}</div>`;
 $('#save-draft').onclick=()=>{saveDraft(kind,formData());setMessage('#save-message','Draft saved on this device');};
 $('#new-record').onclick=()=>startNewRecord(kind);
 if($('#restore-previous-draft'))$('#restore-previous-draft').onclick=()=>{const previous=drafts[draftKey(kind)+':previous'],current=formData();drafts[draftKey(kind)+':previous']=current;saveDraft(kind,previous);renderForm(kind,previous);setMessage('#save-message','Previous form restored. Check the submission type before saving.');};
 $('#research-form').oninput=()=>{saveDraft(kind,formData());if(kind==='search')updateScholar();};
 if(kind==='methodology')$('#research-form [name=submissionType]').onchange=()=>{const current=formData(),next=methodologyFormRecord(current);saveDraft(kind,next);renderForm(kind,next);if(next.id!==current.id)setMessage('#save-message','Separate methodology record. Your earlier submission stays unchanged. Save when ready.');};
 if(kind==='result'){
  bindMetricEditor();
  if(resultConflict){
   $('#open-existing-result').onclick=()=>{drafts[draftKey(kind)+':previous']=formData();openRecord(kind,resultConflict);saveDraft(kind,formData());};
   if(resultConflict.Owner===data.owner)$('#use-result-text').onclick=()=>{const current=formData();drafts[draftKey(kind)+':previous']=current;const next=resultTextForExisting(current,resultConflict);saveDraft(kind,next);renderForm(kind,next);showGuideNotice(resultConflict,'result record');setMessage('#save-message','Your text is ready in your saved record. Check it, then choose Save.');};
  }
  ['recordType','workStatus','owner'].forEach(name=>{$('#research-form [name='+name+']').onchange=()=>{const p=formData();saveDraft(kind,p);renderForm(kind,p);};});
 }
 if(kind==='review')$('#research-form [name=paperId]').onchange=e=>{
  const existing=shared.reviews.find(r=>r['Paper ID']===e.target.value);
  if(existing)openRecord('review',existing);else{const p={id:e.target.value,paperId:e.target.value,revision:0,owner:team.students[0]};renderForm(kind,p);saveDraft(kind,p);}
 };
 if(kind==='search')updateScholar();document.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-current',b.dataset.step===kind?'step':'false'));
}
function updateScholar(){$('#scholar-link').href='https://scholar.google.com/scholar?q='+encodeURIComponent($('#research-form [name=query]').value);}
function formData(){const fd=new FormData($('#research-form')),p=Object.fromEntries(fd);if(activeKind==='review')p.id=p.paperId;if(activeKind==='result'){p.linkedIds=fd.getAll('linkedIds').join(', ');p.metrics=JSON.stringify(metricsFromForm());}return p;}
function openRecord(kind,row){
 if(guideDecision(row).tone==='superseded'){setMessage('#save-message','History only. Open the current record.');return;}
 const d=definitions[kind],data={id:row[d.idColumn],revision:row.Revision||0,owner:row.Owner||row.Reviewer||row['Submitted By']||team.students[0]};d.fields.forEach(f=>{data[f.key]=String(row[f.column]??'');if(f.type==='date')data[f.key]=data[f.key].slice(0,10);});
 if(kind==='result')data.metrics=row['Metric Data']||'[]';
 if(kind==='paper'){data.authors=data.authors||row['Author and Year'];if(!['Screened','Rejected'].includes(data.status))data.status='Screened';}
 const isGuided=['review','problem','gap','methodology','setup','result','publication','draft'].includes(kind),recordLabel=guideRecordLabel(kind);
 renderForm(kind,data);if(isGuided)showGuideNotice(row,recordLabel);setMessage('#save-message',isGuided&&guideDecision(row).tone==='revise'?`Update the ${recordLabel} and save to resubmit it for guide review.`:guideDecision(row).tone==='reading'?'Editing an in-progress reading record. Mark it Complete when ready for guide review.':'Editing a shared record. Guide decision: '+guideDecision(row).label);$('#editor-panel').scrollIntoView({behavior:'smooth'});
}
function previewText(value,limit=175){const text=String(value??'').replace(/\s+/g,' ').trim();return text.length>limit?text.slice(0,limit-1).trimEnd()+'…':text||'Problem statement not recorded';}
function displayDate(value){const date=new Date(value);return Number.isNaN(date.valueOf())?'':date.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});}
function problemCard(row,index){
 const decision=guideDecision(row),owner=row.Owner||'Team member',updated=displayDate(row['Updated At']);
 const fields=[
  ['Problem statement',row['Problem Statement']],['Who faces this problem, and why?',row.Motivation],['Research question',row['Research Question']],['Measurable objectives',row.Objectives],['Scope and exclusions',row.Scope]
 ];
 const drive=row['Drive Folder']?link(row['Drive Folder'],'Open team Drive folder'):'';
 const feedback=['revise','superseded'].includes(decision.tone)?guideFeedback(row,'problem statement'):'';
 const action=decision.tone==='superseded'?'':`<div class="review-card-actions"><button class="secondary" type="button" data-edit="problem" data-index="${index}">${decision.tone==='revise'?'Revise &amp; resubmit':'Open problem statement'}</button></div>`;
 return `<details class="review-card problem-card review-card-${decision.tone}"><summary><span class="review-title"><strong>${esc(previewText(row['Research Question']||row['Problem Statement']))}</strong><small>${esc(owner)} · Problem statement${updated?` · updated ${esc(updated)}`:''}</small></span><span class="review-summary-tags"><span class="review-chip review-chip-problem">Problem statement</span>${guideFlag(row)}</span></summary><div class="review-card-body"><div class="review-card-meta"><span>Submitted by: ${esc(owner)}</span>${updated?`<span>Last updated: ${esc(updated)}</span>`:''}${drive?`<span>${drive}</span>`:''}</div><div class="review-detail-grid">${fields.map(([label,value])=>`<section><h4>${esc(label)}</h4><p>${esc(value||'Not recorded yet.')}</p></section>`).join('')}</div>${feedback}${action}</div></details>`;
}
function reviewCard(row,index){
 const paper=shared.papers.find(item=>item['Paper ID']===row['Paper ID'])||{},decision=guideDecision(row);
 const title=paper.Title||`Paper ${row['Paper ID']||index+1}`;
 const author=row.Author||paper['Author and Year']||'Author not recorded';
 const reviewStatus=row['Review Status']||'Reading';
 const fields=[
  ['Research task',row['Research Task']],['Algorithm or method',row['Algorithm or Method']],['Dataset',row.Dataset],['Metrics',row.Metrics],['Results',row.Result],['Limitations',row.Limitations],['Relevance / research gap',row['Research Gap']]
 ];
 const sources=[paper['DOI or Legal Link']?link(paper['DOI or Legal Link'],'Open DOI / publisher source'):'' ,paper['Drive Link']?link(paper['Drive Link'],'Open Drive copy'):'' ].filter(Boolean).join(' · ');
 return `<details class="review-card review-card-${decision.tone}"><summary><span class="review-title"><strong>${esc(title)}</strong><small>${esc(author)}${row.Year?` · ${esc(row.Year)}`:''}</small></span><span class="review-summary-tags"><span class="review-chip review-chip-${reviewStatus==='Complete'?'complete':'reading'}">${esc(reviewStatus)}</span>${guideFlag(row)}</span></summary><div class="review-card-body"><div class="review-card-meta"><span>Paper ID: ${esc(row['Paper ID']||'—')}</span>${row.Reviewer?`<span>Reviewed by: ${esc(row.Reviewer)}</span>`:''}${sources?`<span>${sources}</span>`:''}</div><div class="review-detail-grid">${fields.map(([label,value])=>`<section><h4>${esc(label)}</h4><p>${esc(value||'Not recorded yet.')}</p></section>`).join('')}</div>${['revise','superseded'].includes(decision.tone)?guideFeedback(row):''}<div class="review-card-actions"><button class="secondary" type="button" data-edit="review" data-index="${index}">${decision.tone==='revise'?'Revise &amp; resubmit':'Open review'}</button></div></div></details>`;
}
function gapCard(row,index){
 const decision=guideDecision(row),owner=row.Owner||'Team member',updated=displayDate(row['Updated At']);
 const fields=[
  ['Related-work synthesis',row.Synthesis],['Evidence-backed research gap',row['Research Gap']],['Proposed contribution and evaluation',row['Proposed Contribution']],['Supporting Paper IDs',row['Supporting Paper IDs']]
 ];
 return `<details class="review-card review-card-${decision.tone}"><summary><span class="review-title"><strong>${esc(previewText(row['Research Gap'],175))}</strong><small>${esc(owner)} · Research-gap synthesis${updated?` · updated ${esc(updated)}`:''}</small></span><span class="review-summary-tags"><span class="review-chip review-chip-gap">Research gap</span>${guideFlag(row)}</span></summary><div class="review-card-body"><div class="review-card-meta"><span>Submitted by: ${esc(owner)}</span>${updated?`<span>Last updated: ${esc(updated)}</span>`:''}</div><div class="review-detail-grid">${fields.map(([label,value])=>`<section><h4>${esc(label)}</h4><p>${esc(value||'Not recorded yet.')}</p></section>`).join('')}</div>${['revise','superseded'].includes(decision.tone)?guideFeedback(row,'research-gap synthesis'):''}<div class="review-card-actions"><button class="secondary" type="button" data-edit="gap" data-index="${index}">${decision.tone==='revise'?'Revise &amp; resubmit':'Open synthesis'}</button></div></div></details>`;
}
function methodologyCard(row,index){
 const decision=guideDecision(row),owner=row.Owner||'Team member',updated=displayDate(row['Updated At']);
 const isFinal=row['Submission Type']==='Final Team Version',typeLabel=isFinal?'Final team version':'Individual draft';
 const fields=[
  ['Method scope and boundary',row['Method Scope']],['System workflow / architecture',row['System Workflow']],['Data, licence, consent and permissions',row['Data and Permission Record']],['Proposed method / algorithm',row['Proposed Method']],['Baseline methods',row['Baseline Methods']],['Evaluation design and test cases',row['Evaluation Plan']],['Metrics and success criteria',row['Metrics and Success Criteria']],['Experiment protocol',row['Experiment Protocol']],['Reproducibility and environment',row['Reproducibility and Environment']],['Contribution claim',row['Contribution Claim']]
 ];
 const evidence=row['Evidence Folder']?link(row['Evidence Folder'],'Open methodology evidence folder'):'';
 const sourceIds=isFinal?`<span>Based on individual draft IDs: ${esc(row['Source Draft IDs']||'Not recorded')}</span>`:'';
 const contributors=isFinal?`<span>Team contributors: ${esc(row['Team Contributors']||'Not recorded')}</span>`:'';
 const firstSubmitted=row['First Submitted At']?`<span>First submitted: ${esc(displayDate(row['First Submitted At']))}</span>`:'';
 if(isFinal)fields.unshift(['Comparison of the two drafts',row['Comparison Notes']]);
 const action=isFinal&&decision.tone==='approved'?'<p class="helper">This is the approved method for team implementation. Ask the guide before proposing a change.</p>':`<div class="review-card-actions"><button class="secondary" type="button" data-edit="methodology" data-index="${index}">${decision.tone==='revise'?'Revise &amp; resubmit':'Open methodology plan'}</button></div>`;
 return `<details class="review-card methodology-card review-card-${decision.tone}"><summary><span class="review-title"><strong>${esc(previewText(row['Method Scope']||row['Contribution Claim'],175))}</strong><small>${esc(owner)} · ${esc(typeLabel)}${updated?` · updated ${esc(updated)}`:''}</small></span><span class="review-summary-tags"><span class="review-chip review-chip-methodology${isFinal?'-final':''}">${esc(typeLabel)}</span>${guideFlag(row)}</span></summary><div class="review-card-body"><div class="review-card-meta"><span>Recorded by: ${esc(owner)}</span>${contributors}${sourceIds}${firstSubmitted}${updated?`<span>Last updated: ${esc(updated)}</span>`:''}${evidence?`<span>${evidence}</span>`:''}</div><div class="review-detail-grid">${fields.map(([label,value])=>`<section><h4>${esc(label)}</h4><p>${esc(value||'Not recorded yet.')}</p></section>`).join('')}</div>${isFinal||decision.tone==='revise'?guideFeedback(row,'methodology plan'):''}${action}</div></details>`;
}
function recordDetails(fields){
 return `<div class="review-detail-grid">${fields.map(([label,value])=>`<section><h4>${esc(label)}</h4><p>${esc(value||'Not recorded yet.')}</p></section>`).join('')}</div>`;
}
function searchCard(row,index){
 const query=row.Query||'Search query not recorded',owner=row.Owner||'Team member',date=displayDate(row['Search Date'])||row['Search Date']||'Date not recorded';
 const search=row['Search URL']?link(row['Search URL'],'Open Google Scholar search'):'';
 return `<details class="review-card review-card-neutral"><summary><span class="review-title"><strong>${esc(previewText(query))}</strong><small>${esc(owner)} · ${esc(date)}</small></span><span class="review-summary-tags"><span class="review-chip review-chip-search">Scholar search</span></span></summary><div class="review-card-body"><div class="review-card-meta"><span>Recorded by: ${esc(owner)}</span><span>Search date: ${esc(date)}</span>${search?`<span>${search}</span>`:''}</div>${recordDetails([['Search query / keywords',query],['Filters, useful results and next search',row.Notes]])}<div class="review-card-actions"><button class="secondary" type="button" data-edit="search" data-index="${index}">Open search record</button></div></div></details>`;
}
function paperCard(row,index){
 const included=row['Screening Status']!=='Rejected',status=included?'Included':'Excluded',owner=row.Owner||row['Submitted By']||'Team member';
 const author=row.Authors||row['Author and Year']||'Authors not recorded',year=row.Year?` · ${row.Year}`:'',type=row.Type||'Type not recorded';
 const source=row['DOI or Legal Link']?link(row['DOI or Legal Link'],'Open DOI / publisher source'):'';
 const drive=row['Drive Link']?link(row['Drive Link'],'Open Drive copy'):'';
 return `<details class="review-card review-card-${included?'included':'excluded'}"><summary><span class="review-title"><strong>${esc(row.Title||`Paper ${index+1}`)}</strong><small>${esc(author+year)} · ${esc(type)} · ${esc(owner)}</small></span><span class="review-summary-tags"><span class="review-chip review-chip-${included?'included':'excluded'}">${status}</span></span></summary><div class="review-card-body"><div class="review-card-meta"><span>Paper ID: ${esc(row['Paper ID']||'—')}</span><span>Recorded by: ${esc(owner)}</span>${source?`<span>${source}</span>`:''}${drive?`<span>${drive}</span>`:''}</div>${recordDetails([['Authors',row.Authors||row['Author and Year']],['Publication year',row.Year],['Publication type',type],['Journal or conference',row.Venue],['Relevance to the research question',row['Relevance Rationale']],['Title and abstract screening / decision reason',row['Screening Notes']]])}<div class="review-card-actions"><button class="secondary" type="button" data-edit="paper" data-index="${index}">Open paper record</button></div></div></details>`;
}
function setupCard(row,index){
 const decision=guideDecision(row),owner=row.Owner||'Team member',updated=displayDate(row['Updated At']);
 const fields=[['Approved final methodology',row['Final Methodology ID']],['README and run instructions',row['README and Run Instructions']],['Dependency / environment file',row['Dependency / Environment File']],['Configuration and fixed seed',row['Configuration and Fixed Seed']],['Implementation and evidence roles',row['Implementation Roles']],['Guide repository verification',row['Repository Check']||'Not checked']];
 const repository=row['Repository URL']?link(row['Repository URL'],'Open team GitHub repository'):'';
 const checkpoint=row['Setup Checkpoint URL']?link(row['Setup Checkpoint URL'],'Open exact GitHub checkpoint'):'';
 const evidence=row['Evidence Archive URL']?link(row['Evidence Archive URL'],'Open evidence archive'):'';
 return `<details class="review-card publication-card review-card-${decision.tone}"><summary><span class="review-title"><strong>Reproducible workspace</strong><small>${esc(owner)} · ${esc(row['Setup Status']||'In progress')}${updated?` · updated ${esc(updated)}`:''}</small></span><span class="review-summary-tags"><span class="review-chip review-chip-methodology">Workspace</span>${guideFlag(row)}</span></summary><div class="review-card-body"><div class="review-card-meta"><span>Recorded by: ${esc(owner)}</span>${repository?`<span>${repository}</span>`:''}${checkpoint?`<span>${checkpoint}</span>`:''}${evidence?`<span>${evidence}</span>`:''}</div>${recordDetails(fields)}${guideFeedback(row,'reproducible-workspace record')}<div class="review-card-actions"><button class="secondary" type="button" data-edit="setup" data-index="${index}">${decision.tone==='revise'?'Revise &amp; resubmit':'Open reproducible workspace'}</button></div></div></details>`;
}
function publicationCard(row,index){
 const decision=guideDecision(row),owner=row.Owner||'Team member',updated=displayDate(row['Updated At']);
 const fields=[
  ['Keywords',row.Keywords],['Contribution claim',row['Contribution Claim']],['Closest-paper comparison',row['Closest Paper IDs']],['Novelty comparison',row['Novelty Comparison']],['Claim boundaries',row['Claim Boundaries']],['Ethics, consent and permissions',row['Ethics, Consent and Permissions']],['Data and licence record',row['Data and Licence Record']],['Environment, seeds and reproduction steps',row['Environment, Seeds and Reproduction Steps']],['Author order and contributions',row['Author Order and Contributions']],['Venue plan',row['Venue Plan']],['Guide novelty verification',row['Novelty Check']||'Not checked'],['Guide reproducibility verification',row['Reproducibility Check']||'Not checked']
 ];
 const code=row['Code Version URL']?link(row['Code Version URL'],'Open code / version record'):'';
 const evidence=row['Evidence Archive URL']?link(row['Evidence Archive URL'],'Open evidence archive'):'';
 return `<details class="review-card publication-card review-card-${decision.tone}"><summary><span class="review-title"><strong>${esc(row['Working Paper Title']||'Publication readiness')}</strong><small>${esc(owner)} · ${esc(row['Readiness Status']||'In progress')}${updated?` · updated ${esc(updated)}`:''}</small></span><span class="review-summary-tags"><span class="review-chip review-chip-gap">Publication plan</span>${guideFlag(row)}</span></summary><div class="review-card-body"><div class="review-card-meta"><span>Recorded by: ${esc(owner)}</span>${code?`<span>${code}</span>`:''}${evidence?`<span>${evidence}</span>`:''}</div>${recordDetails(fields)}${guideFeedback(row,'publication-readiness record')}<div class="review-card-actions"><button class="secondary" type="button" data-edit="publication" data-index="${index}">${decision.tone==='revise'?'Revise &amp; resubmit':'Open publication readiness'}</button></div></div></details>`;
}
function draftCard(row,index){
 const decision=guideDecision(row),owner=row.Owner||'Team member',updated=displayDate(row['Updated At']);
 const document=row['Document URL']?link(row['Document URL'],'Open paper-draft document'):'';
 const evidence=row['Evidence URL']?link(row['Evidence URL'],'Open supporting evidence'):'';
 const fields=[['Section summary',row['Section Summary']],['Guide decision',guideDecision(row).label],['Guide feedback',row['Guide Feedback']||'No guide feedback yet.']];
 return `<details class="review-card draft-card review-card-${decision.tone}"><summary><span class="review-title"><strong>${esc(row['Paper Section']||'Paper section')}</strong><small>${esc(owner)} · ${esc(row['Work Status']||'In progress')}${updated?` · updated ${esc(updated)}`:''}</small></span><span class="review-summary-tags"><span class="review-chip review-chip-methodology">Paper draft</span>${guideFlag(row)}</span></summary><div class="review-card-body"><div class="review-card-meta"><span>Section owner: ${esc(owner)}</span>${document?`<span>${document}</span>`:''}${evidence?`<span>${evidence}</span>`:''}</div>${recordDetails(fields)}${guideFeedback(row,'paper-draft section')}<div class="review-card-actions"><button class="secondary" type="button" data-edit="draft" data-index="${index}">${decision.tone==='revise'?'Revise &amp; resubmit':'Open paper section'}</button></div></div></details>`;
}
function interactionCard(row,index){
 const date=displayDate(row.Date)||row.Date||'Date not recorded',mode=row.Mode||'Mode not recorded';
 const participants=row.Participants||'Team members',status=row['Completion Status']||'';
 return `<details class="review-card review-card-neutral"><summary><span class="review-title"><strong>${esc(date)} · ${esc(mode)} guide interaction</strong><small>${esc(previewText(row.Feedback,110))}</small></span><span class="review-summary-tags"><span class="review-chip review-chip-interaction">${esc(mode)}</span></span></summary><div class="review-card-body"><div class="review-card-meta"><span>Participants: ${esc(participants)}</span>${status?`<span>Action status: ${esc(status)}</span>`:''}</div>${recordDetails([['Discussion and feedback',row.Feedback],['Next actions, owners and due dates',row['Action Items']]])}<div class="review-card-actions"><button class="secondary" type="button" data-edit="interaction" data-index="${index}">Open interaction record</button></div></div></details>`;
}

function renderGradeRecords(){
 const grades=(shared.grades||[]).filter(r=>r['Project ID']===team.id);
 const actions=(shared.actions||[]).filter(r=>r['Project ID']===team.id&&r.Status!=='Complete');
 const mark=(value,max)=>value!==''&&value!==null&&value!==undefined?esc(value)+' / '+esc(max):'Pending';
 const cards=grades.map(row=>{
  const pending=row['University Status']==='Pending';
  const fields=[['Guide mark',mark(row['Guide Mark'],row['Maximum Mark'])],['University mark',mark(row['University Mark'],row['Maximum Mark'])],['University status',row['University Status']],['Next action / reason',row['Reason / Next Action']],['Assessed',displayDate(row['Assessed At'])],['University checked',displayDate(row['University Checked At'])]];
  return `<details class="review-card review-card-${pending?'reading':'approved'}"><summary><span class="review-title"><strong>${esc(row.Student)} · ${esc(row.Component)}</strong><small>${esc(row.Milestone)}</small></span><span class="review-summary-tags"><span class="review-chip">${mark(row['University Mark'],row['Maximum Mark'])}</span></span></summary><div class="review-card-body">${recordDetails(fields)}${row['Evidence URL']?link(row['Evidence URL'],'University assessment record'):''}</div></details>`;
 }).join('');
 const tasks=actions.map(row=>`<details class="review-card review-card-reading"><summary><span class="review-title"><strong>${esc(row.Owner)}</strong><small>${esc(previewText(row.Action,130))}</small></span></summary><div class="review-card-body">${recordDetails([['Work to complete',row.Action],['Target date',row['Due Date']],['Status',row.Status]])}</div></details>`).join('');
 return grades.length||actions.length?`<details open><summary>Guide assessment and grades (${grades.length})</summary><p class="helper">Open a record to see your mark and next action. Pending means the guide needs more evidence or a direct assessment. A mark does not mean the full paper is approved. This view is read-only.</p><div class="review-list">${cards||'<p>No grade records yet.</p>'}</div></details><details open><summary>Pending work and grading tasks (${actions.length})</summary><div class="review-list">${tasks||'<p>No pending tasks.</p>'}</div></details>`:'';
}

function renderRecords(){
 const groups=[['problem',problemCard,'Open each problem statement to read its full scope and guide decision. Green is approved, red needs revision, yellow is awaiting review, and grey is a retained historical draft.'],['search',searchCard,'Open a search to see its keywords, date, notes and Scholar link.'],['paper',paperCard,'Open a paper to see its source links, screening reason and full publication details.'],['review',reviewCard,'Select a paper to view its full evidence. Green is approved, red needs revision, yellow is awaiting guide review, and grey means the student is still reading.'],['gap',gapCard,'Open a synthesis to compare the evidence and read the guide decision. Red entries must be corrected and resubmitted.'],['methodology',methodologyCard,'Open the methodology package to review the proposed system, data controls, baselines, evaluation and guide decision. Red entries require revision; yellow entries await review.'],['setup',setupCard,'Use one team workspace record. Start In progress now. Link the final team method when available. Keep code, run steps and evidence here.'],['publication',publicationCard,'One team record makes the paper claim, closest-paper comparison, claim limits and reproducibility evidence reviewable. The guide verifies novelty and reproducibility separately.'],['draft',draftCard,'Use one tracker record per paper section. Prepare introduction, related work and methodology now; submit results, discussion and conclusion after the evidence is ready.'],['interaction',interactionCard,'Open an interaction to read the discussion, participants and next actions.']];
 groups.splice(groups.length-1,0,['result',resultCard,'Open evidence and individual analyses, then the final team synthesis. Guide feedback remains visible after resubmission.']);
 $('#records').innerHTML=groups.map(([kind,card,help])=>{
  const rows=shared[definitions[kind].collection]||[];
  const entries=rows.map((row,index)=>({row,index}));
  const current=entries.filter(item=>guideDecision(item.row).tone!=='superseded');
  const history=entries.filter(item=>guideDecision(item.row).tone==='superseded');
  const draw=items=>items.map(({row,index})=>{
   const html=card(row,index);
   return guideDecision(row).tone==='superseded'?html.replace(/<div class="review-card-actions">[\s\S]*?<\/div>/g,''):html;
  }).join('');
  const earlier=history.length?`<details class="record-history"><summary>Earlier records (${history.length}) · no action needed</summary><p class="helper">Keep these records as history. Use the current record above.</p><div class="review-list">${draw(history)}</div></details>`:'';
  return `<details ${['problem','paper','review','methodology','setup','result'].includes(kind)?'open':''}><summary>${esc(definitions[kind].title)} (${current.length})</summary><p class="helper review-list-help">${esc(help)}</p><div class="review-list">${current.length?draw(current):'<p>No current records.</p>'}</div>${earlier}</details>`;
 }).join('');
 $('#records').innerHTML+=renderGradeRecords();
 const old=(legacy.papers||[]).filter(p=>p.projectId===team.id);
 if(old.length)$('#records').insertAdjacentHTML('beforeend',`<details><summary>Earlier browser drafts (${old.length})</summary><p>Check shared records for duplicates before submitting.</p>${old.map((p,i)=>`<p>${esc(p.title)} <button data-legacy="${i}" type="button">Review old draft</button></p>`).join('')}</details>`);
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openRecord(b.dataset.edit,shared[definitions[b.dataset.edit].collection][Number(b.dataset.index)]));
 document.querySelectorAll('[data-legacy]').forEach(b=>b.onclick=()=>{const p=old[Number(b.dataset.legacy)];renderForm('paper',{...p,id:crypto.randomUUID(),authors:p.authorYear,status:'Screened',revision:0});});
}
function setGuideView(enabled){guideView=enabled;document.body.classList.toggle('guide-view',enabled);}
function manuscriptPayload(action,payload){
 if(action!=='saveDraft'||!payload?.documentUrl)return payload;
 const link=String(payload.documentUrl).trim(),doc=/^https:\/\/docs\.google\.com\/document\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]+)(?:[/?#]|$)/.exec(link);
 return {...payload,documentUrl:doc?'https://drive.google.com/file/d/'+doc[1]+'/view':link};
}
async function request(action,payload,projectId=team.id,codeOverride=''){
 const accessCode=codeOverride||(guideView?guideAccessCode:sessionStorage.getItem('capstone-code:'+projectId))||'';if(!accessCode)throw new Error('Enter your team access code or guide key and load shared records first.');
 for(let attempt=0;attempt<2;attempt++){
  const response=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,projectId,accessCode,payload:manuscriptPayload(action,payload)}),signal:AbortSignal.timeout(60000)});
  const body=await response.text();let result;
  try{result=JSON.parse(body.replace(/^\uFEFF/,'').trim());}
  catch(error){
   if(attempt===0){await new Promise(resolve=>setTimeout(resolve,600));continue;}
   const temporaryPage=/<(?:!doctype|html|body)\b/i.test(body);
   throw new Error(temporaryPage?'The tracker service temporarily returned a web page instead of team data. Please wait a minute, then load shared records again.':'The tracker service returned an unreadable response. Please try loading shared records again.');
  }
  if(!response.ok)throw new Error(result.error||'The tracker service could not complete this request.');
  if(action==='saveResult'&&result.ok&&!result.capabilities?.includes('results-v1'))throw new Error('Result workflow deployment is not ready. Your draft is retained.');
  if(!result.ok)throw new Error(result.error||'Could not save.');if(result.version!==3)throw new Error('Backend needs the research-workflow update.');return result;
 }
}
function setBusy(value){busy=value;document.querySelectorAll('button,input,select,textarea').forEach(b=>b.disabled=value);}
$('#connect-form').onsubmit=async e=>{
 e.preventDefault();const enteredCode=$('#access-code').value.trim();setBusy(true);setMessage('#connection-message','Loading shared team records…');
 try{const r=await request('loadProject',null,team.id,enteredCode);setGuideView(!!r.readOnly);guideAccessCode=r.readOnly?enteredCode:'';if(r.readOnly)$('#access-code').value='';else sessionStorage.setItem('capstone-code:'+team.id,enteredCode);shared=r.data;connected=true;updateProgress();renderRecords();renderForm(activeKind);setMessage('#connection-message',r.readOnly?'Guide view · read-only. Select another project to inspect its records.':'Connected. Your records are up to date.');}
 catch(error){connected=false;setGuideView(false);guideAccessCode='';updateProgress();setMessage('#connection-message',error.message);}finally{setBusy(false);}
};
$('#research-form').onsubmit=async e=>{
 e.preventDefault();if(guideView){setMessage('#save-message','Guide view is read-only. Use the tracker for approval and feedback.');return;}const kind=activeKind,projectId=team.id;let p=formData();if(kind==='methodology'){const next=methodologyFormRecord(p);if(next.id!==p.id)renderForm(kind,next);p=next;}if(kind==='result'){const next=resultFormRecord(p);if(next.id!==p.id){drafts[draftKey(kind)+':previous']={...p};renderForm(kind,next);}p=next;}saveDraft(kind,p);
 if(kind==='result'&&resultDraftConflict(p)){renderForm(kind,p);setMessage('#save-message','Your analysis already has a saved record. Choose Open saved record, or Use this text to update my saved record. Your draft is safe on this device.');return;}
 if(kind==='methodology'&&p.submissionType==='Final Team Version'&&!String(p.comparison||'').trim()){setMessage('#save-message','Explain what was kept or changed from both individual drafts before submitting the final team version.');return;}
 const existing=(shared[definitions[kind].collection]||[]).find(row=>String(row[definitions[kind].idColumn])===String(p.id));
 if(existing&&guideDecision(existing).tone==='superseded'){setMessage('#save-message','History only. Open the current record.');return;}
 setBusy(true);setMessage('#save-message','Saving and waiting for confirmation…');
 try{const r=await request(definitions[kind].action,p,projectId);shared=r.data;connected=true;p.revision=r.record.Revision;saveDraft(kind,p);updateProgress();renderRecords();renderForm(kind,p);if(['review','problem','gap','methodology','setup','result','publication','draft'].includes(kind)){const collection=shared[definitions[kind].collection],idColumn=definitions[kind].idColumn,record=collection.find(row=>row[idColumn]===p.id);showGuideNotice(record,guideRecordLabel(kind));}setMessage('#save-message','Saved');setMessage('#connection-message','Connected. Your records are up to date.');}
 catch(error){setMessage('#save-message','Draft retained on this device. Save not confirmed: '+error.message);}finally{setBusy(false);}
};
$('#team-selector').onchange=async e=>{team=teams.find(t=>t.id===e.target.value);shared=emptyData();connected=false;setMessage('#save-message','');updateProgress();renderRecords();renderForm('problem');if(guideView&&guideAccessCode){setBusy(true);setMessage('#connection-message','Loading guide view…');try{const r=await request('loadProject');shared=r.data;connected=true;updateProgress();renderRecords();setMessage('#connection-message','Guide view · read-only. Select another project to inspect its records.');}catch(error){setMessage('#connection-message',error.message);}finally{setBusy(false);}}else{$('#access-code').value=sessionStorage.getItem('capstone-code:'+team.id)||'';setMessage('#connection-message','Load this team’s shared records.');}};
$('#lock-team').onclick=()=>{if(!guideView)sessionStorage.removeItem('capstone-code:'+team.id);guideAccessCode='';setGuideView(false);$('#access-code').value='';shared=emptyData();connected=false;updateProgress();renderRecords();setMessage('#connection-message','Session locked. Local form drafts remain on this device.');};
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{renderForm(b.dataset.step);setMessage('#save-message','');});
$('#export-review').onclick=()=>{
 const columns=['Paper ID','Project ID','Author','Year','Research Task','Algorithm or Method','Dataset','Metrics','Result','Limitations','Research Gap','Reviewer','Review Status','Guide Approval','Guide Feedback'];
 const cell=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';
 const csv=[columns,...shared.reviews.map(r=>columns.map(c=>r[c]))].map(r=>r.map(cell).join(',')).join('\r\n'),url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=team.id+'-literature-review.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('#export-results').onclick=exportResultReport;
$('#access-code').value=sessionStorage.getItem('capstone-code:'+team.id)||'';updateProgress();renderRecords();renderForm('problem');



