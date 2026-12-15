// Annual nominal rate in percentage points, paid monthly. No calendar-day
// adjustment, floating rate, grace period or fractional-won cash transactions.
const fmt = new Intl.NumberFormat('ko-KR', {maximumFractionDigits: 3});
const won = amount => fmt.format(amount) + '원';
const field = (key, label, unit, value, min, max, step = 1, hint) =>
  ({key, label, unit, value, min, max, step, hint});
const choice = (label, options) => ({
  key: 'method', label, unit: '', value: options[0][0],
  options: options.map(([value, name]) => ({value, label: name}))
});
const amount = (label, value) => field('amount', label, '원', value, 1, 100_000_000_000);
const rate = value => field('rate', '연 이율', '%', value, 0, 30, 0.001);
const term = (value, min = 1) => field('months', '기간', '개월', value, min, 600);
const loanInputs = (min = 1) => [amount('대출 원금', 100_000_000), rate(4), term(120, min)];
const savingsInputs = (label, value) => [
  amount(label, value), rate(3.5), term(12),
  choice('이자 계산 방식', [['simple','단리'], ['compound','월복리']]),
  field('tax', '이자 세율', '%', 15.4, 0, 100, 0.01,
    '15.4%는 일반과세 예시입니다. 적용받는 세율을 확인해 입력하세요.')
];

function validate(fields, input) {
  for (const {key, label, unit, min, max, step, options} of fields) {
    const x = input?.[key];
    if (options) {
      if (!options.some(option => option.value === x)) throw Error(label + '을 선택해 주세요.');
    } else {
      if (!Number.isFinite(x) || x < min || x > max) {
        throw Error(`${label} 범위는 ${fmt.format(min)}${unit}부터 ${fmt.format(max)}${unit}까지입니다.`);
      }
      if (Math.round(x * (1 / step)) / (1 / step) !== x) {
        throw Error(`${label} 항목은 ${step}${unit} 단위로 입력하세요.`);
      }
    }
  }
}

// Exact rational factors for savings. One unit is deposited at the beginning
// of the term (deposit), or at the beginning of every month (saving, target).
// Keep fractional interest through maturity, including monthly compounding.
function savingsFactors({rate, months, method}, recurring) {
  const numerator = BigInt(Math.round(rate * 1000));
  const denominator = 1_200_000n;
  const result = [];
  let earned = 0n;
  let scale = 1n;
  for (let i = 1; i <= months; i++) {
    const units = recurring ? BigInt(i) : 1n;
    if (method === 'simple' || !numerator) {
      earned += units * numerator;
      scale = denominator;
    } else {
      earned = earned * (denominator + numerator) + units * scale * numerator;
      scale *= denominator;
    }
    result.push([earned, scale]);
  }
  return result;
}

const nearest = (a, b) => (a + b / 2n) / b;
function savings({amount, tax, months, rate, method}, kind) {
  const recurring = kind !== 'deposit';
  const target = kind === 'target';
  const factors = savingsFactors({rate, months, method}, recurring);
  const gross = (payment, [factor, scale]) => nearest(payment * factor, scale);
  const taxRate = BigInt(Math.round(tax * 100));
  const atMaturity = payment => {
    const interest = gross(payment, factors.at(-1));
    const withheld = nearest(interest * taxRate, 10000n);
    const principal = payment * BigInt(recurring ? months : 1);
    return {interest, withheld, principal, total: principal + interest - withheld};
  };
  let payment = BigInt(amount);
  if (target) {
    // Use the actual after-tax, rounded cash calculation. An inverse based on
    // unrounded interest can miss the target or ask for one won too much.
    const goal = BigInt(amount);
    let lower = 0n;
    let upper = BigInt(Math.ceil(amount / months));
    while (upper - lower > 1n) {
      const mid = (lower + upper) / 2n;
      if (atMaturity(mid).total >= goal) upper = mid;
      else lower = mid;
    }
    payment = upper;
  }
  const result = atMaturity(payment);
  if (result.principal + result.interest > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw Error('세전 금액이 표시 가능한 범위를 넘습니다. 기간이나 금액, 금리를 줄여 주세요.');
  }
  const total = Number(result.total);
  const interest = Number(result.interest);
  const withheld = Number(result.withheld);
  const data = factors.map((factor, index) => {
    const paid = recurring || !index ? Number(payment) : 0;
    const principal = Number(payment) * (recurring ? index + 1 : 1);
    const accrued = Number(gross(payment, factor));
    return [index + 1, paid, principal, accrued, principal + accrued];
  });
  const rows = [
    ['납입 원금', won(Number(result.principal))], ['세전 이자', won(interest)],
    ['예상 세금', won(withheld)], ['세후 이자', won(interest - withheld)]
  ];
  if (target) rows.push(['세후 만기액', won(total)], ['목표 초과액', won(total - amount)]);
  return {
    label: target ? '매월 초 최소 납입액' : '세후 만기액',
    value: won(target ? Number(payment) : total), interest, rows,
    note:'월별 잔액은 세전 금액입니다. 만기 이자를 원 단위로 반올림하고 이자에만 입력 세율을 적용해 세금도 반올림했어요. 실제 일수나 세금 처리에 따라 달라집니다.',
    schedule:{columns:['회차', '납입액', '누적 원금', '누적 세전 이자', '세전 잔액'], data}
  };
}

