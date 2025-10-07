/**
 * Stock MCP Server - Type Definitions
 * 한국투자증권 API를 위한 타입 정의
 */

// ============================================
// 1. 환경 변수 및 설정
// ============================================

/**
 * KIS API 설정
 */
export interface KISConfig {
  appKey: string;        // 앱 키
  appSecret: string;     // 앱 시크릿
  accountNo: string;     // 계좌번호 (예: "12345678-01")
  productCode: string;   // 상품코드 (예: "01")
  env: 'real' | 'virtual'; // 실전/모의투자
  baseUrl?: string;      // API 베이스 URL (선택)
}

/**
 * 환경 변수 검증 결과
 */
export interface ConfigValidation {
  isValid: boolean;
  missingKeys: string[];
  message?: string;
}

// ============================================
// 2. API 인증 관련
// ============================================

/**
 * 액세스 토큰 요청
 */
export interface TokenRequest {
  grant_type: 'client_credentials';
  appkey: string;
  appsecret: string;
}

/**
 * 액세스 토큰 응답
 */export interface TokenResponse {
  access_token: string;
  access_token_token_expired: string; // 토큰 만료 시각
  token_type: string;
  expires_in: number;
}

/**
 * 웹소켓 접속키 응답
 */
export interface ApprovalKeyResponse {
  approval_key: string;
}

// ============================================
// 3. API 공통 응답 타입
// ============================================

/**
 * KIS API 공통 응답 형식
 */
export interface KISResponse<T = any> {
  rt_cd: string;      // 응답 코드 ("0": 성공, "1": 실패)
  msg_cd: string;     // 메시지 코드
  msg1: string;       // 응답 메시지
  output?: T;         // 실제 데이터 (output1, output2 등도 가능)
  output1?: T;
  output2?: any;
}

/**
 * API 에러
 */
export interface APIError extends Error {
  code: string;
  message: string;
  details?: any;
  response?: any;
}

// ============================================
// 4. 주식 현재가 관련 타입
// ============================================

/**
 * 국내 주식 현재가 시세 (실제 API 응답)
 */
export interface KISStockPriceOutput {
  stck_prpr: string;          // 주식 현재가
  prdy_vrss: string;          // 전일 대비
  prdy_vrss_sign: string;     // 전일 대비 부호 (1:상한, 2:상승, 3:보합, 4:하한, 5:하락)
  prdy_ctrt: string;          // 전일 대비율
  acml_vol: string;           // 누적 거래량
  acml_tr_pbmn: string;       // 누적 거래 대금
  hts_kor_isnm: string;       // HTS 한글 종목명
  stck_oprc: string;          // 주식 시가
  stck_hgpr: string;          // 주식 최고가
  stck_lwpr: string;          // 주식 최저가
  stck_mxpr: string;          // 주식 상한가
  stck_llam: string;          // 주식 하한가
  per: string;                // PER
  pbr: string;                // PBR
  eps: string;                // EPS
  bps: string;                // BPS
}

/**
 * 정제된 주식 현재가 정보
 */
export interface StockPrice {
  symbol: string;             // 종목코드 (예: "005930")
  name: string;               // 종목명 (예: "삼성전자")
  currentPrice: number;       // 현재가
  changeRate: number;         // 등락률 (%)
  changeAmount: number;       // 등락폭
  changeSign: string;         // 등락 부호
  volume: number;             // 거래량
  tradingValue: number;       // 거래대금
  openPrice: number;          // 시가
  highPrice: number;          // 고가
  lowPrice: number;           // 저가
  per?: number;               // PER
  pbr?: number;               // PBR
}

// ============================================
// 5. 주식 호가 관련 타입
// ============================================

/**
 * 주식 호가 정보 (10호가)
 */
export interface StockQuote {
  symbol: string;
  askPrices: number[];        // 매도호가 (10개)
  bidPrices: number[];        // 매수호가 (10개)
  askVolumes: number[];       // 매도잔량 (10개)
  bidVolumes: number[];       // 매수잔량 (10개)
  totalAskVolume: number;     // 총 매도잔량
  totalBidVolume: number;     // 총 매수잔량
}

// ============================================
// 6. 계좌 잔고 관련 타입
// ============================================

/**
 * 국내주식 잔고 조회 응답 (output1)
 */
export interface KISBalanceOutput1 {
  pdno: string;               // 종목번호
  prdt_name: string;          // 종목명
  hldg_qty: string;           // 보유수량
  ord_psbl_qty: string;       // 주문가능수량
  pchs_avg_pric: string;      // 매입평균가격
  pchs_amt: string;           // 매입금액
  prpr: string;               // 현재가
  evlu_amt: string;           // 평가금액
  evlu_pfls_amt: string;      // 평가손익금액
  evlu_pfls_rt: string;       // 평가손익율
  evlu_erng_rt: string;       // 평가수익률
}

/**
 * 국내주식 잔고 조회 응답 (output2 - 요약)
 */
