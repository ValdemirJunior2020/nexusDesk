import {test} from 'node:test';import assert from 'node:assert/strict';import {assess} from './engine.mjs';
const rule={id:'demo',category:'Other',checks:['Review evidence']};
test('missing policy prevents closure',()=>assert.equal(assess({}).canResolve,false));
test('missing check prevents closure',()=>assert.equal(assess({category:'Other',owner:'Agent',evidence:'Demo'},[rule]).canResolve,false));
test('completed evidence-backed checks permit closure',()=>assert.equal(assess({category:'Other',owner:'Agent',evidence:'Demo',completed:['demo:Review evidence']},[rule]).canResolve,true));
test('repeat contacts flagged',()=>assert.ok(assess({contacts:3}).alerts.some(x=>x.includes('Repeat'))));