// Keep one common denominator per loan segment. A fractional-won balance
// survives a prepayment without introducing a new rounding at that date.
function debtSegment(amount, rate, months, method, start = {paid:0n, accrued:0n, scale:1n}) {
  const n = BigInt(months);
  const u = BigInt(Math.round(rate * 1000));
  const d = 1_200_000n;
  const principal = BigInt(amount) * start.scale - start.paid;
  const annuity = u > 0n && method === 'annuity';
  // Payment factor for monthly rate u/d:
  // u(d+u)^n / [d((d+u)^n - d^n)].
  const growth = annuity ? (d + u) ** n : 0n;
  const factor = annuity ? d * (growth - d ** n) : n * d;
  const scale = factor * start.scale;
  const installment = principal * u * growth;
  let paid = start.paid * factor;
  let accrued = start.accrued * factor;
  let balance = principal * factor;
  const entries = [];
  for (let month = 1; month <= months; month++) {
    // The factor above makes each balance divisible by d before interest.
    const cost = (balance / d) * u;
    let part = annuity ? installment - cost : principal * d;
    if (method === 'bullet') part = month === months ? balance : 0n;
    balance -= part;
    paid += part;
    accrued += cost;
    entries.push({paid, accrued, scale});
  }
  return entries;
}

function debt(input, prepay) {
  const {amount, rate, months, after, extra, fee} = input;
  const original = debtSegment(amount, rate, months, prepay ? 'annuity' : input.method);
  const previous = Number(nearest(original.at(-1).accrued, original.at(-1).scale));
  if (prepay) {
    if (after >= months) throw Error('중도상환 회차는 마지막 회차보다 앞서야 합니다.');
    const split = original[after - 1];
    const outstanding = amount - Number(nearest(split.paid, split.scale));
    if (extra >= outstanding) {
      throw Error(`${after}회 납입 후 잔액은 ${won(outstanding)}입니다. 잔액보다 적은 원금을 입력하세요.`);
    }
    split.paid += BigInt(extra) * split.scale;
    original.splice(after, months - after, ...debtSegment(amount, rate, months - after, 'annuity', split));
  }
  const data = [];
  let principal = 0;
  let interest = 0;
  for (let month = 1; month <= months; month++) {
    // Difference cumulative rounded totals, avoiding drift at maturity.
    const current = original[month - 1];
    const paid = Number(nearest(current.paid, current.scale));
    const accrued = Number(nearest(current.accrued, current.scale));
    const part = paid - principal;
    const cost = accrued - interest;
    data.push([month, part, cost, part + cost, amount - paid]);
    principal = paid;
    interest = accrued;
  }
  const schedule = {columns:['회차', '원금', '이자', '상환액', '잔액'], data};
  if (prepay) {
    const saved = previous - interest;
    const net = saved - fee;
    return {
      label:net >= 0 ? '수수료를 뺀 절감액' : '수수료 반영 추가 비용',
      value:won(Math.abs(net)), interest, schedule,
      rows:[
        ['기존 첫 달 상환액', won(data[0][3] - (after === 1 ? extra : 0))],
        [`${after}회 중도상환 후 잔액`, won(data[after - 1][4])],
        [`${after + 1}회 상환액`, won(data[after][3])],
        ['기존 총이자', won(previous)], ['변경 후 총이자', won(interest)],
        ['줄어든 이자', won(saved)], ['중도상환 수수료', won(fee)]
      ],
      note:`${after}회 정기 납입 직후 ${won(extra)}을 더 갚고 만기는 유지했어요. 이 회차의 표에는 추가 원금이 포함됩니다. 수수료는 표에서 제외하고 절감액에만 반영했어요.`
    };
  }
  return {
    label:'첫 달 상환액', value:won(data[0][3]), interest, schedule,
    rows:[
      ['대출 원금', won(amount)], ['총이자', won(interest)],
      ['총상환액', won(amount + interest)], ['마지막 달 상환액', won(data.at(-1)[3])]
    ],
    note:'거치 기간 없이 고정금리로 매월 말에 갚는 예시입니다. 누적 원금과 이자를 각각 원 단위로 반올림해 월 납입액에 몇 원의 차이가 생길 수 있어요.'
  };
}

