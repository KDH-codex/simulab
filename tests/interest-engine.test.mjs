import test from 'node:test';
import assert from 'node:assert/strict';
import {tools} from '../interest/public/engine.js';

const get = id => tools.find(tool => tool.id === id);
const defaults = id => Object.fromEntries(get(id).fields.map(({key, value}) => [key, value]));
const calculate = (id, changes = {}) => get(id).calculate({...defaults(id), ...changes});
const details = result => Object.fromEntries(result.rows);
const digits = text => +text.replaceAll(',', '').replace('원', '');

test('every calculator has a reproducible example and a monthly numeric schedule', () => {
  const samples = {
    loan:['1,012,451원', 21_494_166],
    deposit:['10,296,100원', 350_000],
    saving:['6,096,232원', 113_750],
    prepay:['1,651,704원', 19_792_462],
    target:['820,179원', 186_591]
  };
  assert.deepEqual(tools.map(x => x.id), Object.keys(samples));
  for (const tool of tools) {
    const input = Object.freeze(defaults(tool.id));
    const result = tool.calculate(input);
    assert.deepEqual([result.value, result.interest], samples[tool.id]);
    assert.ok(tool.related.every(id => get(id) && id !== tool.id));
    assert.ok(tool.sources.length && tool.sources.every(source => source.url.startsWith('https://')));
    assert.ok(tool.steps.length && tool.faq.length && tool.example.title && tool.example.text);
    assert.ok(result.label && result.note);
    for (const [label, value] of result.rows) {
      assert.ok(label && typeof label === 'string');
      assert.match(value, /^[\d,]+원$/);
    }
    const {columns, data} = result.schedule;
    assert.equal(data.length, input.months);
    data.forEach((line, i) => {
      assert.equal(line.length, columns.length);
      assert.equal(line[0], i + 1);
      assert.ok(line.every(x => Number.isSafeInteger(x) && x >= 0));
    });
    assert.deepEqual(result, tool.calculate(input));
  }
});

test('field limits, nonnumeric values and unknown calculation methods are rejected', () => {
  for (const tool of tools) {
    assert.throws(() => tool.calculate({}), /범위/);
    for (const {key, options, min, max, step} of tool.fields) {
      const invalid = options ? [null, 1, '', 'unsupported']
        : [null, '', '1', undefined, NaN, Infinity, min - step, max + step, min + step / 2];
      for (const value of invalid) {
        assert.throws(() => calculate(tool.id, {[key]:value}), /범위|선택|단위/, tool.id + '.' + key);
      }
    }
  }
  assert.throws(() => calculate('saving', {
    amount:100_000_000_000, rate:30, months:600, method:'compound'
  }), /표시 가능한 범위/);
});

function reconcileLoan(result, amount) {
  let balance = amount;
  let accrued = 0;
  for (const [,principal, interest, paid, shown] of result.schedule.data) {
    assert.ok(principal >= 0 && interest >= 0);
    assert.equal(paid, principal + interest);
    balance -= principal;
    accrued += interest;
    assert.equal(shown, balance);
  }
  assert.equal(balance, 0);
  assert.equal(accrued, result.interest);
}

test('loan methods have distinct payments, interest and maturity cash flows', () => {
  const annuity = calculate('loan');
  assert.deepEqual(annuity.schedule.data[0], [1, 679118, 333333, 1012451, 99320882]);
  const principal = calculate('loan', {method:'principal'});
  assert.equal(principal.interest, 20_166_667);
  const bullet = calculate('loan', {method:'bullet'});
  assert.equal(bullet.interest, 40_000_000);
  assert.equal(bullet.schedule.data.at(-2)[4], 100_000_000);
  assert.equal(bullet.schedule.data.at(-1)[1], 100_000_000);
  for (const result of [annuity, principal, bullet]) reconcileLoan(result, 100_000_000);
});

test('annuity schedule agrees with an independent monthly balance simulation', () => {
  const amount = 245_678_901, months = 271, rate = 4.159;
  const r = rate / 1200;
  const pmt = amount * r / (1 - (1 + r) ** -months);
  const result = calculate('loan', {amount, months, rate});
  let balance = amount;
  for (const row of result.schedule.data) {
    balance += balance * r - pmt;
    assert.ok(Math.abs(row[4] - balance) < 0.50001);
    assert.ok(Math.abs(row[3] - pmt) <= 2);
  }
  assert.equal(result.interest, Math.round(months * pmt - amount));
  reconcileLoan(result, amount);
});

test('exact half-won interest rounds up even when payment and principal nearly cancel', () => {
  for (const method of ['annuity','principal','bullet']) {
    for (const months of [2,3,24]) {
      const half = calculate('loan', {method, amount:50, rate:12, months});
      assert.equal(half.schedule.data[0][2], 1);
      reconcileLoan(half, 50);
    }
  }
});

test('one payment, zero rates and long terms keep totals and balances consistent', () => {
  for (const method of ['annuity','principal','bullet']) {
    const single = calculate('loan', {amount:10000, rate:12, months:1, method});
    assert.deepEqual(single.schedule.data, [[1,10000,100,10100,0]]);
    const free = calculate('loan', {amount:100, rate:0, months:7, method});
    assert.equal(free.interest, 0);
    reconcileLoan(free, 100);
    for (const rate of [0.001, 30]) {
      reconcileLoan(calculate('loan', {amount:100_000_000_000, rate, months:600, method}), 100_000_000_000);
    }
  }
});

