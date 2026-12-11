const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {randomUUID}=require('node:crypto');
const base=path.join(__dirname,'..');
function browserContext(){
 const storage=new Map(),nodes=new Map();
 const c=vm.createContext({window:{CAPSTONE_CONFIG:{}},document:{querySelector:k=>{if(!nodes.has(k))nodes.set(k,{innerHTML:'',value:'',textContent:'',scrollIntoView(){}});return nodes.get(k);},querySelectorAll:()=>[]},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},sessionStorage:{getItem:()=>null},crypto:{randomUUID},URL,Date,console});
 vm.runInContext(fs.readFileSync(path.join(base,'results.js'),'utf8'),c);
 vm.runInContext(fs.readFileSync(path.join(base,'research.js'),'utf8'),c);
 return {c,storage,nodes};
}
const projects=[['SoAI-424','Aman Kaushal','Vedant Kasaudhan'],['SoAI-092','Prakriti Kumari','Prakriti Singh'],['LA7187','Ayush Mehta','Manthan Mehra']];
for(const [project,first,second] of projects){
 const {c,storage,nodes}=browserContext();
 const rows={'Result Analysis':[],Methodology:[],Students:[first,second].map(Name=>({Name,'Project ID':project,Role:'Student'}))};
 const backend=vm.createContext({console});vm.runInContext(fs.readFileSync(path.join(base,'Code.gs'),'utf8'),backend);
 backend.records=n=>rows[n]||[];
 backend.put=(name,key,id,row)=>{const i=rows[name].findIndex(r=>r[key]===id);if(i<0)rows[name].push({...row});else rows[name][i]={...rows[name][i],...row};};
 backend.resultHistory=()=>{};
 backend.spreadsheet=()=>({getSheetByName:()=>({appendRow(){}})});
 const original={id:randomUUID(),revision:0,recordType:'Experiment Evidence',owner:second,title:'Kept draft text',workStatus:'In progress',stage:'Pilot',execution:'Failed or blocked',findings:'My findings',changes:'My changes',metrics:'[]'};
 backend.saveRecord(project,'saveResult',original);
 c.project={id:project,students:[first,second]};c.saved=rows['Result Analysis'];
 vm.runInContext('team=project;shared=emptyData();shared.results=saved;',c);
 const changed={...original,revision:1,recordType:'Individual Analysis',contribution:'My own checks'};
 const separate=c.resultFormRecord(changed);
 assert.notEqual(separate.id,original.id);assert.equal(separate.revision,0);
 for(const key of ['owner','title','findings','changes','contribution'])assert.equal(separate[key],changed[key]);
 assert.equal(c.resultFormRecord({...original,revision:1}).id,original.id,'Ordinary experiment edits keep their ID');
 assert.throws(()=>backend.saveRecord(project,'saveResult',changed),/keeps its student/,'Keep server protection');
 const analysis=backend.saveRecord(project,'saveResult',separate);
 assert.equal(analysis['Record Type'],'Individual Analysis');assert.equal(analysis.Owner,second);
 assert.equal(rows['Result Analysis'][0]['Record Type'],'Experiment Evidence');assert.equal(rows['Result Analysis'][0].Revision,1);
 c.changed=changed;vm.runInContext("saveDraft('result',changed);renderForm('result');",c);
 const retained=JSON.parse(storage.get('capstone-research-drafts-v3'))[project+':result'];
 assert.notEqual(retained.id,original.id);assert.equal(retained.findings,changed.findings);
 assert.equal(retained.recordType,'Individual Analysis');
 assert.match(nodes.get('#research-form').innerHTML,/saved Individual Analysis already exists/);
 const conflict=c.resultDraftConflict(retained);assert.equal(conflict['Record ID'],analysis['Record ID']);
 const target=c.resultTextForExisting(retained,conflict);
 assert.equal(target.id,analysis['Record ID']);assert.equal(target.revision,1);assert.equal(target.findings,retained.findings);
 assert.throws(()=>c.resultTextForExisting({...retained,owner:first},conflict),/Keep its student/);
 const ordinary=c.resultFormRecord({...target,owner:second});assert.equal(ordinary.id,target.id);
 const anotherOwner=c.resultFormRecord({...target,owner:first});assert.notEqual(anotherOwner.id,target.id);assert.equal(anotherOwner.revision,0);
 assert.equal(rows['Result Analysis'].length,2,'Frontend recovery never creates a server duplicate by itself');
}
console.log('Result type/owner changes, stale device draft recovery, text preservation and duplicate analysis choices passed for all three teams.');
