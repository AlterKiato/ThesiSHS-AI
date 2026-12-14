/* eslint-disable @typescript-eslint/no-require-imports */
// Actual service/action and pure chapter rules with repository/Storage doubles. No database or network.
const assert=require('node:assert/strict'),Module=require('node:module');
let actor={id:3,isActive:true,roleId:3},member=true,submission={id:10,paperId:20,version:'v1'},signs=0;
let context,onSign=()=>{};
function reset(){context={account:{isActive:true,roleId:3},paper:{id:20,groupId:30,title:'Synthetic project',archivedAt:null},group:{id:30,status:'active',permissionMode:'leader_managed'},member:true,authority:{canSubmitPdfs:true},submissions:[{id:10,paperId:20,version:'v1',status:'Revision Required'}]};}
const mocks={
 'server-only':{},'@/lib/db':{db:{}},
 '@/lib/auth/authorization':{requireRole:async()=>{if(actor?.roleId!==3||!actor.isActive)throw Error('denied');return {userId:actor.id};}},
 '@/lib/repositories/user.repository':{findUserById:async()=>actor},
 '@/lib/repositories/research-paper.repository':{findResearchPaperById:async id=>id===20?context.paper:null},
 '@/lib/repositories/group-member.repository':{findGroupMember:async()=>member},
 '@/lib/repositories/submission.repository':{findSubmissionById:async id=>id===submission.id?submission:null},
 '@/lib/repositories/submission-upload.repository':{createSubmissionUploadRepository:()=>({locked:async(_actor,paper,fn)=>paper===20?fn({context}):null})},
 '@/lib/services/submission-document.service':{createSubmissionDocumentUrl:async()=>{signs++;onSign();return 'https://synthetic.invalid/private';}},
};
const original=Module._load;Module._load=function(id,...args){return Object.hasOwn(mocks,id)?mocks[id]:original.call(this,id,...args);};
const {readStudentPdfContext}=require('../lib/services/student-pdf.service.ts');
const {getStudentPdfSourceAction}=require('../lib/actions/student-pdf.action.ts');
const {detectChapterHeadings,embeddedChapters,searchPages}=require('../lib/pdf/outline.ts');
async function main(){reset();
 const local={paperId:20,mode:'local'},draft={paperId:20,mode:'draft',submissionId:10},view={paperId:20,mode:'view',submissionId:10};
 assert.ok(await readStudentPdfContext(local,3));assert.equal(await readStudentPdfContext(draft,3),null);assert.ok(await readStudentPdfContext(view,3));
 for(const mutate of [()=>context.authority.canSubmitPdfs=false,()=>context.group.status='inactive',()=>context.paper.archivedAt=new Date(),()=>context.member=false,()=>context.account.isActive=false,()=>context.account.roleId=2,()=>{context.account.emailVerificationRequired=true;context.account.emailVerifiedAt=null;},()=>context.submissions[0].status='Approved']){reset();mutate();assert.equal(await readStudentPdfContext(local,3),null);assert.equal(await readStudentPdfContext(draft,3),null);}
 reset();context.authority.canSubmitPdfs=false;assert.ok(await readStudentPdfContext(view,3),'Viewing does not need Submit PDFs');
 context.submissions.push({id:11,paperId:20,version:'v2',status:'Revision Required'});assert.ok(await readStudentPdfContext(view,3));
 member=false;assert.equal(await readStudentPdfContext(view,3),null);member=true;submission.paperId=999;assert.equal(await readStudentPdfContext(view,3),null);submission.paperId=20;
 reset();context.submissions=[];assert.ok(await readStudentPdfContext(local,3));assert.equal(await readStudentPdfContext(draft,3),null);
 reset();for(const input of [{...view,paperId:999},{...view,submissionId:99},{...local,paperId:'20'},{...view,mode:'edit'},{...draft,title:'untrusted'},null])assert.equal(await readStudentPdfContext(input,3),null);
 assert.equal((await getStudentPdfSourceAction(local)).url,null);assert.equal(signs,0);assert.ok((await getStudentPdfSourceAction(view)).url);assert.equal(signs,1);
 assert.equal(await getStudentPdfSourceAction(draft),null);assert.equal(signs,1,'Retired editable-copy mode cannot sign');
 reset();
 actor.roleId=2;await assert.rejects(getStudentPdfSourceAction(view),/denied/);actor.roleId=3;
 const lines=items=>items.map(text=>({text,y:700,size:16}));
 assert.equal(detectChapterHeadings(lines(['Table of Contents','CHAPTER I','CHAPTER II']),1).length,0);
 assert.equal(detectChapterHeadings(lines(['CHAPTER I .... 3']),1).length,0);
 assert.equal(detectChapterHeadings(lines(['CHAPTER IV','Results and Discussion']),8)[0].key,'chapter-4');
 for(const label of ['ABSTRACT','CHAPTER 1','CHAPTER V','REFERENCES','Bibliography','Appendices','Appendix A'])assert.equal(detectChapterHeadings(lines([label]),3).length,1,label);
 assert.equal(detectChapterHeadings(lines(['chapter VI']),3).length,0);assert.equal(detectChapterHeadings([],3).length,0);
 const chapters=await embeddedChapters({numPages:3,getOutline:async()=>[{title:'Broken',dest:'bad',items:[]},{title:'Chapter One',dest:'good',items:[]},{title:'External',url:'https://invalid',items:[]}],getDestination:async name=>name==='good'?[{num:1}]:null,getPageIndex:async()=>1});assert.deepEqual(chapters,[{title:'Chapter One',page:2,depth:0}]);
 assert.deepEqual(searchPages(['Alpha beta','Scanned','BETA next'],'beta').map(row=>row.page),[1,3]);
 const {GET}=require('../app/api/pdf-engine/[...asset]/route.ts');const {version}=require('pdfjs-dist/package.json');
 for(const asset of [[version,'..','package.json'],[version,'build','pdf.mjs'],['wrong','build','pdf.worker.min.mjs'],[version,'standard_fonts','..','..','package.json']])assert.equal((await GET(new Request('http://local.invalid/'),{params:Promise.resolve({asset})})).status,404);
 const response=await GET(new Request('http://local.invalid/'),{params:Promise.resolve({asset:[version,'build','pdf.worker.min.mjs']})});assert.equal(response.status,200);assert.equal(response.headers.get('Content-Type'),'text/javascript');
 console.log('PASS Student view/local authority, retired draft denial and history/workflow gates, no-sign denial, bookmark fallback and chapter/search rules');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
