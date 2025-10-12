/**
 * 한국투자증권 API 클라이언트
 */

import axios from 'axios';
import { 
  KISConfig, 
  StockPrice, 
  AccountBalance,
  HoldingStock,
  OrderRequest, 
  OrderResponse,
  BASE_URLS,
  TR_IDS
} from '../types.js';
import { parseStockPrice, parseHoldingStock } from './formatter.js';

export class KISClient {
  private config: KISConfig;
  private accessToken?: string;
  private tokenExpiry?: Date;
  
  constructor(config: KISConfig) {
    this.config = config;
  }
  
  /**
   * API 기본 URL 가져오기
   */
  private getBaseUrl(): string {
    return this.config.env === 'real' 
      ? BASE_URLS.real 
      : BASE_URLS.virtual;
  }
  
  /**
   * 액세스 토큰 발급
   */
  async authenticate(): Promise<void> {
    try {
      console.error('[KISClient] 토큰 발급 시작...');
      
      const response = await axios.post(
        `${this.getBaseUrl()}/oauth2/tokenP`,
        {
          grant_type: 'client_credentials',
          appkey: this.config.appKey,
          appsecret: this.config.appSecret,
        }
      );
      
      this.accessToken = response.data.access_token;
      
      // 토큰 만료 시간 계산
      const expiresIn = response.data.expires_in || 86400;
      this.tokenExpiry = new Date(Date.now() + expiresIn * 1000);
      
      console.error('[KISClient] 토큰 발급 완료');
      console.error(`[KISClient] 만료 시간: ${this.tokenExpiry.toLocaleString()}`);
      
    } catch (error: any) {
      console.error('[KISClient] 토큰 발급 실패:', error.response?.data || error.message);
      throw new Error('API 인증 실패: ' + (error.response?.data?.msg1 || error.message));
    }
  }
  
  /**
   * 토큰 유효성 확인 및 자동 갱신
   */
  private async ensureAuthenticated(): Promise<void> {
    if (!this.accessToken || !this.tokenExpiry) {
      await this.authenticate();
      return;
    }
    
    // 토큰이 5분 내로 만료되면 재발급
    const fiveMinutes = 5 * 60 * 1000;
    if (Date.now() + fiveMinutes >= this.tokenExpiry.getTime()) {
      console.error('[KISClient] 토큰 만료 임박, 재발급...');
      await this.authenticate();
    }
  }
  
  /**
   * 주식 현재가 조회
   */
  async getStockPrice(symbol: string): Promise<StockPrice> {
    await this.ensureAuthenticated();
    
    try {
      console.error(`[KISClient] 주식 현재가 조회: ${symbol}`);
      
      const response = await axios.get(
        `${this.getBaseUrl()}/uapi/domestic-stock/v1/quotations/inquire-price`,
        {
          headers: {
            'authorization': `Bearer ${this.accessToken}`,
            'appkey': this.config.appKey,
            'appsecret': this.config.appSecret,
            'tr_id': TR_IDS.STOCK_PRICE,
          },
          params: {
            FID_COND_MRKT_DIV_CODE: 'J',
            FID_INPUT_ISCD: symbol,
          },
        }
      );
      
      if (response.data.rt_cd !== '0') {
        throw new Error(`API 오류: ${response.data.msg1}`);
      }
      
      if (!response.data.output) {
        throw new Error('응답 데이터 없음');
      }
      
      const stockPrice = parseStockPrice(symbol, response.data.output);
      console.error(`[KISClient] 조회 완료: ${stockPrice.name} ${stockPrice.currentPrice}원`);
      
      return stockPrice;
      
    } catch (error: any) {
      console.error(`[KISClient] 주식 조회 실패:`, error.response?.data || error.message);
      throw new Error('주식 조회 실패: ' + (error.response?.data?.msg1 || error.message));
    }
  }
  
