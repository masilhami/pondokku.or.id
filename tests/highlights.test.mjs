import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseHighlights,nextHighlight} from '../src/lib/highlights.ts';
test('keep selected category first then fill with published posts without duplicates',()=>{
 const posts=[{slug:'news',categoryId:'news'},{slug:'video',categoryId:'activity'},{slug:'story',categoryId:'story'},{slug:'video',categoryId:'activity'}];
 assert.deepEqual(chooseHighlights(posts,'activity').map(x=>x.slug),['video','news','story']);
 assert.deepEqual(chooseHighlights(posts,undefined,2).map(x=>x.slug),['news','video']);
 assert.deepEqual(chooseHighlights([],'activity'),[]);
});
test('next and previous wrap in either direction and handle empty/single',()=>{
 assert.equal(nextHighlight(2,3),0);assert.equal(nextHighlight(0,3,-1),2);
 assert.equal(nextHighlight(0,1),0);assert.equal(nextHighlight(0,0),0);
});
