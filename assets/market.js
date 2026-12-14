// Market 탭: 지표를 입력하면 Note > 시장분석 글(Markdown)을 만들어 GitHub에 올린다.
// 글이 posts/note/ 에 커밋되면 GitHub Actions 가 posts/index.json 을 갱신해 Note 목록에 나타난다.
(function () {
  const REPO = { owner: 'lhlindaeyo', repo: 'stocklog', branch: 'main' };
  const KEY = 'market-draft-v1';

  const U = {
    ecos: 'https://ecos.bok.or.kr/', kosis: 'https://kosis.kr/', customs: 'https://www.customs.go.kr/',
    spg: 'https://www.pmi.spglobal.com/', bea: 'https://www.bea.gov/', bls: 'https://www.bls.gov/',
    fed: 'https://www.federalreserve.gov/', fred: 'https://fred.stlouisfed.org/', ism: 'https://www.ismworld.org/',
    census: 'https://www.census.gov/retail/index.html', nbs: 'https://www.stats.gov.cn/english/',
    pbc: 'https://www.pbc.gov.cn/en/', inv: 'https://www.investing.com/',
  };

  // [번호, 지표, 주기, 해석 기준, 출처 URL, 출처 이름]
  const COUNTRIES = [
    { id: 'kr', name: '한국', title: '한국 거시경제',
      note: 'K8(수출·반도체)을 특히 중요하게 본다. S&P Global 제조업 PMI와 한국은행 BSI는 섞어 쓰지 않는다.',
      items: [
        ['K1', 'Real GDP Growth', '분기', '이전 분기보다 개선되는지', U.ecos, '한국은행 ECOS'],
        ['K2', 'CPI / Core CPI', '월간', 'Headline과 Core 방향이 일치하는지', U.ecos, '한국은행 ECOS'],
        ['K3', 'PPI', '월간', '소비자 물가보다 빠르게 오르는지', U.ecos, '한국은행 ECOS'],
        ['K4', 'Base Rate', '정책 결정 시', '인상·동결·인하 방향', U.ecos, '한국은행 ECOS'],
        ['K5', '10Y 국고채 금리', '일간', '성장 기대인지 인플레이션 우려인지', U.ecos, '한국은행 ECOS'],
        ['K6', 'Manufacturing PMI', '월간', '50 기준 확장·위축', U.spg, 'S&P Global PMI'],
        ['K7', '실업률 / 취업자 수', '월간', '취업자 수와 실업률을 함께', U.kosis, 'KOSIS'],
        ['K8', '수출 증가율 / 반도체 수출', '월간', '전체 수출과 반도체가 함께 증가하는지', U.customs, '관세청'],
      ] },
    { id: 'us', name: '미국', title: '미국 거시경제',
      note: '미국은 고용과 소비가 핵심이다. 주간 신규 실업수당 청구 건수를 U7 메모에 함께 적는다.',
      items: [
        ['U1', 'Real GDP Growth', '분기', '소비·투자·정부지출·순수출 중 성장 견인 요인', U.bea, 'BEA'],
        ['U2', 'CPI / Core CPI', '월간', 'Core CPI의 MoM과 YoY를 함께', U.bls, 'BLS'],
        ['U3', 'PPI', '월간', '기업 비용 상승 압력', U.bls, 'BLS'],
        ['U4', 'Fed Funds Rate', '정책 결정 시', '시장의 인하 기대 vs 실제 연준 정책', U.fed, 'Federal Reserve'],
        ['U5', '10Y Treasury Yield', '일간', '2Y와 함께 수익률 곡선 변화 확인', U.fred, 'FRED'],
        ['U6', 'ISM 제조업 / 서비스업 PMI', '월간', '제조업과 서비스업을 따로 판단', U.ism, 'ISM'],
        ['U7', '실업률 / Nonfarm Payrolls', '월간', 'NFP와 실업률을 함께', U.bls, 'BLS'],
        ['U8', 'Retail Sales', '월간', '소비 증가가 실질 성장으로 이어지는지', U.census, 'U.S. Census Bureau'],
      ] },
    { id: 'cn', name: '중국', title: '중국 거시경제',
      note: 'C3·C6·C7·C8 조합이 중요하다. 산업생산은 느는데 PPI가 내리고 소매판매가 부진하면 내수 수요가 약하다는 신호일 수 있다.',
      items: [
        ['C1', 'Real GDP Growth', '분기', '정부 성장 목표와 실제 성장률 비교', U.nbs, 'NBS'],
        ['C2', 'CPI', '월간', '소비 회복 여부, 물가 하락 압력', U.nbs, 'NBS'],
        ['C3', 'PPI', '월간', '생산자 물가의 지속적 하락 여부', U.nbs, 'NBS'],
        ['C4', '1Y / 5Y LPR', '월간', '대출금리 인하를 통한 부양 여부', U.pbc, "People's Bank of China"],
        ['C5', '10Y 국채 금리', '일간', '금리 하락이 둔화·정책 대응과 관련 있는지', U.inv + 'rates-bonds/', 'Investing.com'],
        ['C6', 'NBS 제조업 / 비제조업 PMI', '월간', '제조업과 비제조업을 분리해서 판단', U.nbs, 'NBS'],
        ['C7', 'Industrial Production', '월간', '제조업 중심 생산 증가 여부', U.nbs, 'NBS'],
        ['C8', 'Retail Sales', '월간', '내수 소비 회복 여부', U.nbs, 'NBS'],
      ] },
  ];

  const MARKETS = [
    ['G1', 'S&P 500', '미국 주식시장', U.inv + 'indices/'],
    ['G2', 'NASDAQ Composite', '기술주 및 성장주', U.inv + 'indices/'],
    ['G3', 'KOSPI', '한국 주식시장', U.inv + 'indices/'],
    ['G4', 'USD/KRW', '원화 환율', U.inv + 'currencies/'],
    ['G5', 'USD/CNY', '위안화 환율', U.inv + 'currencies/'],
    ['G6', 'U.S. 2Y / 10Y Spread', '장단기 금리차', 'https://fred.stlouisfed.org/series/T10Y2Y'],
    ['G7', 'VIX', '시장 변동성', 'https://www.cboe.com/tradable_products/vix/'],
    ['G8', 'WTI Crude Oil', '에너지 가격 및 물가 압력', U.inv + 'commodities/'],
  ];

  // 투자자 심리 핵심 5개: 숫자로 받아 전주 대비 변화와 신호를 계산한다.
  const SENT = [
    { id: 'cnn', name: 'CNN Fear & Greed', role: '종합 심리 · 매일', hint: '0~100 · 25 이하 공포 · 75 이상 탐욕', url: 'https://www.cnn.com/markets/fear-and-greed', src: 'CNN Fear & Greed Index',
      fields: [['v', '지수']] },
    { id: 'aaii', name: 'AAII Sentiment', role: '개인투자자 기대 · 목요일 발표', hint: '향후 6개월 전망 %, 낙관·비관 과열 여부', url: 'https://www.aaii.com/sentimentsurvey', src: 'AAII Sentiment Survey',
      fields: [['bull', 'Bullish %'], ['neu', 'Neutral %'], ['bear', 'Bearish %']] },
    { id: 'vol', name: 'VIX / VKOSPI', role: '예상 변동성 · 매일', hint: '급등 여부, 전주 대비 변화', url: 'https://www.cboe.com/tradable_products/vix/', src: 'CBOE VIX, KRX VKOSPI',
      fields: [['vix', 'VIX'], ['vkospi', 'VKOSPI']] },
    { id: 'naaim', name: 'NAAIM Exposure', role: '기관 투자 행동 · 수요일 기준, 목요일 공개', hint: '액티브 운용자의 주식 노출 수준', url: 'https://naaim.org/programs/naaim-exposure-index/', src: 'NAAIM Exposure Index',
      fields: [['v', '노출지수']] },
    { id: 'hy', name: 'High Yield Spread', role: '신용시장 위험 · 매일 (FRED)', hint: '확대 = 경계 증가 · 축소 = 위험 선호', url: 'https://fred.stlouisfed.org/series/BAMLH0A0HYM2', src: 'FRED BAMLH0A0HYM2',
      fields: [['v', '스프레드 %p']] },
  ];
  const SUB = [
    ['pc', 'CBOE Put/Call Ratio', '풋·콜 옵션 수요 비교'],
    ['frgn', '한국 외국인 수급', '외국인의 국내 주식 매매 (억원)'],
    ['indiv', '한국 개인 수급', '개인투자자 매매 방향 (억원)'],
    ['tv', 'KOSPI 거래대금', '시장 참여·거래 활발도'],
  ];

  const AREAS = [['growth', 'Growth', '성장'], ['inflation', 'Inflation', '물가'], ['employment', 'Employment', '고용'], ['monetary', 'Monetary', '통화정책'], ['consumption', 'Consumption', '소비']];
  const SCORE_OPTS = ['', '+2', '+1', '0', '-1', '-2'];
  const CONF_OPTS = ['', '높음', '중간', '낮음'];

  // 해석 칸: [키, 제목, 안내, 월간 전용]
  const ANALYSIS = [
    ['compare', '3개국 경기 방향 비교', '한국·미국·중국 중 어디가 좋아지고 어디가 나빠지는가', true],
    ['regime', '경기 국면: 성장 × 물가', '성장과 물가의 조합으로 국면 판단 (예: 성장 견조 + 물가 상승 = 과열 경계)', true],
    ['policy', '중앙은행 통화정책 비교', 'Fed · 한국은행 · PBOC 방향, 시장 기대와의 차이', true],
    ['sentiment', '투자 심리 해석', '지표들이 같은 방향인가? 자동 판정 신호를 참고해 적는다', false],
    ['market', '실물과 금융시장의 관계', '주가·금리·환율이 실물지표와 같은 방향인가, 괴리가 있는가', false],
  ];

  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const lastMonth = () => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };

  let S = {};
  try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { S = {}; }
  const DEFAULTS = { mode: 'monthly', date: today(), period: lastMonth(), 'skip.cn': '' };
  Object.keys(DEFAULTS).forEach(k => { if (S[k] === undefined) S[k] = DEFAULTS[k]; });
  const g = k => S[k] ?? '';
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  // ---------- 폼 ----------
  const inp = (k, ph = '', type = 'text', extra = '') =>
    `<input data-k="${k}" type="${type}"${type === 'number' ? ' step="any" inputmode="decimal"' : ''} placeholder="${esc(ph)}" ${extra}/>`;
  const area = (k, ph = '', rows = 3) => `<textarea data-k="${k}" rows="${rows}" placeholder="${esc(ph)}"></textarea>`;
  const sel = (k, opts, label) => `<select data-k="${k}" aria-label="${esc(label)}">${opts.map(o => `<option value="${o}">${o || '—'}</option>`).join('')}</select>`;
  const field = (label, html, cls = '', small = '') => `<label class="f ${cls}">${label}${small ? ` <small>${small}</small>` : ''}${html}</label>`;
  const sec = (title, sub, body, cls = '', extra = '') =>
    `<section class="mk-sec ${cls}"${extra}><h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}<div class="mk-body">${body}</div></section>`;

  function buildForm() {
    let h = '';
    h += sec('기본 정보', '', `
      <div class="mk-mode chips" id="mode">
        <button type="button" class="chip" data-mode="monthly">월간 점검 (전체)</button>
        <button type="button" class="chip" data-mode="weekly">주간 점검 (금융시장 + 심리)</button>
      </div>
      <div class="mk-grid">
        ${field('작성일', inp('date', '', 'date'))}
        ${field('기준월', inp('period', '', 'month'), 'monthly-only')}
        ${field('결론 한 줄', inp('headline', '예: 실물은 버티는데 시장은 공포다'), 'wide', '— 제목 뒤에 붙습니다')}
        ${field('제목', inp('title', '비워 두면 자동으로 만듭니다'), 'wide')}
        ${field('요약', inp('summary', 'Note 목록에 보일 한 줄 요약'), 'wide')}
        ${field('키워드', inp('keywords', '비워 두면 매크로, 투자심리, 월간점검'), 'wide', '쉼표로 구분')}
        ${field('핵심 질문', area('question', '이번 점검에서 답하려는 질문 (줄마다 하나씩)', 3), 'wide')}
      </div>`);

    COUNTRIES.forEach(c => {
      const rows = c.items.map(([id, name, freq, hint, url, src]) => `
        <tr><td class="id">${id}</td>
          <td class="name"><b>${esc(name)}</b><span>${esc(freq)} · ${esc(hint)}</span><a href="${url}" target="_blank" rel="noopener">${esc(src)} ↗</a></td>
          <td class="v">${inp(`ind.${id}.cur`, '최근 값', 'text', `aria-label="${id} 최근 값"`)}</td>
          <td class="v">${inp(`ind.${id}.prev`, '이전 값', 'text', `aria-label="${id} 이전 값"`)}</td>
          <td>${inp(`ind.${id}.memo`, '메모 · 해석', 'text', `aria-label="${id} 메모"`)}</td></tr>`).join('');
      h += `<section class="mk-sec monthly-only" data-country="${c.id}">
        <h2><span class="tag">${c.items[0][0]}–${c.items[7][0]}</span>${c.title}
          <label class="mk-skip"><input type="checkbox" data-k="skip.${c.id}" style="width:auto" /> 이번 달 건너뛰기</label></h2>
        <p class="sub">최근 값과 비교 기준(전월·전분기·전년동기)을 함께 적는다. 단위까지 적으면 글에 그대로 들어간다.</p>
        <div class="mk-body"><div class="mk-scroll"><table class="mk-table"><thead><tr><th></th><th>지표</th><th>최근 값</th><th>이전 값</th><th>메모</th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="mk-note">${esc(c.note)}</p></div></section>`;
    });

    h += sec('<span class="tag">G1–G8</span>글로벌 금융시장', '매주 금요일 기준 값. 금융시장 지표는 경제 상황 그 자체가 아니다.', `
      <div class="mk-scroll"><table class="mk-table"><thead><tr><th></th><th>지표</th><th>이번 주</th><th>전주</th><th>변화</th><th>메모</th></tr></thead><tbody>
      ${MARKETS.map(([id, name, role, url]) => `
        <tr><td class="id">${id}</td>
          <td class="name"><b>${esc(name)}</b><span>${esc(role)}</span><a href="${url}" target="_blank" rel="noopener">확인 ↗</a></td>
          <td class="v">${inp(`mkt.${id}.cur`, '', 'number', `aria-label="${id} 이번 주"`)}</td>
          <td class="v">${inp(`mkt.${id}.prev`, '', 'number', `aria-label="${id} 전주"`)}</td>
          <td class="d" data-diff="mkt.${id}"></td>
          <td>${inp(`mkt.${id}.memo`, '메모', 'text', `aria-label="${id} 메모"`)}</td></tr>`).join('')}
      </tbody></table></div>`);

    h += sec('투자자 심리', '주 1회 지표(AAII·NAAIM)가 모두 나온 금요일(KST)에 기록하면 5개 지표를 같은 시점으로 비교할 수 있다.', `
      <div class="mk-scroll"><table class="mk-table"><thead><tr><th>지표</th><th></th><th>이번 주</th><th>전주</th><th>변화</th></tr></thead><tbody>
      ${SENT.map(s => s.fields.map(([f, label], i) => `
        <tr>${i === 0 ? `<td class="name" rowspan="${s.fields.length}"><b>${esc(s.name)}</b><span>${esc(s.role)}</span><span>${esc(s.hint)}</span><a href="${s.url}" target="_blank" rel="noopener">확인 ↗</a></td>` : ''}
          <td class="d">${esc(label)}</td>
          <td class="v">${inp(`s.${s.id}.${f}.cur`, '', 'number', `aria-label="${esc(s.name)} ${esc(label)} 이번 주"`)}</td>
          <td class="v">${inp(`s.${s.id}.${f}.prev`, '', 'number', `aria-label="${esc(s.name)} ${esc(label)} 전주"`)}</td>
          <td class="d" data-diff="s.${s.id}.${f}"></td></tr>`).join('')).join('')}
      </tbody></table></div>
      <h3>보조 지표 (필요할 때)</h3>
      <div class="mk-scroll"><table class="mk-table"><tbody>
      ${SUB.map(([id, name, role]) => `
        <tr><td class="name"><b>${esc(name)}</b><span>${esc(role)}</span></td>
          <td class="v">${inp(`sub.${id}.cur`, '이번 주', 'text', `aria-label="${esc(name)} 이번 주"`)}</td>
          <td class="v">${inp(`sub.${id}.prev`, '전주', 'text', `aria-label="${esc(name)} 전주"`)}</td>
          <td>${inp(`sub.${id}.memo`, '메모', 'text', `aria-label="${esc(name)} 메모"`)}</td></tr>`).join('')}
      </tbody></table></div>
      <h3>자동 판정 신호 <small style="color:var(--muted);font-weight:400">— 같은 방향인지가 핵심. 극단적 공포가 곧바로 매수 신호는 아니다.</small></h3>
      <div class="mk-signals" id="signals"></div>`);

    h += sec('점수화: 국가별 경기 판단', '세 나라를 같은 다섯 영역으로 평가한다. +2 뚜렷한 개선 · +1 완만한 개선 · 0 중립/혼조 · −1 완만한 악화 · −2 뚜렷한 악화', `
      <div class="mk-scroll"><table class="mk-table mk-score"><thead><tr><th>영역</th>${COUNTRIES.map(c => `<th data-col="${c.id}">${c.name}</th>`).join('')}</tr></thead><tbody>
      ${AREAS.map(([a, en, ko]) => `<tr><td class="name"><b>${en}</b><span>${ko}</span></td>${COUNTRIES.map(c => `<td data-col="${c.id}">${sel(`sc.${c.id}.${a}`, SCORE_OPTS, `${c.name} ${ko} 점수`)}</td>`).join('')}</tr>`).join('')}
      <tr><td class="name"><b>합계</b><span>단순 합산, −10 ~ +10</span></td>${COUNTRIES.map(c => `<td class="total" data-col="${c.id}" id="total-${c.id}">—</td>`).join('')}</tr>
      <tr><td class="name"><b>신뢰도</b><span>지표끼리 엇갈리면 낮게</span></td>${COUNTRIES.map(c => `<td data-col="${c.id}">${sel(`sc.${c.id}.conf`, CONF_OPTS, `${c.name} 신뢰도`)}</td>`).join('')}</tr>
      </tbody></table></div>
      <div class="mk-grid" style="margin-top:12px">${COUNTRIES.map(c => field(`${c.name} 판단 근거`, inp(`sc.${c.id}.why`, '예: GDP·고용 개선, PMI 하락 → 개선이지만 신뢰도 낮음'), 'wide')).join('')}</div>
      <p class="mk-scale">단순 합산 점수다. 실제 경기 국면이나 경제성장률을 뜻하지 않는다.</p>`, 'monthly-only');

    h += sec('해석', '여기서부터는 사실이 아니라 내 해석이다.', `<div class="mk-grid">
      ${ANALYSIS.map(([k, t, ph, m]) => field(t, area(`a.${k}`, ph, 4), 'wide' + (m ? ' monthly-only' : ''))).join('')}
      ${field('가장 큰 변화 3가지', area('a.changes', '지난 기간 대비 가장 큰 변화 (줄마다 하나씩)', 3), 'wide')}
    </div>`);

    h += sec('시나리오 (주관적 추정)', '확률은 근거와 함께, 내 주관적 추정임을 밝힌다.', `
      <div class="mk-scroll"><table class="mk-table"><thead><tr><th>시나리오</th><th>전개 조건</th><th>시장 영향</th><th>확률</th></tr></thead><tbody>
      ${['기본', '낙관', '비관'].map((n, i) => `<tr><td class="name"><b>${n}</b></td>
        <td>${inp(`sn.${i}.cond`, '전개 조건', 'text', `aria-label="${n} 전개 조건"`)}</td>
        <td>${inp(`sn.${i}.eff`, '시장 영향', 'text', `aria-label="${n} 시장 영향"`)}</td>
        <td style="width:80px">${inp(`sn.${i}.p`, '%', 'text', `aria-label="${n} 확률"`)}</td></tr>`).join('')}
      </tbody></table></div>`);

    h += sec('마무리', '', `<div class="mk-grid">
      ${field('앞으로 볼 지표와 일정', area('watch', '지표 이름: 어떤 값이면 어느 시나리오인가 / 다음 FOMC·CPI 발표일 (줄마다 하나씩)', 4), 'wide')}
      ${field('Risks: 내 분석이 틀릴 수 있는 이유', area('risks', '데이터 시점, 이미 반영됐을 가능성, 놓친 변수 (줄마다 하나씩)', 3), 'wide')}
      ${field('Conclusion: 투자 관점에서 무엇을 하는가', area('conclusion', '포지션 시사점과 다음 점검 시점. 확신이 없으면 관망과 그 이유', 4), 'wide')}
      ${field('추가 출처', area('sources', '기사·자료 링크 (줄마다 하나씩). 입력한 지표의 공식 출처는 자동으로 붙는다', 3), 'wide')}
    </div>
    <div class="mk-actions" style="margin-top:14px">
      <button class="button secondary" id="rollover" type="button">다음 기간 시작 (이번 값 → 이전 값)</button>
      <button class="button secondary" id="clear" type="button">전체 초기화</button>
    </div>`);

    $('form').innerHTML = h;
  }

  // ---------- 계산 ----------
  const num = v => { const n = parseFloat(String(v).replace(/,/g, '')); return Number.isFinite(n) ? n : null; };
  const fmt = n => { const r = Math.round(n * 100) / 100; return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r).toLocaleString('en-US', { maximumFractionDigits: 2 }); };
  function diff(base) {
    const c = num(g(base + '.cur')), p = num(g(base + '.prev'));
    if (c === null || p === null) return null;
    const d = c - p;
    let txt = fmt(d);
    if (base === 's.hy.v') txt = fmt(d * 100) + 'bp';
    else if (base.startsWith('mkt.') && !['mkt.G6', 'mkt.G7'].includes(base) && p !== 0) txt = fmt(d / Math.abs(p) * 100) + '%';
    return { d, txt };
  }
  const cnnLabel = v => v === null ? '' : v < 25 ? '극단적 공포' : v < 45 ? '공포' : v <= 55 ? '중립' : v <= 75 ? '탐욕' : '극단적 탐욕';
  const sv = (id, f = 'v') => num(g(`s.${id}.${f}.cur`));
  const sp = (id, f = 'v') => num(g(`s.${id}.${f}.prev`));

  function signals() {
    const cnn = sv('cnn'), bull = sv('aaii', 'bull'), bear = sv('aaii', 'bear');
    const vix = sv('vol', 'vix'), vixP = sp('vol', 'vix'), naaim = sv('naaim'), naaimP = sp('naaim');
    const hy = sv('hy'), hyP = sp('hy'), pc = num(g('sub.pc.cur')), pcP = num(g('sub.pc.prev'));
    const fear = cnn !== null && cnn < 45, greed = cnn !== null && cnn > 55;
    const vixJump = vix !== null && (vix >= 30 || (vixP !== null && vixP > 0 && vix / vixP >= 1.2));
    const out = [];
    if (greed && bull !== null && bear !== null && bull > bear && naaim !== null && naaimP !== null && naaim > naaimP)
      out.push(['CNN 탐욕 + AAII 낙관 + NAAIM 상승', '투자심리·위험 선호 확대']);
    if (fear && vixJump && (pc === null || pcP === null || pc > pcP))
      out.push(['CNN 공포 + VIX 급등' + (pc !== null && pcP !== null ? ' + Put/Call 상승' : ''), '시장 불안, 하락 방어 수요 확대']);
    if (fear && hy !== null && hyP !== null && hy - hyP >= 0.3)
      out.push(['CNN 공포 + HY Spread 급등', '신용시장까지 위험 회피 확산']);
    if (greed && naaim !== null && naaimP !== null && naaim < naaimP)
      out.push(['CNN 탐욕 + NAAIM 감소', '낙관론과 실제 투자 행동의 괴리']);
    if (fear && bear !== null && bear >= 40)
      out.push(['CNN 공포 + AAII 비관 극대화', '비관 과열 가능성, 역발상 관점에서 관찰']);
    return out;
  }

  const total = c => {
    const vs = AREAS.map(([a]) => g(`sc.${c}.${a}`)).filter(v => v !== '');
    return vs.length ? vs.reduce((s, v) => s + Number(v), 0) : null;
  };
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);

  // ---------- Markdown ----------
  const cell = v => String(v ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim();
  const row = a => '| ' + a.map(cell).join(' | ') + ' |';
  const table = (head, rows) => [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');
  const lines = k => g(k).split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const bullets = k => lines(k).map(s => /^[-*]\s|^\d+\.\s/.test(s) ? s : '- ' + s).join('\n');
  const para = k => g(k).trim();
  const monthly = () => g('mode') !== 'weekly';
  const activeCountries = () => monthly() ? COUNTRIES.filter(c => !g('skip.' + c.id)) : [];

  function meta() {
    const m = monthly();
    const [y, mo] = (g('period') || lastMonth()).split('-');
    const head = g('headline').trim();
    const base = m ? `${Number(mo)}월 거시경제·투자심리 진단` : `${g('date').replace(/-/g, '.')} 주간 투자심리 점검`;
    return {
      title: g('title').trim() || (head ? `${base}: ${head}` : base),
      keywords: g('keywords').trim() || (m ? '매크로, 투자심리, 월간점검' : '투자심리, 금융시장, 주간점검'),
      period: `${y}-${mo}`,
    };
  }
  function defaultSlug() {
    return monthly() ? `${g('date')}-macro-${meta().period}` : `${g('date')}-weekly-sentiment`;
  }
  const slug = () => (g('slug') || defaultSlug()).trim();

  function buildMd() {
    const m = monthly(), mt = meta(), out = [];
    let n = 0;
    const H = t => { n++; out.push(`## ${n}. ${t}`, ''); };
    const srcs = new Set();

    out.push('---', `title: ${mt.title.replace(/\n/g, ' ')}`, `date: ${g('date')}`, 'category: 시장분석',
      `keywords: ${mt.keywords}`, `summary: ${g('summary').trim().replace(/\n/g, ' ')}`, '---', '');
    out.push(`<!-- Market 탭에서 만든 ${m ? '월간' : '주간'} 점검 글입니다. 앞부분은 사실(지표), 해석 장부터는 내 판단입니다. -->`, '');

    const q = lines('question');
    if (q.length) {
      out.push(`## Question: ${q.length === 1 ? q[0] : '이번 점검에서 답할 질문'}`, '');
      if (q.length > 1) out.push(q.map((s, i) => `${i + 1}. ${s.replace(/^\d+\.\s*/, '')}`).join('\n'), '');
    }

    if (m) {
      COUNTRIES.forEach(c => {
        if (g('skip.' + c.id)) return;
        const rows = c.items.filter(([id]) => ['cur', 'prev', 'memo'].some(f => g(`ind.${id}.${f}`).trim()))
          .map(([id, name, , , url, src]) => { srcs.add(`[${src}](${url})`); return [id, name, g(`ind.${id}.cur`) ? `**${g(`ind.${id}.cur`)}**` : '', g(`ind.${id}.prev`), g(`ind.${id}.memo`)]; });
        if (!rows.length) return;
        H(`${c.title} (사실)`);
        out.push(table(['No.', '지표', '최근 값', '이전 값', '메모'], rows), '');
      });
      const skipped = COUNTRIES.filter(c => g('skip.' + c.id)).map(c => c.name);
      if (skipped.length) out.push(`> ${skipped.join('·')} 지표는 이번 달 점검에서 건너뛴다.`, '');
    }

    const mrows = MARKETS.filter(([id]) => ['cur', 'prev', 'memo'].some(f => g(`mkt.${id}.${f}`).trim()))
      .map(([id, name]) => { const d = diff('mkt.' + id); return [id, name, g(`mkt.${id}.cur`) ? `**${Number(num(g(`mkt.${id}.cur`))).toLocaleString('en-US')}**` : '', g(`mkt.${id}.prev`) ? Number(num(g(`mkt.${id}.prev`))).toLocaleString('en-US') : '', d ? d.txt : '', g(`mkt.${id}.memo`)]; });
    if (mrows.length) {
      H('글로벌 금융시장 (사실)');
      out.push(table(['No.', '지표', '이번 주', '전주', '변화', '메모'], mrows), '');
      srcs.add('[Investing.com](https://www.investing.com/)');
    }

    const srows = [];
    SENT.forEach(s => {
      const has = s.fields.some(([f]) => g(`s.${s.id}.${f}.cur`) !== '' || g(`s.${s.id}.${f}.prev`) !== '');
      if (!has) return;
      srcs.add(`[${s.src}](${s.url})`);
      if (s.id === 'aaii') {
        const v = k => g(`s.aaii.${k}`) === '' ? '–' : g(`s.aaii.${k}`);
        const b = sv('aaii', 'bull'), br = sv('aaii', 'bear');
        srows.push(['AAII 강세 / 중립 / 약세 (%)', `**${v('bull.cur')} / ${v('neu.cur')} / ${v('bear.cur')}**`, `${v('bull.prev')} / ${v('neu.prev')} / ${v('bear.prev')}`,
          b !== null && br !== null ? `약세−강세 ${fmt(br - b)}%p` : '', s.hint]);
        return;
      }
      s.fields.forEach(([f, label]) => {
        if (g(`s.${s.id}.${f}.cur`) === '' && g(`s.${s.id}.${f}.prev`) === '') return;
        const cur = g(`s.${s.id}.${f}.cur`), d = diff(`s.${s.id}.${f}`);
        const name = s.id === 'vol' ? label : s.name;
        const shown = s.id === 'cnn' && cur !== '' ? `**${cur}** (${cnnLabel(num(cur))})` : cur !== '' ? `**${cur}**` : '';
        srows.push([name, shown, g(`s.${s.id}.${f}.prev`), d ? d.txt : '', s.hint]);
      });
    });
    SUB.forEach(([id, name, role]) => {
      if (!['cur', 'prev', 'memo'].some(f => g(`sub.${id}.${f}`).trim())) return;
      srows.push([name, g(`sub.${id}.cur`) ? `**${g(`sub.${id}.cur`)}**` : '', g(`sub.${id}.prev`), '', g(`sub.${id}.memo`) || role]);
    });
    if (srows.length) {
      H('투자자 심리 (사실)');
      out.push(table(['지표', '이번 주', '전주', '변화', '읽는 법 · 메모'], srows), '');
      const sig = signals();
      if (sig.length) out.push('**자동 판정 신호** (같은 방향인지가 핵심)', '', sig.map(([c, r]) => `- ${c} → ${r}`).join('\n'), '');
    }

    if (m) {
      const cs = activeCountries().filter(c => AREAS.some(([a]) => g(`sc.${c.id}.${a}`) !== '') || g(`sc.${c.id}.why`).trim());
      if (cs.length) {
        H('점수화: 국가별 경기 판단');
        const rows = AREAS.map(([a, en, ko]) => [`${en} (${ko})`, ...cs.map(c => { const v = g(`sc.${c.id}.${a}`); return v === '' ? '' : v.replace('-', '−'); })]);
        rows.push(['**합계**', ...cs.map(c => { const t = total(c.id); return t === null ? '' : `**${signed(t)} / 10**`; })]);
        rows.push(['신뢰도', ...cs.map(c => g(`sc.${c.id}.conf`))]);
        out.push(table(['영역', ...cs.map(c => c.name)], rows), '');
        const why = cs.filter(c => g(`sc.${c.id}.why`).trim()).map(c => `- **${c.name}**: ${g(`sc.${c.id}.why`).trim()}`);
        if (why.length) out.push(why.join('\n'), '');
        out.push('점수는 단순 합산이며 실제 경기 국면이나 경제성장률을 뜻하지 않는다.', '');
      }
    }

    const parts = ANALYSIS.filter(([k, , , mo]) => (m || !mo) && para('a.' + k));
    const changes = lines('a.changes');
    if (parts.length || changes.length) {
      H('해석');
      parts.forEach(([k, t]) => out.push(`### ${t}`, '', para('a.' + k), ''));
      if (changes.length) out.push(`### ${m ? '지난달' : '지난주'} 대비 가장 큰 변화`, '', changes.map((s, i) => `${i + 1}. ${s.replace(/^(\d+\.|[-*])\s*/, '')}`).join('\n'), '');
    }

    const sn = ['기본', '낙관', '비관'].map((name, i) => [name, g(`sn.${i}.cond`), g(`sn.${i}.eff`), g(`sn.${i}.p`) && !/%$/.test(g(`sn.${i}.p`).trim()) ? g(`sn.${i}.p`).trim() + '%' : g(`sn.${i}.p`)])
      .filter(r => r.slice(1).some(v => String(v).trim()));
    if (sn.length) {
      H('시나리오 (주관적 추정)');
      out.push(table(['시나리오', '전개 조건', '시장 영향', '확률(주관)'], sn), '', '확률은 내 개인적 추정이며, 지표가 바뀌면 바로 고친다.', '');
    }

    if (lines('watch').length) { H('앞으로 볼 지표와 일정'); out.push(bullets('watch'), ''); }
    if (lines('risks').length) out.push('## Risks: 내 분석이 틀릴 수 있는 이유는?', '', bullets('risks'), '');
    out.push('## Conclusion: 그래서 투자 관점에서 무엇을 하는가?', '', para('conclusion') || '(작성 중)', '', '이 글은 개인 기록이며 투자 권유가 아니다.', '');
    const extra = lines('sources').map(s => /^[-*]\s/.test(s) ? s.slice(2) : s);
    if (srcs.size || extra.length) out.push('## Sources', '', [...srcs, ...extra].map(s => '- ' + s).join('\n'), '');
    return out.join('\n');
  }

  // ---------- 화면 갱신 ----------
  function progress() {
    const keys = [];
    activeCountries().forEach(c => c.items.forEach(([id]) => keys.push(`ind.${id}.cur`)));
    MARKETS.forEach(([id]) => keys.push(`mkt.${id}.cur`));
    SENT.forEach(s => s.fields.forEach(([f]) => keys.push(`s.${s.id}.${f}.cur`)));
    const done = keys.filter(k => String(g(k)).trim() !== '').length;
    $('count').textContent = `${done}/${keys.length} 입력`;
    $('bar').style.width = (keys.length ? done / keys.length * 100 : 0) + '%';
  }

  let existing = new Set();
  function render() {
    document.body.className = monthly() ? 'mode-monthly' : 'mode-weekly';
    document.querySelectorAll('#mode .chip').forEach(b => b.classList.toggle('active', b.dataset.mode === g('mode')));
    COUNTRIES.forEach(c => {
      const sk = !!g('skip.' + c.id);
      document.querySelector(`[data-country="${c.id}"]`).classList.toggle('skipped', sk);
      document.querySelectorAll(`[data-col="${c.id}"]`).forEach(el => el.style.opacity = sk ? .3 : '');
      const t = total(c.id);
      $('total-' + c.id).textContent = t === null ? '—' : signed(t) + ' / 10';
    });
    document.querySelectorAll('[data-diff]').forEach(el => {
      const d = diff(el.dataset.diff);
      el.textContent = d ? d.txt : '';
      el.className = 'd' + (d && d.d > 0 ? ' up' : d && d.d < 0 ? ' dn' : '');
    });
    const sig = signals();
    $('signals').innerHTML = sig.length
      ? sig.map(([c, r]) => `<div><b>${esc(c)}</b> → ${esc(r)}</div>`).join('')
      : '<div class="none">아직 해당하는 조합이 없습니다. CNN·AAII·VIX·NAAIM·HY 값과 전주 값을 넣으면 판정합니다.</div>';
    $('title-auto') && ($('title-auto').textContent = meta().title);
    document.querySelector('[data-k="title"]').placeholder = meta().title;
    document.querySelector('[data-k="keywords"]').placeholder = meta().keywords;
    $('slug').placeholder = defaultSlug();
    const s = slug(), bad = !/^[\w-]+$/.test(s);
    $('warn').hidden = !(bad || existing.has('note/' + s));
    $('warn').textContent = bad ? '파일 이름은 영문·숫자·-·_ 만 쓸 수 있습니다.' : '같은 이름의 글이 이미 있습니다. 올리면 GitHub에서 덮어쓰기를 막으니 이름을 바꾸세요.';
    progress();
    const md = buildMd();
    $('md').textContent = md;
    if (window.marked && window.DOMPurify) {
      const body = md.replace(/^---[\s\S]*?\n---\n/, '');
      $('preview').innerHTML = '<h1>' + esc(meta().title) + '</h1>' + DOMPurify.sanitize(marked.parse(body));
    } else {
      $('preview').textContent = md;
    }
  }

  let timer;
  const schedule = () => { clearTimeout(timer); timer = setTimeout(render, 120); };

  function bind() {
    document.querySelectorAll('[data-k]').forEach(el => {
      const k = el.dataset.k;
      if (el.type === 'checkbox') el.checked = !!g(k); else el.value = g(k);
      el.addEventListener(el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input', () => {
        S[k] = el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value;
        save(); schedule();
      });
    });
    $('slug').value = g('slug');
    $('slug').addEventListener('input', () => { S.slug = $('slug').value.trim(); save(); schedule(); });
    document.querySelectorAll('#mode .chip').forEach(b => b.onclick = () => { S.mode = b.dataset.mode; save(); render(); });
    document.querySelectorAll('.mk-tabs .chip').forEach(b => b.onclick = () => {
      document.querySelectorAll('.mk-tabs .chip').forEach(x => x.classList.toggle('active', x === b));
      $('preview').hidden = b.dataset.view !== 'preview';
      $('md').hidden = b.dataset.view !== 'md';
    });

    $('copy').onclick = () => copy(buildMd()).then(ok => status(ok ? '클립보드에 복사했습니다.' : '복사하지 못했습니다. Markdown 탭에서 직접 복사하세요.'));
    $('download').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([buildMd()], { type: 'text/markdown;charset=utf-8' }));
      a.download = slug() + '.md';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      status(`${slug()}.md 를 저장했습니다. posts/note/ 에 넣고 커밋·푸시하면 올라갑니다.`);
    };
    $('publish').onclick = () => {
      if (!/^[\w-]+$/.test(slug())) { status('파일 이름을 먼저 고쳐 주세요.'); return; }
      const md = buildMd();
      // 새 탭으로 포커스가 넘어가기 전에, 클릭 직후 동기적으로 복사한다.
      const ok = fallback(md);
      const base = `https://github.com/${REPO.owner}/${REPO.repo}/new/${REPO.branch}/posts/note?filename=${encodeURIComponent(slug() + '.md')}`;
      const full = base + '&value=' + encodeURIComponent(md);
      // 주소가 너무 길면 GitHub가 거절하므로, 그때는 빈 편집기를 열고 붙여넣게 한다.
      const prefilled = full.length < 8000;
      window.open(prefilled ? full : base, '_blank', 'noopener');
      status(prefilled
        ? 'GitHub 편집기에 글을 채워 열었습니다. 아래 Commit changes 를 누르면 1~2분 뒤 Note > 시장분석에 나타납니다.'
        : (ok ? '글이 길어 클립보드에 복사했습니다. 열린 GitHub 편집기에 붙여넣고(Ctrl+V) Commit changes 를 누르세요.'
              : '글이 길어 자동으로 채우지 못했습니다. Markdown 탭에서 복사해 열린 편집기에 붙여넣으세요.'));
    };
    $('rollover').onclick = () => {
      if (!confirm('이번 값을 모두 "이전 값"으로 옮기고 새로 입력할 준비를 할까요?\n(메모·해석·점수·시나리오는 비워집니다)')) return;
      Object.keys(S).forEach(k => {
        if (k.endsWith('.cur')) { const b = k.slice(0, -4); S[b + '.prev'] = S[k]; S[k] = ''; }
        else if (/^(a\.|sn\.|sc\.)|\.memo$/.test(k) || ['headline', 'title', 'summary', 'question', 'watch', 'risks', 'conclusion', 'sources', 'slug'].includes(k)) S[k] = '';
      });
      S.date = today();
      if (monthly()) S.period = lastMonth();
      save(); location.reload();
    };
    $('clear').onclick = () => {
      if (!confirm('입력한 내용을 모두 지울까요? 되돌릴 수 없습니다.')) return;
      localStorage.removeItem(KEY); location.reload();
    };
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(() => true, () => fallback(text));
    return Promise.resolve(fallback(text));
  }
  function fallback(text) {
    const t = document.createElement('textarea');
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    t.remove(); return ok;
  }
  let st;
  function status(msg) { $('status').textContent = msg; clearTimeout(st); st = setTimeout(() => $('status').textContent = '', 9000); }

  buildForm();
  bind();
  render();
  fetch('posts/index.json').then(r => r.json()).then(list => { existing = new Set(list.map(p => p.slug)); render(); }).catch(() => {});
})();
