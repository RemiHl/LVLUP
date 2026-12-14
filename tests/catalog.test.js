import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFilters,apiParams} from '../src/components/resume/catalogFilters.js';
test('filters and pagination',()=>{const p=apiParams(readFilters(new URLSearchParams('search=gta&year=2020&platforms=4&metacritic=75%2C100&page=2')));assert.equal(p.get('dates'),'2020-01-01,2020-12-31');assert.equal(p.get('page'),'2');assert.equal(p.get('platforms'),'4');assert.equal(p.get('metacritic'),'75,100');assert.equal(p.has('ordering'),false);});
test('invalid filters and default ordering',()=>{const p=apiParams(readFilters(new URLSearchParams('page=-1&platforms=bad&ordering=bad&year=bad')));assert.equal(p.get('page'),'1');assert.equal(p.get('ordering'),'-added');assert.equal(p.has('platforms'),false);assert.equal(p.has('dates'),false);});
