import {test} from 'node:test';import assert from 'node:assert/strict';import {intake,reservations} from './reservation.mjs';
const input={...reservations[0],eventId:'demo-1',reason:'Failed cancellation',source:'system',note:'Synthetic failure'};
test('verified event creates linked ticket',()=>{const d={tickets:[]};assert.equal(intake(d,input).verified,true);assert.equal(d.tickets[0].reference,input.reference)});
test('replay does not duplicate',()=>{const d={tickets:[]};const a=intake(d,input);assert.equal(intake(d,input).ticketId,a.ticketId);assert.equal(d.tickets.length,1)});
test('changed replay rejected',()=>{const d={tickets:[]};intake(d,input);assert.throws(()=>intake(d,{...input,note:'different'}),/reused/)});
test('mismatched identity is unlinked',()=>{const d={tickets:[]};assert.equal(intake(d,{...input,guest:'Wrong guest'}).verified,false);assert.equal(d.tickets[0].reference,'');assert.equal(d.tickets[0].status,'Escalated')});
test('related issues not automatically merged',()=>{const d={tickets:[]};intake(d,input);const r=intake(d,{...input,eventId:'demo-2'});assert.equal(r.related.length,1);assert.equal(d.tickets.length,2)});
test('unrelated issue is not flagged',()=>{const d={tickets:[]};intake(d,input);assert.equal(intake(d,{...input,eventId:'demo-2',reason:'Receipt request'}).related.length,0)});
