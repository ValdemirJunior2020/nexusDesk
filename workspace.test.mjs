import {test} from 'node:test';import assert from 'node:assert/strict';import {appendMessage,assertVersion,metadata} from './workspace.mjs';
const input={version:0,visibility:'internal',body:'Demo note',requestId:'demo-1'};
test('append preserves old entries',()=>{const t={messages:[{id:'old'}]};appendMessage(t,input);assert.equal(t.messages.length,2);assert.equal(t.messages[0].id,'old');assert.equal(t.version,1)});
test('stale write blocked',()=>assert.throws(()=>appendMessage({version:1},input),/changed/));
test('duplicate blocked',()=>{const t={};appendMessage(t,input);assert.throws(()=>appendMessage(t,{...input,version:1}),/Duplicate/)});
test('side conversation needs recipient',()=>assert.throws(()=>appendMessage({}, {...input,visibility:'side'}),/recipient/));
test('metadata allowlist',()=>assert.equal(metadata({secret:'x'}).secret,undefined));
