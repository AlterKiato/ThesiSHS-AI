/* eslint-disable @typescript-eslint/no-require-imports */
// Offline service and generated-SQL checks. Live adapters are forbidden.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const {drizzle}=require('drizzle-orm/pg-proxy');
const cache=new WeakMap();
function load(file,mocks={}){let entries=cache.get(mocks);if(!entries){entries=new Map();cache.set(mocks,entries)}file=path.resolve(file);if(entries.has(file))return entries.get(file);const exports={};entries.set(file,exports);vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,URL,URLSearchParams,require(id){if(id==='server-only')return{};if(Object.hasOwn(mocks,id))return mocks[id];if(id==='@/lib/db'||/postgres|dotenv/.test(id))throw Error('Live adapter forbidden');if(id.startsWith('@/'))return load(path.resolve(id.slice(2))+'.ts',mocks);if(id.startsWith('.'))return load(path.resolve(path.dirname(file),id)+'.ts',mocks);return require(id);}});return exports;}
const dates=load('lib/research-calendar.ts'),progress=load('lib/research-progress.ts');
function repository(responses){const queries=[];const db=drizzle(async(query,params)=>{queries.push({query,params});return{rows:responses.shift()??[]}});db.transaction=(fn,options)=>{assert.equal(options.accessMode,'read only');return fn(db)};const schema=require('../db/schema');const mocks={'@/db/schema':schema,'@/lib/db':{db:{}}};return {queries,repo:load('lib/repositories/research-calendar.repository.ts',mocks).createResearchCalendarRepository(db)};}
const query={start:'2026-12-01',end:'2026-12-31',today:'2026-12-14',upcomingEnd:'2027-03-13',limit:10,widget:false};
const row=(id,date='2026-12-15',completed=false)=>[id,id,'Requirement',date,'2026-12-01',completed,date<'2026-12-14','Project '+id,5,'Group A'];
test('Manila midnight, leap months, year boundaries and independent completion/lateness',()=>{
 assert.equal(progress.manilaToday(new Date('2026-12-13T16:00:00Z')),'2026-12-14');assert.equal(progress.manilaToday(new Date('2026-12-13T15:59:59Z')),'2026-12-13');
 assert.equal(dates.calendarMonth(2028,2).count,29);assert.equal(dates.calendarMonth(2026,2).count,28);assert.equal(dates.addCalendarDays('2026-12-31',1),'2027-01-01');
 assert.equal(progress.milestoneOverdue({dueDate:'2026-12-01',effectiveDueDate:'2026-12-14'},'2026-12-14'),false);
 const complete={id:1,paperId:1,verifiedBy:2,verifiedAt:'2026-12-10',submissionId:3,evidence:{id:3,paperId:1,status:'Approved'}};assert.equal(progress.milestoneCompleted(complete),true);assert.equal(progress.milestoneOverdue({...complete,dueDate:'2026-12-01'},'2026-12-14'),true);
 assert.equal(dates.calendarTrackerHref({paperId:31,milestoneId:40},true),'/dashboard/adviser/tracker?paper=31&milestone=40');assert.equal(dates.calendarTrackerHref({paperId:31},false),'/dashboard/student/tracker?paper=31');
});
test('validated service bounds, widget consistency and fresh account/repository authority',async()=>{
 let actor={userId:9,roleId:3},allowed=true,calls=[];const data={today:query.today,events:[],upcoming:[],groups:[],overdueCount:0,upcomingHasMore:false};
 const factory=load('lib/services/research-calendar.service.ts',{'@/lib/db':{db:{}},'@/lib/auth/current-account':{getCurrentAccount:async()=>null},'@/lib/repositories/research-calendar.repository':{createResearchCalendarRepository:()=>({read:async()=>null})}}).createResearchCalendarService;
 const service=factory({read:async(id,role,q)=>{calls.push(q);return allowed?data:null}},async()=>actor,()=>query.today);
 assert.equal((await service.read({year:2026,month:12})).success,true);assert.equal(calls[0].end,'2026-12-31');assert.equal((await service.read({view:'widget'})).success,true);assert.equal(calls[1].upcomingEnd,'2026-12-20');assert.equal(calls[1].limit,5);
 const count=calls.length;for(const input of [{month:2},{year:2026,month:13},{groupId:-1},{groupId:'5'},{year:10000,month:1},{archived:true}])assert.equal((await service.read(input)).success,false);assert.equal(calls.length,count);
 allowed=false;assert.equal((await service.read({groupId:5})).success,false);actor={userId:9,roleId:1};assert.equal((await service.read({})).success,false);actor=null;assert.equal((await service.read({})).success,false);
});
test('actual query includes all 32 projects, canonical completion, effective dates and Student membership',async()=>{
 const f=repository([[[9]],[[5,'Group A']],Array.from({length:32},(_,i)=>row(i+1)),[row(32)],[[3]]]);const result=await f.repo.read(9,3,query);
 assert.equal(result.events.length,32);assert.equal(new Set(result.events.map(x=>x.id)).size,32);assert.equal(result.events[31].paperId,32);assert.equal(result.events[0].originalDate,'2026-12-01');assert.equal(result.overdueCount,3);
 const sql=f.queries[2];assert.match(sql.query,/group_members/);assert.match(sql.query,/archived_at.*is null/);assert.match(sql.query,/coalesce\("research_milestones"\."effective_due_date"/);assert.match(sql.query,/verification_notes/);assert.match(sql.query,/'Approved'/);assert.ok(sql.params.includes(2001));assert.ok(!sql.params.includes(25));assert.match(f.queries[4].query,/not /);
});
test('MRA/RA generated scope, both filtered queries, unauthorized/changed assignment denial',async()=>{
 const f=repository([[[7]],[[5,'Group A']],[],[],[[0]]]);await f.repo.read(7,2,{...query,groupId:5});const sql=f.queries.map(x=>x.query).join('\n');assert.match(sql,/main_adviser_designation/);assert.match(sql,/ga\.group_id=research_groups.id/);assert.match(sql,/ga\.ended_at is null/);assert.match(sql,/ra\.revoked_at is null/);assert.match(sql,/is_active.*true/);
 for(const entry of [f.queries[2],f.queries[3],f.queries[4]])assert.ok(entry.params.includes(5),'group filter on visible/upcoming/overdue');
 const denied=repository([[[7]],[[5,'Group A']]]);assert.equal(await denied.repo.read(7,2,{...query,groupId:99}),null);assert.equal(denied.queries.length,2);
 const changed=repository([[[7]],[]]);assert.equal(await changed.repo.read(7,2,{...query,groupId:5}),null);
 const revoked=repository([[]]);assert.equal(await revoked.repo.read(7,2,query),null);
});
test('dense months fail explicitly; widget uses independent bounded read; navigation stays mobile available',async()=>{
 const dense=repository([[[9]],[[5,'A']],Array.from({length:2001},(_,i)=>row(i))]);await assert.rejects(()=>dense.repo.read(9,3,query),/dense/);
 const widget=repository([[[9]],[[5,'A']],Array.from({length:6},(_,i)=>row(i)),[[2]]]);const data=await widget.repo.read(9,3,{...query,widget:true,limit:5,upcomingEnd:'2026-12-20'});assert.equal(data.events.length,0);assert.equal(data.upcoming.length,5);assert.equal(data.upcomingHasMore,true);assert.equal(widget.queries.length,4);
 const nav=load('lib/constants/dashboard-navigation.ts'),availability=load('lib/pwa/feature-availability.ts');const links=nav.dashboardLinks(3);assert.equal(links[2].href,'/dashboard/student/calendar');assert.ok(nav.mobileNavigation(links).secondary.some(x=>x.href.endsWith('/calendar')));assert.ok(!nav.dashboardLinks(1).some(x=>x.href.endsWith('/calendar')));for(const role of [2,3])assert.equal(availability.mobileRouteAvailable(role,`/dashboard/${role===2?'adviser':'student'}/calendar`),true);
});
