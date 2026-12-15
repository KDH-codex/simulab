import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {tools} from '../interest/public/engine.js';
import {pages,origin} from '../interest/pages.mjs';
import {starting,evaluate,parseInputs,series,fields,href} from '../interest/public/shared.js';
import {resultMarkup,scheduleRows,csv} from '../interest/public/results.js';

test('server-rendered homepage and five calculator pages include working examples before scripts load',()=>{
  for(const path of ['/',...tools.map(t=>href(t.id))]){
    const p=pages.find(p=>p.path===path);
    const dom=new JSDOM(p.html,{url:origin+path});
    const d=dom.window.document;
    assert.ok(d.querySelector('.amount-line strong').textContent.endsWith('원'));
    assert.ok(d.querySelector('#fields').disabled,'never submit calculator inputs without JS');
    assert.equal(d.querySelectorAll('.chart path[stroke]').length,path==='/'?2:1);
    assert.ok(d.querySelectorAll('.numbers tbody tr').length>=3);
    dom.window.close();
  }
});
test('loan comparison agrees with separate repayment schedules, round-trip data and CSV export',()=>{
  const t=tools[0],v=starting(t,true);
  const r=evaluate(t,v,true);
  assert.equal(r.diff,5703050);assert.equal(r.side,'B');
  assert.deepEqual(series(t,r.first).slice(-1),[24366091]);
  assert.equal(series(t,r.second).at(-1),18663041);
  assert.equal(evaluate(t,{...v,rateB:4.5},true).side,'');
  assert.equal(evaluate(t,{...v,rateB:5},true).side,'A');
  const schedule=scheduleRows(r);
  assert.equal(schedule.columns.length,9);
  const lines=csv(schedule).trim().split('\r\n');
  assert.equal(lines.length,121);assert.equal(lines.at(-1).split(',').at(-1),'0');
  assert.equal(lines.at(-1).split(',')[4],'0');
});
test('all presets work with the default term and negative and incomplete inputs are rejected',()=>{
  for(const [i,t] of tools.entries())for(const compare of i<3?[true,false]:[false]){
    const dom=new JSDOM('<form>'+fields(t,compare)+'</form>');
    const form=dom.window.document.querySelector('form');
    const raw=Object.fromEntries(new dom.window.FormData(form));
    assert.deepEqual(parseInputs(t,raw,compare),starting(t,compare));
    for(const {dataset} of form.querySelectorAll('[data-set]')){
      const values=parseInputs(t,{...raw,amount:dataset.set},compare);
      assert.doesNotMatch(resultMarkup(t,values,evaluate(t,values,compare)),/undefined|NaN|Infinity/);
    }
    for(const amount of ['','-123','0','123,12','1e6','12 34','1<script>'])assert.throws(()=>parseInputs(t,{...raw,amount},compare));
    dom.window.close();
  }
});
test('a higher savings rate adds interest and tax does not change gross comparison',()=>{
  for(const t of tools.slice(1,3)){
    const v=starting(t,true);
    const r=evaluate(t,v,true);
    assert.equal(r.side,'B');
    assert.equal(r.diff,t.id==='deposit'?100000:32500);
    assert.equal(evaluate(t,{...v,tax:0},true).diff,r.diff);
    assert.equal(series(t,r.first)[1],r.first.schedule.data[0][3]);
  }
});
test('guide examples agree with live calculations including early repayment',()=>{
  const amount=120000000,months=120,rate=4.8;
  const [loan,deposit,saving,prepay,target]=tools;
  assert.equal(loan.calculate({amount,months,rate,method:'annuity'}).interest,31330498);
  assert.equal(loan.calculate({amount,months,rate,method:'principal'}).interest,29040000);
  const common={rate:3.6,months:12,method:'simple',tax:15.4};
  assert.equal(deposit.calculate({...common,amount:12000000}).interest-saving.calculate({...common,amount:1000000}).interest,198000);
  assert.equal(prepay.calculate({amount:30000000,months:24,rate,extra:10000000,after:12,fee:80000}).value,'181,903원');
  assert.equal(target.calculate({...common,amount:10000000,rate:4.2}).value,'817,598원');
});
