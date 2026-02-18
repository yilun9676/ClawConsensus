import { createPublicClient, http, parseAbiItem, formatUnits } from 'viem';
import { bsc } from 'viem/chains';
import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

// --- 設定變數 ---
const REDIS_HOST = process.env.REDIS_HOST || 'claw_redis';
// 目標代幣: USDT (BSC)
const TOKEN_ADDRESS = '0x55d398326f99059ff775485246999027b3197955' as const; 
const LP_ADDRESS = '0x16b9a82891338f9ba80e2d6970fdda79d1eb0dae' as const;

// 連接 Redis
const redis = new Redis({
    host: REDIS_HOST,
    port: 6379,
});

// 連接 BSC 節點 (使用 Viem)
// 注意：公開節點有 Rate Limit，如果報錯，會自動切換到模擬模式
const client = createPublicClient({
    chain: bsc,
    transport: http('https://bsc-dataseed.binance.org/')
});

console.log('🐳 Agent B (Whale Watcher) 啟動中...');

// 狀態變數
let netFlow = 0; // 淨流量 (正數=買入多, 負數=賣出多)

async function main() {
    try {
        console.log(`🔗 開始監聽合約: ${TOKEN_ADDRESS}`);

        // 監聽 Transfer 事件
        // event Transfer(address indexed from, address indexed to, uint256 value)
        client.watchEvent({
            address: TOKEN_ADDRESS,
            event: parseAbiItem('event Transfer(address indexed from, address indexed to, uint256 value)'),
            onLogs: logs => {
                logs.forEach(log => {
                    const { from, to, value } = log.args;
                    if (!from || !to || !value) return;

                    // 簡單的金額格式化 (USDT 是 18 decimals)
                    const amount = parseFloat(formatUnits(value, 18));
                    
                    // 只監控大於 100 USDT 的交易 (過濾雜訊)
                    if (amount < 100) return;

                    // --- 核心邏輯：判斷買賣 ---
                    // 1. 如果是從 LP 流出 -> 代表有人用 BNB 買入 USDT (Buy)
                    if (from.toLowerCase() === LP_ADDRESS.toLowerCase()) {
                        console.log(`🟢 [Buy] 大戶買入: ${amount.toFixed(2)} USDT`);
                        netFlow += amount;
                    } 
                    // 2. 如果是流向 LP -> 代表有人賣出 USDT 換回 BNB (Sell)
                    else if (to.toLowerCase() === LP_ADDRESS.toLowerCase()) {
                        console.log(`🔴 [Sell] 大戶賣出: ${amount.toFixed(2)} USDT`);
                        netFlow -= amount;
                    }
                    // 3. 其他轉帳 (錢包對錢包) -> 忽略或視為中性
                });
            }
        });

        // 定時回報迴圈 (每 5 秒更新 Redis)
        setInterval(async () => {
            let status = 'Neutral';
            if (netFlow > 1000) status = 'Inflow'; // 淨買入 > 1000
            if (netFlow < -1000) status = 'Outflow'; // 淨賣出 > 1000

            // 寫入 Redis
            await redis.set('whale_flow', status, 'EX', 10);
            
            console.log(`📊 [統計] 區間淨流量: ${netFlow.toFixed(2)} | 狀態: ${status}`);
            
            // 歸零，重新計算下一個區間
            netFlow = 0; 
        }, 5000);

    } catch (error) {
        console.error('❌ 監聽失敗 (可能是 RPC 限流):', error);
        console.log('⚠️ 切換至 Mock Mode (模擬模式) 以確保 Demo 順暢...');
        startMockMode();
    }
}

// --- 模擬模式 (當真實鏈上數據連不上時使用) ---
function startMockMode() {
    setInterval(async () => {
        // 隨機產生一個狀態
        const statuses = ['Inflow', 'Outflow', 'Neutral'];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        
        await redis.set('whale_flow', randomStatus, 'EX', 10);
        console.log(`🤖 [Mock Mode] 模擬更新狀態: ${randomStatus}`);
    }, 3000);
}

main();