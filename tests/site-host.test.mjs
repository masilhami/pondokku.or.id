import test from 'node:test';
import assert from 'node:assert/strict';
import {isLiveHost} from '../src/lib/site-host.ts';
test('only exact intended production domains are indexable',()=>{
  for(const host of ['www.pondokku.or.id','pondokku.or.id','WWW.PONDOKKU.OR.ID']) assert.ok(isLiveHost(host),host);
  for(const host of ['pondokku-astro-preview.example.workers.dev','localhost','pondokku.or.id.attacker.invalid','preview.pondokku.or.id','www.pondokku.or.id.example.com']) assert.equal(isLiveHost(host),false,host);
});
