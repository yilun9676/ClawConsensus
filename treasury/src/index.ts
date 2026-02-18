import Redis from 'ioredis';
import { ethers } from 'ethers';
import dotenv from 'dotenv';

dotenv.config();

// --- 設定變數 ---
// 因為在 Docker 內部，Redis 主機名稱就是 service name "claw_redis"
const REDIS_HOST = process.env.REDIS_HOST || 'claw_redis';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379');

// 初始化 Redis 連線
const redis = new Redis({
    host: REDIS_HOST,
    port: REDIS_PORT,
    retryStrategy: (times) => Math.min(times * 50, 2000), // 斷線重連策略
});

// 模擬交易狀態
let isTrading = false;

async function checkAndExecute() {
    try {
        console.log('--- 🔍 Treasury 週期檢查開始 ---');

        // 1. 讀取 Agent C 的風控訊號 (最重要的煞車!)
        // 注意：Redis 存的是字串 "True" 或 "False"
        const riskVeto = await redis.get('risk_veto');

        // 2. 讀取 Agent A (情緒) 和 Agent B (大戶) 的訊號
        // (目前還沒做，我們先預設為 Null，之後補上)
        const hypeScore = await redis.get('hype_score'); // 預期 0-100
        const whaleFlow = await redis.get('whale_flow'); // 預期 "Inflow", "Outflow"

        console.log(`📊 當前狀態: Veto=[${riskVeto}], Hype=[${hypeScore || 'N/A'}], Whale=[${whaleFlow || 'N/A'}]`);

        // --- 核心決策邏輯 (Consensus Logic) ---

        // 規則 1: 如果 Agent C 說是危險的 (True)，或者資料過期讀不到 (null)，絕對不買
        if (riskVeto === 'True' || riskVeto === null) {
            console.log('🛑 [風控觸發] 交易被否決！原因：風險過高或資料缺失。');
            return;
        }

        // 規則 2: 這裡是未來的邏輯，現在先用 "模擬模式"
        // 假設：只要安全 (Veto=False) 且 我們還沒在交易中，就模擬買入
        if (riskVeto === 'False' && !isTrading) {
            console.log('✅ [安全確認] Agent C 判定合約安全。');
            
            // TODO: 之後這裡會加入 (Hype > 80 && Whale == Inflow) 的判斷
            
            console.log('🚀 [模擬交易] 正在發送買入請求至 PancakeSwap...');
            isTrading = true;
            
            // 模擬交易執行時間 (2秒)
            setTimeout(() => {
                console.log('💰 [交易成功] 買入完成！(模擬)');
                isTrading = false;
            }, 2000);
        } else if (isTrading) {
            console.log('⏳ 交易執行中，跳過本次檢查...');
        } else {
            console.log('💤 尚未滿足買入條件，繼續觀察...');
        }

    } catch (error) {
        console.error('❌ Treasury 發生錯誤:', error);
    }
}

// 啟動主迴圈：每 3 秒執行一次
console.log('🤖 Treasury Manager 啟動中... 連接 Redis:', REDIS_HOST);
setInterval(checkAndExecute, 3000);