  /**
   * 계좌 잔고 조회
   */
  async getAccountBalance(): Promise<AccountBalance> {
    await this.ensureAuthenticated();
    
    try {
      console.error('[KISClient] 계좌 잔고 조회 시작...');
      
      const [accountNo, productCode] = this.config.accountNo.split('-');
      
      const response = await axios.get(
        `${this.getBaseUrl()}/uapi/domestic-stock/v1/trading/inquire-balance`,
        {
          headers: {
            'authorization': `Bearer ${this.accessToken}`,
            'appkey': this.config.appKey,
            'appsecret': this.config.appSecret,
            'tr_id': TR_IDS.ACCOUNT_BALANCE,
          },
          params: {
            CANO: accountNo,
            ACNT_PRDT_CD: productCode,
            AFHR_FLPR_YN: 'N',
            OFL_YN: '',
            INQR_DVSN: '02',
            UNPR_DVSN: '01',
            FUND_STTL_ICLD_YN: 'N',
            FNCG_AMT_AUTO_RDPT_YN: 'N',
            PRCS_DVSN: '01',
            CTX_AREA_FK100: '',
            CTX_AREA_NK100: '',
          },
        }
      );
      
      if (response.data.rt_cd !== '0') {
        throw new Error(`API 오류: ${response.data.msg1}`);
      }
      
      const holdings: HoldingStock[] = [];
      if (response.data.output1 && Array.isArray(response.data.output1)) {
        for (const item of response.data.output1) {
          if (parseFloat(item.hldg_qty) > 0) {
            holdings.push(parseHoldingStock(item));
          }
        }
      }
      
      const summary = response.data.output2;
      
      const balance: AccountBalance = {
        totalAsset: parseFloat(summary.tot_evlu_amt || '0'),
        cash: parseFloat(summary.dnca_tot_amt || '0'),
        stockValue: parseFloat(summary.evlu_amt_smtl_amt || '0'),
        purchaseAmount: parseFloat(summary.pchs_amt_smtl_amt || '0'),
        profitLoss: parseFloat(summary.evlu_pfls_smtl_amt || '0'),
        profitRate: parseFloat(summary.tot_evlu_amt || '0') > 0 
          ? (parseFloat(summary.evlu_pfls_smtl_amt || '0') / parseFloat(summary.pchs_amt_smtl_amt || '1')) * 100
          : 0,
        holdings,
      };
      
      console.error(`[KISClient] 잔고 조회 완료: 총 자산 ${balance.totalAsset}원`);
      
      return balance;
      
    } catch (error: any) {
      console.error('[KISClient] 잔고 조회 실패:', error.response?.data || error.message);
      throw new Error('잔고 조회 실패: ' + (error.response?.data?.msg1 || error.message));
    }
  }
  
  /**
   * 주문 실행
   */
  async placeOrder(order: OrderRequest): Promise<OrderResponse> {
    await this.ensureAuthenticated();
    
    try {
      console.error(`[KISClient] 주문 실행: ${order.orderType} ${order.symbol}`);
      
      const [accountNo, productCode] = this.config.accountNo.split('-');
      const orderDivision = order.price ? '00' : '01';
      const trId = order.orderType === 'buy' ? TR_IDS.BUY_ORDER : TR_IDS.SELL_ORDER;
      
      const response = await axios.post(
        `${this.getBaseUrl()}/uapi/domestic-stock/v1/trading/order-cash`,
        {
          CANO: accountNo,
          ACNT_PRDT_CD: productCode,
          PDNO: order.symbol,
          ORD_DVSN: orderDivision,
          ORD_QTY: order.quantity.toString(),
          ORD_UNPR: (order.price || 0).toString(),
        },
        {
          headers: {
            'authorization': `Bearer ${this.accessToken}`,
            'appkey': this.config.appKey,
            'appsecret': this.config.appSecret,
            'tr_id': trId,
          },
        }
      );
      
      if (response.data.rt_cd !== '0') {
        throw new Error(`주문 실패: ${response.data.msg1}`);
      }
      
      const output = response.data.output;
      
      const orderResponse: OrderResponse = {
        orderId: output.ODNO || 'UNKNOWN',
        orderTime: output.ORD_TMD || new Date().toISOString(),
        status: 'success',
        message: `${order.orderType === 'buy' ? '매수' : '매도'} 주문이 접수되었습니다.`,
      };
      
      console.error(`[KISClient] 주문 완료: ${orderResponse.orderId}`);
      
      return orderResponse;
      
    } catch (error: any) {
      console.error('[KISClient] 주문 실패:', error.response?.data || error.message);
      throw new Error('주문 실패: ' + (error.response?.data?.msg1 || error.message));
    }
  }
  
  /**
   * 토큰 유효성 확인
   */
  isAuthenticated(): boolean {
    if (!this.accessToken || !this.tokenExpiry) {
      return false;
    }
    return Date.now() < this.tokenExpiry.getTime();
  }
}
