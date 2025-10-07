/**
 * MCP Tools - 주식 현재가 조회
 */

import { KISClient } from '../utils/kisClient.js';
import { validateSymbol } from '../utils/validator.js';
import { formatStockPrice, formatError } from '../utils/formatter.js';
import { GetStockPriceParams } from '../types.js';

/**
 * 주식 현재가 조회 도구
 */
export async function getStockPrice(
  client: KISClient,
  params: GetStockPriceParams
): Promise<string> {
  try {
    // 1. 종목 코드 검증
    const validation = validateSymbol(params.symbol);
    if (!validation.isValid) {
      return formatError(validation.reason || '잘못된 종목 코드');
    }
    
    const symbol = validation.formattedSymbol!;
    
    // 2. 인증 확인
    if (!client.isAuthenticated()) {
      await client.authenticate();
    }
    
    // 3. 주식 정보 조회
    const stockPrice = await client.getStockPrice(symbol);
    
    // 4. 결과 포맷팅
    return formatStockPrice(stockPrice);
    
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return formatError(`주식 조회 실패: ${message}`);
  }
}
