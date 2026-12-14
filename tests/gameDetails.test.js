import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pcRequirements,formatRelease,similarGames,names} from '../src/components/resume/gameDetailsData.js';
test('PC requirements are optional and PC-specific',()=>{assert.deepEqual(pcRequirements(null),{minimum:'',recommended:''});assert.deepEqual(pcRequirements([{platform:{id:4},requirements:{minimum:' CPU ',recommended:null}}]),{minimum:'CPU',recommended:''});assert.equal(pcRequirements([{platform:{id:5},requirements:{minimum:'wrong'}}]).minimum,'');});
test('dates and missing names',()=>{assert.equal(formatRelease(null),'Non renseignée');assert.equal(formatRelease('2025-02-30'),'Non renseignée');assert.equal(formatRelease('2025-01-02'),'02/01/2025');assert.deepEqual(names([null,{name:'PC'}]),['PC']);});
test('suggestions exclude current game and duplicates, maximum six',()=>{assert.deepEqual(similarGames([{id:1,name:'Current'},{id:2,name:'Other'},{id:2,name:'Other'}], '1').map(g=>g.id),[2]);assert.equal(similarGames(Array.from({length:10},(_,i)=>({id:i+2,name:'Game'})),1).length,6);});
