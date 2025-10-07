/**
 * 데이터 포맷팅 유틸리티
 */

import { 
  StockPrice, 
  AccountBalance, 
  HoldingStock,
  KISStockPriceOutput,
  KISBalanceOutput1,
  KISBalanceOutput2
} from '../types.js';

/**
 * 숫자 포맷팅 (천 단위 콤마)
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('ko-KR');
}

/**
 * 금액 포맷팅
 */
export function formatCurrency(amount: number): string {
  return `${formatNumber(amount)}원`;
}

/**
 * 퍼센트 포맷팅
 */
export function formatPercent(rate: number): string {
  const sign = rate > 0 ? '+' : '';
  return `${sign}${rate.toFixed(2)}%`;
}

/**
 * 등락 부호를 한글로 변환
 */
export function getChangeSignText(sign: string): string {
  switch (sign) {
    case '1': return '상한가';
    case '2': return '상승';
    case '3': return '보합';
    case '4': return '하한가';
    case '5': return '하락';
    default: return '알 수 없음';
  }
}

/**
 * KIS API 응답을 StockPrice로 변환
 */
export function parseStockPrice(
  symbol: string,
  output: KISStockPriceOutput
): StockPrice {
  return {
    symbol,
    name: output.hts_kor_isnm,
    currentPrice: parseFloat(output.stck_prpr),
    changeRate: parseFloat(output.prdy_ctrt),
    changeAmount: parseFloat(output.prdy_vrss),
    changeSign: output.prdy_vrss_sign,
    volume: parseFloat(output.acml_vol),
    tradingValue: parseFloat(output.acml_tr_pbmn),
    openPrice: parseFloat(output.stck_oprc),
    highPrice: parseFloat(output.stck_hgpr),
    lowPrice: parseFloat(output.stck_lwpr),
    per: output.per ? parseFloat(output.per) : undefined,
    pbr: output.pbr ? parseFloat(output.pbr) : undefined,
  };
}

/**
 * 주식 현재가 정보를 텍스트로 포맷팅
 */
export function formatStockPrice(stock: StockPrice): string {
  const changeSign = getChangeSignText(stock.changeSign);
  const changeColor = stock.changeAmount > 0 ? '🔴' : 
                     stock.changeAmount < 0 ? '🔵' : '⚪';
  
  return `
📊 ${stock.name} (${stock.symbol})

${changeColor} 현재가: ${formatCurrency(stock.currentPrice)}
${changeColor} 등락: ${formatCurrency(stock.changeAmount)} (${formatPercent(stock.changeRate)}) ${changeSign}

📈 시가: ${formatCurrency(stock.openPrice)}
📈 고가: ${formatCurrency(stock.highPrice)}
📉 저가: ${formatCurrency(stock.lowPrice)}

💹 거래량: ${formatNumber(stock.volume)}주
💰 거래대금: ${formatCurrency(stock.tradingValue)}
${stock.per ? `\n📊 PER: ${stock.per}` : ''}
${stock.pbr ? `📊 PBR: ${stock.pbr}` : ''}
  `.trim();
}

/**
 * KIS API 응답을 HoldingStock으로 변환
 */
export function parseHoldingStock(output: KISBalanceOutput1): HoldingStock {
  return {
    symbol: output.pdno,
    name: output.prdt_name,
    quantity: parseFloat(output.hldg_qty),
    availableQty: parseFloat(output.ord_psbl_qty),
    avgPrice: parseFloat(output.pchs_avg_pric),
    currentPrice: parseFloat(output.prpr),
    purchaseAmount: parseFloat(output.pchs_amt),
    evaluationAmount: parseFloat(output.evlu_amt),
    profitLoss: parseFloat(output.evlu_pfls_amt),
    profitRate: parseFloat(output.evlu_pfls_rt),
  };
}

/**
 * 계좌 잔고 정보를 텍스트로 포맷팅
 */
export function formatAccountBalance(balance: AccountBalance): string {
  const profitSign = balance.profitLoss >= 0 ? '🔴' : '🔵';
  
  let result = `
💼 계좌 잔고 현황

💰 총 자산: ${formatCurrency(balance.totalAsset)}
💵 예수금: ${formatCurrency(balance.cash)}
📈 주식 평가액: ${formatCurrency(balance.stockValue)}
💸 매입금액: ${formatCurrency(balance.purchaseAmount)}

${profitSign} 평가 손익: ${formatCurrency(balance.profitLoss)}
${profitSign} 수익률: ${formatPercent(balance.profitRate)}

📊 보유 종목 (${balance.holdings.length}개)
${'='.repeat(50)}
  `.trim();
  
  if (balance.holdings.length > 0) {
    result += '\n\n';
    balance.holdings.forEach((stock, index) => {
      const stockProfitSign = stock.profitLoss >= 0 ? '🔴' : '🔵';
      result += `
${index + 1}. ${stock.name} (${stock.symbol})
   보유: ${formatNumber(stock.quantity)}주 (평균 ${formatCurrency(stock.avgPrice)})
   현재가: ${formatCurrency(stock.currentPrice)}
   ${stockProfitSign} 손익: ${formatCurrency(stock.profitLoss)} (${formatPercent(stock.profitRate)})
      `.trim() + '\n\n';
    });
  } else {
    result += '\n\n보유 중인 종목이 없습니다.';
  }
  
  return result;
}

/**
 * 에러 메시지 포맷팅
 */
export function formatError(error: Error | string): string {
  const message = typeof error === 'string' ? error : error.message;
  return `❌ 오류: ${message}`;
}

/**
 * 성공 메시지 포맷팅
 */
export function formatSuccess(message: string): string {
  return `✅ ${message}`;
}
