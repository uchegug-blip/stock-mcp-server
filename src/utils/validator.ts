/**
 * 종목 코드 유틸리티
 */

import { SymbolValidation } from '../types.js';

/**
 * 종목 코드 검증 및 포맷팅
 * @param symbol 종목 코드 (숫자 또는 문자열)
 * @returns 6자리 종목 코드 또는 에러
 */
export function validateSymbol(symbol: string): SymbolValidation {
  // 공백 제거
  const cleaned = symbol.trim();
  
  // 빈 문자열 체크
  if (!cleaned) {
    return {
      isValid: false,
      reason: '종목 코드가 비어있습니다.',
    };
  }
  
  // 숫자만 추출
  const numbers = cleaned.replace(/[^0-9]/g, '');
  
  // 숫자가 없는 경우
  if (!numbers) {
    return {
      isValid: false,
      reason: '종목 코드는 숫자여야 합니다.',
    };
  }
  
  // 6자리 초과
  if (numbers.length > 6) {
    return {
      isValid: false,
      reason: '종목 코드는 6자리를 초과할 수 없습니다.',
    };
  }
  
  // 6자리로 패딩
  const formatted = numbers.padStart(6, '0');
  
  return {
    isValid: true,
    formattedSymbol: formatted,
  };
}

/**
 * 여러 종목 코드 검증
 */
export function validateSymbols(symbols: string[]): {
  valid: string[];
  invalid: { symbol: string; reason: string }[];
} {
  const valid: string[] = [];
  const invalid: { symbol: string; reason: string }[] = [];
  
  for (const symbol of symbols) {
    const result = validateSymbol(symbol);
    if (result.isValid && result.formattedSymbol) {
      valid.push(result.formattedSymbol);
    } else {
      invalid.push({ symbol, reason: result.reason || '알 수 없는 오류' });
    }
  }
  
  return { valid, invalid };
}

/**
 * 주요 종목 코드 목록 (참고용)
 */
export const POPULAR_STOCKS = {
  '005930': '삼성전자',
  '000660': 'SK하이닉스',
  '035420': 'NAVER',
  '005380': '현대차',
  '051910': 'LG화학',
  '006400': '삼성SDI',
  '035720': '카카오',
  '028260': '삼성물산',
  '012330': '현대모비스',
  '068270': '셀트리온',
} as const;

/**
 * 종목명으로 코드 찾기 (간단한 매칭)
 */
export function findSymbolByName(name: string): string | null {
  const lowerName = name.toLowerCase();
  
  for (const [code, stockName] of Object.entries(POPULAR_STOCKS)) {
    if (stockName.toLowerCase().includes(lowerName) || 
        lowerName.includes(stockName.toLowerCase())) {
      return code;
    }
  }
  
  return null;
}
