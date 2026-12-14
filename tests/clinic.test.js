import {test} from 'node:test';import assert from 'node:assert/strict';
import {newClinic,validClinic,readClinicNote,closeClinicValve,tuneClinicDial,openClinicArchive,clinicGasAt,clinicHearingRange,CLINIC_NOTES,CLINIC_VALVES,CLINIC_ANSWER} from '../src/clinic.js';
test('records, valves, symbols and archive form a gated, persistent investigation',()=>{
 let s=newClinic();assert.ok(validClinic(s));assert.equal(openClinicArchive(s).event,'notes');
 for(const valve of CLINIC_VALVES)s=closeClinicValve(s,valve.id);
 assert.equal(openClinicArchive(s).event,'notes');for(const note of CLINIC_NOTES)s=readClinicNote(s,note.id);
 assert.equal(openClinicArchive(s).event,'wrong');
 for(let i=0;i<3;i++)for(let j=0;j<CLINIC_ANSWER[i];j++)s=tuneClinicDial(s,i);
 const done=openClinicArchive(s);assert.equal(done.event,'opened');assert.ok(validClinic(done.state));assert.equal(openClinicArchive(done.state).event,'solved');
 assert.equal(tuneClinicDial(done.state,0),done.state);
 const independent={...done.state,closed:[]};assert.ok(validClinic(independent));assert.equal(openClinicArchive(independent).event,'solved');assert.equal(clinicHearingRange(10,done.state),8);assert.equal(clinicHearingRange(10,s),10);
});
test('gas is local, unobstructed, non-stacking and permanently removed by its valve',()=>{
 const s=newClinic(),v=CLINIC_VALVES[0],point={floor:6,position:{x:v.x,z:v.z},visible:()=>true};
 assert.ok(clinicGasAt(s,point));assert.equal(clinicGasAt(s,{...point,floor:5}),false);assert.equal(clinicGasAt(s,{...point,visible:()=>false}),false);
 assert.equal(clinicGasAt(closeClinicValve(s,v.id),point),false);assert.equal(clinicGasAt(s,{...point,position:{x:v.x+5,z:v.z}}),false);
});
test('invalid and forged progress is rejected without mutating existing state',()=>{
 const s=newClinic();assert.equal(readClinicNote(s,'unknown'),s);assert.equal(closeClinicValve(s,'unknown'),s);assert.equal(tuneClinicDial(s,4),s);
 for(const bad of [null,{...s,solved:true},{...s,notes:['clinic-note-1','clinic-note-1']},{...s,closed:['no']},{...s,dials:[0,0,4]},{...s,extra:1}])assert.equal(validClinic(bad),false);
});

test('gas exposure warns before coughing, resets outside and never advances on invalid time',async()=>{
 const {advanceGasExposure,GAS_COUGH_DELAY}=await import('../src/clinic.js');
 assert.deepEqual(advanceGasExposure(0,true,2),{elapsed:2,cough:false});
 assert.deepEqual(advanceGasExposure(2,true,GAS_COUGH_DELAY-2),{elapsed:0,cough:true});
 assert.deepEqual(advanceGasExposure(3,false,10),{elapsed:0,cough:false});
 assert.deepEqual(advanceGasExposure(1,true,NaN),{elapsed:1,cough:false});
});

test('archive reward reduces only running hearing range, not other detection rules',async()=>{
 const {hearsRunning}=await import('../src/hearing.js');
 const base={active:true,sameFloor:true,hidden:false,running:true,moving:true,distance:4.5,occluded:false};
 assert.equal(hearsRunning({...base,range:clinicHearingRange(5,newClinic())}),true);
 assert.equal(hearsRunning({...base,range:clinicHearingRange(5,{...newClinic(),solved:true})}),false);
 assert.equal(hearsRunning({...base,distance:2,range:clinicHearingRange(5,{...newClinic(),solved:true})}),true);
});


test('patient history reward delays cough but not gas exposure indefinitely',async()=>{
 const {advanceGasExposure,GAS_COUGH_DELAY}=await import('../src/clinic.js');
 const {caseCoughDelay}=await import('../src/medical-case.js');
 const delay=caseCoughDelay(GAS_COUGH_DELAY,{solved:true});
 assert.equal(advanceGasExposure(0,true,4,delay).cough,false);
 assert.deepEqual(advanceGasExposure(4,true,2,delay),{elapsed:0,cough:true});
 assert.deepEqual(advanceGasExposure(5,false,2,delay),{elapsed:0,cough:false});
});