const kbLoan = {title:'KB국민은행 대출 계산기 · 세 가지 상환 방식', url:'https://omoney.kbstar.com/quics?QSL=F&page=C042003'};
const kbSaving = {title:'KB국민은행 적금 계산기 · 적립액과 일반과세', url:'https://omoney.kbstar.com/quics?page=C041978'};

const catalog = [
  {
    id:'loan', title:'대출이자 계산기',
    description:'원리금균등, 원금균등, 만기일시상환의 월 납입액과 총이자를 비교하세요.',
    fields:[...loanInputs(), choice('상환 방식', [
      ['annuity','원리금균등'], ['principal','원금균등'], ['bullet','만기일시상환']
    ])],
    intro:'1억 원을 같은 금리로 빌려도 첫 달에 갚는 원금이 다르면 이후 이자가 달라집니다. 첫 달에 필요한 금액과 마지막 회차까지 낼 이자를 함께 확인해 보세요.',
    steps:[
      {title:'첫 달 이자부터 검산하기', text:'월 이율 r은 연 이율(%)을 1,200으로 나눈 값입니다. 첫 달 이자는 대출 원금 P에 r을 곱해요. 다음 달부터는 매달 납입 직전의 남은 원금을 기준으로 계산합니다.'},
      {title:'상환 방식에 따라 달라지는 원금', text:'기간이 n개월이면 원리금균등 월 납입액은 P × r ÷ [1 − (1 + r)⁻ⁿ]입니다. 원금균등은 매월 P ÷ n에 그달 이자를 더합니다. 만기일시상환은 이자만 내다가 마지막 달에 원금까지 갚아요.'},
      {title:'마지막 달까지 비교하기', text:'월별 표에서 상환액과 잔액을 따로 보세요. 매달 갚는 원금과 이자를 합한 값이 상환액입니다. 금리와 기간이 같다면 원금을 일찍 갚을수록 총이자가 줄어듭니다.'}
    ],
    example:{title:'1억 원을 연 4%로 10년 빌리는 가상 사례', text:'원리금균등 첫 달에는 원금 679,118원과 이자 333,333원을 합쳐 1,012,451원을 냅니다. 총이자는 21,494,166원입니다. 같은 조건에서 원금균등 총이자는 약 2,016만 7천 원이고, 만기일시상환은 4천만 원입니다.'},
    faq:[
      {q:'원리금균등은 왜 원금이 갈수록 늘어나나요?', a:'원금이 줄면 매월 이자도 줄어요. 같은 월 납입액에서 이자를 빼고 남은 금액이 그달 갚는 원금이라서 뒤로 갈수록 원금 비중이 커집니다.'},
      {q:'연 이율이 0%면 어떻게 계산하나요?', a:'두 균등 방식은 원금을 기간으로 나눠 내고, 만기일시상환은 마지막에 원금을 냅니다. 세 방식 모두 총이자는 0원입니다.'},
      {q:'은행 상환 예정표와 금액이 다른 이유는 무엇인가요?', a:'여기서는 한 달을 1년의 12분의 1로 계산합니다. 실제 납입일 사이의 일수, 거치 기간, 변동금리, 수수료와 원 미만 금액 처리에 따라 차이가 납니다.'}
    ],
    related:['prepay','deposit','saving'], sources:[kbLoan]
  },
  {
    id:'deposit', title:'예금이자 계산기',
    description:'한 번 맡긴 목돈의 단리·월복리 이자와 세후 만기액을 계산하세요.',
    fields:savingsInputs('예치 원금', 10_000_000),
    intro:'목돈을 한 번 넣고 만기까지 찾지 않는 정기예금 상황입니다. 이자를 원금에 합치는 시점에 따라 차이가 얼마나 생기는지 같은 금리와 기간으로 비교할 수 있어요.',
    steps:[
      {title:'거치 기간을 개월 수로 입력하기', text:'예치 원금을 P, 개월 수를 n, 연 이율(%)을 1,200으로 나눈 월 이율을 r이라고 할게요. 1년 6개월은 18개월로 입력합니다.'},
      {title:'이자에 다시 이자가 붙는지 확인하기', text:'단리의 세전 이자는 P × r × n입니다. 월복리는 한 달의 이자를 다음 달 계산에 더하므로 세전 이자가 P × [(1 + r)ⁿ − 1]이 됩니다. 매월 이자를 꺼내 쓰는 조건과는 다릅니다.'},
      {title:'이자에만 세율 적용하기', text:'세전 이자에 입력 세율을 곱한 금액을 뺀 뒤 원금을 더합니다. 기본 15.4%는 은행 계산기의 일반과세 예시입니다. 실제 적용 조건을 확인하고 세율을 바꿔 주세요.'}
    ],
    example:{title:'1천만 원을 연 3.5%로 12개월 맡긴다면', text:'가상의 단리 예금은 세전 이자 350,000원에서 세금 53,900원을 빼고 10,296,100원을 받아요. 같은 조건의 월복리 세전 이자는 355,670원으로 단리보다 5,670원 많습니다.'},
    faq:[
      {q:'6개월만 예치하면 표시된 연 이율을 절반으로 입력하나요?', a:'연 이율은 그대로 두고 기간을 6개월로 입력하세요. 단리라면 연 이율에 해당하는 이자의 절반이 붙습니다.'},
      {q:'표 마지막 금액이 세후 만기액과 다른 이유는요?', a:'월별 표는 세금을 빼기 전의 잔액입니다. 예상 세금은 만기에 한 번 빼고 세후 금액을 따로 표시합니다.'},
      {q:'중도해지할 때 받을 금액도 알 수 있나요?', a:'이 도구는 약정 기간에 같은 이율이 적용되는 경우를 가정합니다. 중도해지 시점의 적용 이율과 별도 조건은 가입 기관에서 확인하세요.'}
    ],
    related:['saving','target','loan'],
    sources:[
      {title:'KB국민은행 예금 계산기 · 일반과세 예시', url:'https://omoney.kbstar.com/quics?page=C042002'},
      {title:'우리은행 예금 만기액 계산기 · 월 단위 계산 기준', url:'https://ssmt.wooribank.com/mpib/OneTouch?withyou=SCCSC0054'}
    ]
  },
  {
    id:'saving', title:'적금 계산기',
    description:'매월 초 납입하는 적금의 세전 이자와 세후 수령액을 계산하세요.',
    fields:savingsInputs('매월 납입액', 500_000),
    intro:'12개월 적금에서 첫 납입금에는 열두 달 동안 이자가 붙지만, 마지막 납입금에는 한 달만 붙습니다. 매달 같은 금액을 월초에 넣고 마지막 달 말에 찾는 조건입니다.',
    steps:[
      {title:'한 달에 넣는 금액 입력하기', text:'월 납입액을 A, 개월 수를 n으로 놓으면 납입 원금은 A × n입니다. 연 이율(%)을 1,200으로 나눈 값을 월 이율 r로 사용합니다.'},
      {title:'단리는 납입금마다 붙는 기간 더하기', text:'첫 달부터 마지막 달까지 이자가 붙는 기간을 더하면 n × (n + 1) ÷ 2개월입니다. 세전 이자는 A × r × n × (n + 1) ÷ 2로 계산해요.'},
      {title:'월복리는 매달 잔액에 새 납입금을 먼저 더하기', text:'전월 세전 잔액에 A를 더한 뒤 (1 + r)을 곱하면 이번 달의 세전 잔액입니다. 마지막 달 잔액에서 납입 원금을 빼면 세전 이자이고, 이 금액에 입력 세율을 적용합니다.'}
    ],
    example:{title:'월 50만 원을 1년 동안 연 3.5% 단리로 납입한다면', text:'가상 예시에서 12개월부터 1개월까지 합은 78개월입니다. 세전 이자는 500,000 × 0.035 × 78 ÷ 12 = 113,750원입니다. 일반과세 15.4% 예시로 세금을 반올림하면 17,518원이고 세후 만기액은 6,096,232원입니다.'},
    faq:[
      {q:'같은 금리의 예금에 600만 원을 넣었을 때와 이자가 왜 다른가요?', a:'예금은 600만 원 전액에 처음부터 이자가 붙습니다. 월 50만 원 적금은 첫 달에 50만 원만 들어가고 마지막 달에야 원금이 600만 원이 됩니다.'},
      {q:'자유적금도 계산할 수 있나요?', a:'매월 같은 금액을 월초에 넣는 경우만 계산합니다. 실제 날짜가 다르거나 중간에 납입을 쉬면 실제 이자와 차이가 생깁니다.'}
    ],
    related:['target','deposit','loan'],
    sources:[kbSaving, {title:'우리은행 적금 만기액 계산기 · 세후 이자', url:'https://ssmt.wooribank.com/mpib/OneTouch?withyou=SCCSC0055'}]
  },
  {
    id:'prepay', title:'대출 중도상환 계산기',
    description:'일부 원금을 미리 갚을 때 다음 달 납입액과 수수료를 뺀 절감액을 확인하세요.',
    fields:[
      ...loanInputs(2),
      field('after', '중도상환 시점', '회차', 24, 1, 599, 1, '이 회차의 정기 납입을 마친 직후로 계산합니다.'),
      field('extra', '추가 상환 원금', '원', 10_000_000, 1, 99_999_999_999),
      field('fee', '중도상환 수수료', '원', 50_000, 0, 100_000_000_000, 1, '은행에서 확인한 수수료 금액을 입력하세요. 면제라면 0원입니다.')
    ],
    intro:'원리금균등 대출의 원금을 한 번 더 갚고 만기는 유지하는 조건입니다. 남은 기간의 월 상환액을 다시 구한 뒤 절약되는 이자와 지금 낼 수수료를 비교합니다.',
    steps:[
      {title:'정기 납입 직후 잔액 확인하기', text:'대출 당시 원금과 전체 기간을 입력하세요. 예를 들어 24회차를 선택하면 24번째 정기 납입을 먼저 반영하고 남은 원금에서 추가 상환액을 뺍니다.'},
      {title:'남은 기간으로 월 상환액 다시 구하기', text:'추가 상환 후 잔액을 B, 남은 개월 수를 m, 연 이율(%)을 1,200으로 나눈 월 이율을 r이라 하면 새 월 납입액은 B × r ÷ [1 − (1 + r)⁻ᵐ]입니다. 금리가 0%라면 B ÷ m입니다. 중간 잔액의 원 미만 금액은 계산에 그대로 유지해요.'},
      {title:'수수료를 반영해 차액 확인하기', text:'기존 총이자에서 변경 후 총이자와 수수료를 차례로 뺍니다. 이미 갚은 원금은 비용에 한 번 더 넣지 않아요. 수수료가 줄어든 이자보다 더 크면 추가 비용으로 표시합니다.'}
    ],
    example:{title:'연 4%로 빌린 1억 원 중 1천만 원을 먼저 갚는다면', text:'가상의 120개월 대출에서 24회 납입 후 1천만 원을 추가로 갚으면 총이자가 21,494,166원에서 19,792,462원으로 줄어요. 예시 수수료 50,000원을 빼면 차액은 1,651,704원입니다.'},
    faq:[
      {q:'수수료율을 입력해도 되나요?', a:'수수료는 원 단위 금액으로 입력하세요. 은행과 상품, 남은 기간, 면제 조건에 따라 달라지므로 상환 예정일 기준 금액을 은행에서 확인하세요.'},
      {q:'기간을 줄이거나 전액 상환하는 경우도 포함되나요?', a:'여기서는 일부 원금만 상환하고 만기를 유지합니다. 납입액 유지 후 기간 단축, 여러 번의 중도상환, 전액 상환은 계산 범위에 포함되지 않습니다.'},
      {q:'결과에 다른 투자 수익도 반영되나요?', a:'절감액은 두 대출 일정의 명목 이자 차이에서 입력한 수수료만 뺀 값입니다. 자금의 다른 사용처, 물가, 현금 여유는 반영하지 않습니다.'}
    ],
    related:['loan','deposit','target'],
    sources:[kbLoan, {title:'우리은행 대출 관련 수수료 · 중도상환해약금', url:'https://spot.wooribank.com/pot/Dream?withyou=CMCOM0245'}]
  },
  {
    id:'target', title:'목표금액 모으기 계산기',
    description:'세후 목표금액과 기간을 정하고 매달 얼마씩 적립해야 하는지 역산하세요.',
    fields:savingsInputs('세후 목표금액', 10_000_000),
    intro:'정해 둔 날짜에 쓸 돈이 있다면 세금을 빼고 실제로 필요한 금액부터 입력하세요. 시작 잔액은 0원이며 매월 초 같은 금액을 적립한 뒤 마지막 달 말에 받는 조건입니다.',
    steps:[
      {title:'이자를 빼고 필요한 월 납입액 구하기', text:'목표금액을 개월 수로 나눠 원 단위로 올림하세요. 이자가 전혀 없어도 목표를 채우는 월 납입액으로, 이후 계산의 상한입니다.'},
      {title:'세후 금액으로 후보 확인하기', text:'납입액을 A, 개월 수를 n, 연 이율(%)을 1,200으로 나눈 값을 r로 놓습니다. 단리 이자는 A × r × n × (n + 1) ÷ 2입니다. 월복리는 매월 초 A를 더하고 매월 말 잔액에 (1 + r)을 곱합니다.'},
      {title:'목표에 도달하는 가장 작은 원 단위 찾기', text:'각 후보의 세전 이자를 반올림한 뒤 예상 세금을 반올림해 차감합니다. 세후 만기액이 목표보다 작으면 월 납입액을 올리고, 충분하면 낮춰 보면서 최소 금액을 찾습니다.'}
    ],
    example:{title:'1년 뒤 세후 1천만 원이 필요하다면', text:'연 3.5% 단리, 이자 세율 15.4%를 가정하면 월 820,179원씩 12회 납입한 원금은 9,842,148원입니다. 세후 이자 157,856원을 더하면 10,000,004원이 됩니다. 매월 1원씩 줄이면 목표에 미치지 못합니다.'},
    faq:[
      {q:'왜 목표보다 몇 원 더 모이나요?', a:'월 납입액을 매번 같은 정수 금액으로 정해요. 매월 1원을 더 내면 12개월 동안 원금만 12원 늘기 때문에 목표와 정확히 일치하지 않을 수 있습니다.'},
      {q:'이미 모아 둔 돈이 있다면 어떻게 하나요?', a:'별도로 보관한 돈이 만기에 얼마가 될지 먼저 확인하세요. 목표에서 그 세후 금액을 뺀 나머지만 입력하면 새로 모을 월 납입액을 계산할 수 있습니다.'},
      {q:'결과 금액이 실제 상품의 최소 가입액인가요?', a:'입력한 조건에 따른 수학적 최소액입니다. 실제 상품의 가입 단위, 월 한도, 적용 이율과 납입일을 별도로 확인하세요.'}
    ],
    related:['saving','deposit','prepay'],
    sources:[kbSaving, {title:'우리은행 목표금액별 적금 월 납입액 계산기', url:'https://ssmt.wooribank.com/mpib/OneTouch?withyou=SCCSC0056'}]
  }
];

export const tools = catalog.map(spec => ({
  ...spec,
  calculate(values) {
    validate(spec.fields, values);
    if (spec.id === 'loan' || spec.id === 'prepay') return debt(values, spec.id === 'prepay');
    return savings(values, spec.id);
  }
}));