export interface KISBalanceOutput2 {
  dnca_tot_amt: string;       // 예수금총액
  nxdy_excc_amt: string;      // 익일정산금액
  prvs_rcdl_excc_amt: string;  // 전일매매정산금액
  tot_evlu_amt: string;        // 총평가금액
  pchs_amt_smtl_amt: string;   // 매입금액합계금액
  evlu_amt_smtl_amt: string;   // 평가금액합계금액
  evlu_pfls_smtl_amt: string;  // 평가손익합계금액
  tot_stln_slng_chgs: string;  // 총대출금액
  bfdy_buy_amt: string;        // 전일매수금액
  thdt_buy_amt: string;        // 당일매수금액
  bfdy_sll_amt: string;        // 전일매도금액
  thdt_sll_amt: string;        // 당일매도금액
}

/**
 * 정제된 계좌 잔고 정보
 */
export interface AccountBalance {
  totalAsset: number;          // 총 자산
  cash: number;                // 예수금
  stockValue: number;          // 주식 평가액
  purchaseAmount: number;      // 매입금액
  profitLoss: number;          // 평가 손익
  profitRate: number;          // 수익률 (%)
  holdings: HoldingStock[];    // 보유 종목 목록
}

/**
 * 정제된 보유 종목 정보
 */
export interface HoldingStock {
  symbol: string;              // 종목코드
  name: string;                // 종목명
  quantity: number;            // 보유수량
  availableQty: number;        // 매도가능수량
  avgPrice: number;            // 평균단가
  currentPrice: number;        // 현재가
  purchaseAmount: number;      // 매입금액
  evaluationAmount: number;    // 평가금액
  profitLoss: number;          // 평가손익
  profitRate: number;          // 수익률 (%)
}

// ============================================
// 7. 주문 관련 타입
// ============================================

/**
 * 주문 유형
 */
export type OrderType = 'buy' | 'sell';
export type OrderPriceType = 'market' | 'limit'; // 시장가/지정가

/**
 * 주문 요청
 */
export interface OrderRequest {
  symbol: string;              // 종목코드
  quantity: number;            // 수량
  price?: number;              // 가격 (시장가는 0 또는 생략)
  orderType: OrderType;        // 매수/매도
  priceType?: OrderPriceType;  // 시장가/지정가
}

/**
 * KIS 주문 응답
 */
export interface KISOrderOutput {
  KRX_FWDG_ORD_ORGNO: string;  // 주문조직번호
  ODNO: string;                 // 주문번호
  ORD_TMD: string;              // 주문시각
}

/**
 * 정제된 주문 응답
 */
export interface OrderResponse {
  orderId: string;             // 주문번호
  orderTime: string;           // 주문시각
  status: 'success' | 'failed'; // 주문상태
  message: string;             // 결과메시지
}

// ============================================
// 8. MCP Tool 파라미터 타입
// ============================================

/**
 * 주식 현재가 조회 파라미터
 */
export interface GetStockPriceParams {
  symbol: string;              // 종목코드 (예: "005930")
}

/**
 * 주식 호가 조회 파라미터
 */
export interface GetStockQuoteParams {
  symbol: string;
}

/**
 * 계좌 잔고 조회 파라미터
 */
export interface GetAccountBalanceParams {
  // 계좌번호는 환경변수에서 가져오므로 파라미터 없음
}

/**
 * 주문 실행 파라미터
 */
export interface PlaceOrderParams {
  symbol: string;              // 종목코드
  quantity: number;            // 수량
  price?: number;              // 가격 (선택적, 시장가는 생략)
  orderType: OrderType;        // 'buy' | 'sell'
  priceType?: OrderPriceType;  // 'market' | 'limit' (기본: market)
}

// ============================================
// 9. 유틸리티 및 헬퍼 타입
// ============================================

/**
 * API 요청 헤더
 */
export interface KISHeaders {
  'Content-Type': string;
  authorization?: string;
  appkey: string;
  appsecret: string;
  tr_id?: string;
  custtype?: string;
  [key: string]: string | undefined;
}

/**
 * 거래 ID (TR_ID) 매핑
 */
export const TR_IDS = {
  // 시세 조회
  STOCK_PRICE: 'FHKST01010100',           // 주식 현재가 시세
  STOCK_QUOTE: 'FHKST01010200',           // 주식 호가
  
  // 계좌 조회
  ACCOUNT_BALANCE: 'TTTC8434R',           // 주식잔고조회
  
  // 주문
  BUY_ORDER: 'TTTC0802U',                 // 주식 매수 주문
  SELL_ORDER: 'TTTC0801U',                // 주식 매도 주문
  
  // 인증
  TOKEN: '/oauth2/tokenP',                 // 토큰 발급
  APPROVAL_KEY: '/oauth2/Approval',        // 웹소켓 접속키
} as const;

/**
 * API 베이스 URL
 */
export const BASE_URLS = {
  real: 'https://openapi.koreainvestment.com:9443',      // 실전투자
  virtual: 'https://openapivts.koreainvestment.com:29443', // 모의투자
} as const;

/**
 * 주문 가능 여부 체크 결과
 */
export interface OrderValidation {
  isValid: boolean;
  reason?: string;
}

/**
 * 종목 코드 검증 결과
 */
export interface SymbolValidation {
  isValid: boolean;
  formattedSymbol?: string;  // 포맷팅된 종목코드 (6자리)
  reason?: string;
}
