/* eslint-disable @typescript-eslint/no-require-imports */
const assert=require('node:assert/strict'),Module=require('node:module');let result,paths=[];
const mocks={'next/cache':{revalidatePath:p=>paths.push(p)},'@/lib/services/submission-upload.service':{submissionUploads:{finalize:async()=>result}},'@/lib/push/request':{requestResearchPush:()=>()=>{}}};
const load=Module._load;Module._load=function(id,...args){return Object.hasOwn(mocks,id)?mocks[id]:load.call(this,id,...args)};
const {finalizeSubmissionUploadAction}=require('../lib/actions/submission-upload.action.ts');
(async()=>{for(const value of [{success:false,code:'unavailable'},{success:true,code:'ready'}]){result=value;assert.equal(await finalizeSubmissionUploadAction('synthetic'),result);assert.deepEqual(paths,[])}result={success:true,code:'completed',submissionId:23,version:'v3'};assert.equal(await finalizeSubmissionUploadAction('synthetic'),result);assert.deepEqual(paths,['/dashboard/student','/dashboard/student/submissions']);console.log('PASS existing finalization revalidates Student and History only after completed result, retaining selected submission ID');})().catch(e=>{console.error(e);process.exitCode=1});
