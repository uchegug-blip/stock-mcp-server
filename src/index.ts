#!/usr/bin/env node

/**
 * Stock MCP Server
 * 한국투자증권 API를 연동한 주식 정보 조회 MCP 서버
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// 환경변수 로드
import dotenv from 'dotenv';
dotenv.config();

// 유틸리티
import { loadConfig, validateConfig, getConfigInfo } from './utils/config.js';
import { KISClient } from './utils/kisClient.js';

// 도구 함수
import { getStockPrice } from './tools/stockPrice.js';
import { getAccountBalance } from './tools/accountBalance.js';
import { placeOrder } from './tools/placeOrder.js';

// 타입
import { 
  GetStockPriceParams, 
  GetAccountBalanceParams, 
  PlaceOrderParams 
} from './types.js';

// ============================================
// 초기화
// ============================================

// 설정 로드
const config = loadConfig();
const configValidation = validateConfig(config);

// 설정 검증
if (!configValidation.isValid) {
  console.error('❌ 설정 오류:', configValidation.message);
  console.error('📝 필요한 환경 변수:', configValidation.missingKeys.join(', '));
  console.error('💡 .env 파일을 확인해주세요.');
  // 설정이 잘못되어도 서버는 시작하되, API 호출 시 오류 발생
}

// 설정 정보 출력
console.error(getConfigInfo(config));

// KIS 클라이언트 초기화
const kisClient = new KISClient(config);

// MCP 서버 초기화
const server = new Server(
  {
    name: 'stock-mcp-server',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// ============================================
// 도구 목록 핸들러
// ============================================

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'get_stock_price',
        description: '특정 주식의 현재가 정보를 조회합니다. 시가, 고가, 저가, 거래량 등의 정보를 제공합니다.',
        inputSchema: {
          type: 'object',
          properties: {
            symbol: {
              type: 'string',
              description: '주식 종목 코드 (예: 005930 - 삼성전자, 000660 - SK하이닉스)',
            },
          },
          required: ['symbol'],
        },
      },
      {
        name: 'get_account_balance',
        description: '계좌의 잔고 정보를 조회합니다. 총 자산, 예수금, 보유 종목 등을 확인할 수 있습니다.',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'place_order',
        description: '주식 매수/매도 주문을 실행합니다.',
        inputSchema: {
          type: 'object',
          properties: {
            symbol: {
              type: 'string',
              description: '주식 종목 코드',
            },
            quantity: {
              type: 'number',
              description: '주문 수량',
            },
            price: {
              type: 'number',
              description: '주문 가격 (시장가는 생략 또는 0)',
            },
            orderType: {
              type: 'string',
              enum: ['buy', 'sell'],
              description: '주문 유형: buy(매수) 또는 sell(매도)',
            },
            priceType: {
              type: 'string',
              enum: ['market', 'limit'],
              description: '가격 유형: market(시장가) 또는 limit(지정가), 기본값: market',
            },
          },
          required: ['symbol', 'quantity', 'orderType'],
        },
      },
    ],
  };
});

// ============================================
// 도구 실행 핸들러
// ============================================

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'get_stock_price': {
        const params = args as any as GetStockPriceParams;
        const result = await getStockPrice(kisClient, params);
        
        return {
          content: [
            {
              type: 'text',
              text: result,
            },
          ],
        };
      }

      case 'get_account_balance': {
        const result = await getAccountBalance(kisClient);
        
        return {
          content: [
            {
              type: 'text',
              text: result,
            },
          ],
        };
      }

      case 'place_order': {
        const params = args as any as PlaceOrderParams;
        const result = await placeOrder(kisClient, params);
        
        return {
          content: [
            {
              type: 'text',
              text: result,
            },
          ],
        };
      }

      default:
        throw new Error(`알 수 없는 도구: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`[Error] ${name}:`, errorMessage);
    
    return {
      content: [
        {
          type: 'text',
          text: `❌ 오류 발생: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// ============================================
// 서버 시작
// ============================================

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  console.error('✅ Stock MCP Server 시작됨');
  console.error('📡 stdio 프로토콜로 통신 중...');
  console.error('');
  
  // 설정 검증 결과 다시 출력
  if (!configValidation.isValid) {
    console.error('⚠️  경고: API 설정이 완료되지 않았습니다.');
    console.error('💡 현재는 목업 데이터로 테스트할 수 있습니다.');
    console.error('');
  }
}

// 에러 핸들링
process.on('SIGINT', () => {
  console.error('\n👋 서버를 종료합니다...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.error('\n👋 서버를 종료합니다...');
  process.exit(0);
});

// 시작
main().catch((error) => {
  console.error('❌ 서버 시작 실패:', error);
  process.exit(1);
});