test('prepayment falls immediately after the chosen installment and fees stay outside interest', () => {
  const base = calculate('loan');
  const changed = calculate('prepay');
  const rows = changed.schedule.data;
  assert.deepEqual(rows.slice(0,23), base.schedule.data.slice(0,23));
  assert.equal(rows[23][2], base.schedule.data[23][2]);
  assert.equal(rows[23][3], base.schedule.data[23][3] + 10_000_000);
  assert.equal(rows[23][4], 73_060_835);
  assert.equal(rows[24][3], 890_559);
  assert.equal(changed.value, '1,651,704원');
  const waived = calculate('prepay', {fee:0});
  assert.equal(waived.value, '1,701,704원');
  assert.deepEqual(waived.schedule, changed.schedule);
  assert.equal(changed.interest, waived.interest);
  reconcileLoan(changed, 100_000_000);
});

test('prepayment guide recovers the 80,000 won fee after the third payment', () => {
  const input = {amount:30_000_000, rate:4.8, months:24, after:12, extra:10_000_000, fee:80000};
  const base = calculate('loan', input);
  const changed = calculate('prepay', input);
  assert.equal(base.interest, 1_522_951);
  assert.equal(changed.interest, 1_261_048);
  assert.equal(changed.value, '181,903원');
  const net = [];
  let saved = -input.fee;
  for (let month = input.after; month < input.after + 3; month++) {
    saved += base.schedule.data[month][2] - changed.schedule.data[month][2];
    net.push(saved);
  }
  assert.deepEqual(net, [-40000, -3261, 30205]);
});

test('prepayment enforces a positive residual, handles the first or penultimate payment, and shows a loss', () => {
  const terms = {rate:0, amount:120000, months:12, extra:5000, fee:100};
  const early = calculate('prepay', {...terms, after:1});
  assert.match(early.label, /추가 비용/);
  assert.equal(early.value, '100원');
  assert.equal(early.interest, 0);
  assert.equal(details(early)['기존 첫 달 상환액'], '10,000원');
  reconcileLoan(early, terms.amount);
  const late = calculate('prepay', {...terms, after:11});
  assert.deepEqual(late.schedule.data.at(-1), [12,5000,0,5000,0]);
  assert.throws(() => calculate('prepay', {...terms, after:12}), /마지막/);
  assert.throws(() => calculate('prepay', {...terms, after:11, extra:10000}), /잔액/);
  assert.throws(() => calculate('prepay', {...terms, after:11, extra:10001}), /잔액/);
});

test('a deposit is funded once, an installment savings account at each month start', () => {
  const terms = {amount:10000, months:2, rate:12, tax:0};
  assert.deepEqual(calculate('deposit', terms).schedule.data,
    [[1,10000,10000,100,10100], [2,0,10000,200,10200]]);
  assert.deepEqual(calculate('saving', terms).schedule.data,
    [[1,10000,10000,100,10100], [2,10000,20000,300,20300]]);
  assert.equal(calculate('deposit', {...terms, method:'compound'}).value, '10,201원');
  assert.equal(calculate('saving', {...terms, method:'compound'}).value, '20,301원');
  assert.equal(calculate('deposit', {method:'compound'}).interest, 355670);
});

test('compounding retains fractional interest and matches closed forms', () => {
  const amount = 1234567, months = 77, rate = 3.179;
  const r = rate / 1200, factor = (1 + r) ** months;
  const terms = {amount, months, rate, method:'compound'};
  assert.equal(calculate('deposit', terms).interest, Math.round(amount * (factor - 1)));
  assert.equal(calculate('saving', terms).interest, Math.round(amount * ((factor - 1) * (1 + r) / r - months)));
  for (const id of ['deposit','saving']) {
    const result = calculate(id, {...terms, rate:0});
    assert.equal(result.interest, 0);
    assert.equal(result.schedule.data.at(-1)[4], amount * (id === 'deposit' ? 1 : months));
  }
});

test('tax rounds on gross interest at maturity, never on the principal', () => {
  const half = calculate('deposit', {amount:50, months:1, rate:12, tax:50});
  assert.equal(half.interest, 1);
  assert.equal(half.value, '50원');
  const saving = calculate('saving');
  assert.equal(details(saving)['예상 세금'], '17,518원');
  assert.equal(calculate('saving', {tax:100}).value, '6,000,000원');
  assert.equal(calculate('saving', {tax:0}).value, '6,113,750원');
});

test('target solves for the least whole-won monthly payment after both rounding steps', () => {
  assert.equal(calculate('target', {rate:3.6}).value, '819,809원');
  assert.equal(calculate('target', {amount:1000, months:3, rate:0}).value, '334원');
  assert.equal(calculate('target', {amount:1, months:600}).value, '1원');
  for (const method of ['simple','compound']) {
    for (const tax of [0, 15.4, 100]) {
      for (const months of [1,12,61]) {
        const goal = 10_000_000;
        const terms = {method, months, tax, rate:3.6};
        const result = calculate('target', {...terms, amount:goal});
        const amount = digits(result.value);
        const enough = calculate('saving', {...terms, amount});
        const short = calculate('saving', {...terms, amount:amount - 1});
        assert.ok(digits(enough.value) >= goal && digits(short.value) < goal);
        assert.deepEqual(enough.schedule, result.schedule);
        assert.equal(enough.interest, result.interest);
      }
    }
  }
});
