/**
 * 환경 변수 및 설정 관리
 */

import { KISConfig, ConfigValidation } from '../types.js';

/**
 * 환경 변수에서 KIS 설정 로드
 */
export function loadConfig(): KISConfig {
  return {
    appKey: process.env.KIS_APP_KEY || '',
    appSecret: process.env.KIS_APP_SECRET || '',
    accountNo: process.env.KIS_ACCOUNT_NO || '',
    productCode: process.env.KIS_PRODUCT_CODE || '01',
    env: (process.env.KIS_ENV as 'real' | 'virtual') || 'virtual',
  };
}

/**
 * 설정 유효성 검증
 */
export function validateConfig(config: KISConfig): ConfigValidation {
  const missingKeys: string[] = [];
  
  if (!config.appKey) missingKeys.push('KIS_APP_KEY');
  if (!config.appSecret) missingKeys.push('KIS_APP_SECRET');
  if (!config.accountNo) missingKeys.push('KIS_ACCOUNT_NO');
  
  const isValid = missingKeys.length === 0;
  
  return {
    isValid,
    missingKeys,
    message: isValid 
      ? '설정이 유효합니다.' 
      : `필수 환경 변수가 누락되었습니다: ${missingKeys.join(', ')}`,
  };
}

/**
 * 현재 설정 정보 출력 (민감 정보 마스킹)
 */
export function getConfigInfo(config: KISConfig): string {
  return `
=== KIS API 설정 정보 ===
환경: ${config.env === 'real' ? '실전투자' : '모의투자'}
App Key: ${maskString(config.appKey)}
계좌번호: ${maskString(config.accountNo)}
상품코드: ${config.productCode}
=======================
  `.trim();
}

/**
 * 문자열 마스킹 (앞 4자리, 뒤 4자리만 표시)
 */
function maskString(str: string): string {
  if (!str || str.length <= 8) return '****';
  return `${str.substring(0, 4)}****${str.substring(str.length - 4)}`;
}
