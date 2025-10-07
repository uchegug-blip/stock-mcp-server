/**
 * MCP Tools - 계좌 잔고 조회
 */

import { KISClient } from '../utils/kisClient.js';
import { formatAccountBalance, formatError } from '../utils/formatter.js';

/**
 * 계좌 잔고 조회 도구
 */
export async function getAccountBalance(
  client: KISClient
): Promise<string> {
  try {
    // 1. 인증 확인
    if (!client.isAuthenticated()) {
      await client.authenticate();
    }
    
    // 2. 잔고 조회
    const balance = await client.getAccountBalance();
    
    // 3. 결과 포맷팅
    return formatAccountBalance(balance);
    
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return formatError(`잔고 조회 실패: ${message}`);
  }
}
