/**
 * MCP Tools - 주문 실행
 */

import { KISClient } from '../utils/kisClient.js';
import { validateSymbol } from '../utils/validator.js';
import { formatSuccess, formatError } from '../utils/formatter.js';
import { PlaceOrderParams } from '../types.js';

/**
 * 주문 실행 도구
 */
export async function placeOrder(
  client: KISClient,
  params: PlaceOrderParams
): Promise<string> {
  try {
    // 1. 종목 코드 검증
    const validation = validateSymbol(params.symbol);
    if (!validation.isValid) {
      return formatError(validation.reason || '잘못된 종목 코드');
    }
    
    const symbol = validation.formattedSymbol!;
    
    // 2. 수량 검증
    if (params.quantity <= 0) {
      return formatError('수량은 0보다 커야 합니다.');
    }
    
    // 3. 가격 검증 (지정가인 경우)
    if (params.price && params.price <= 0) {
      return formatError('가격은 0보다 커야 합니다.');
    }
    
    // 4. 인증 확인
    if (!client.isAuthenticated()) {
      await client.authenticate();
    }
    
    // 5. 주문 실행
    const orderRequest = {
      symbol,
      quantity: params.quantity,
      price: params.price,
      orderType: params.orderType,
      priceType: params.priceType || 'market',
    };
    
    const response = await client.placeOrder(orderRequest);
    
    // 6. 결과 포맷팅
    if (response.status === 'success') {
      return formatSuccess(
        `${response.message}\n주문번호: ${response.orderId}\n주문시각: ${response.orderTime}`
      );
    } else {
      return formatError(response.message);
    }
    
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return formatError(`주문 실패: ${message}`);
  }
}
