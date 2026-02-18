import time
import random
import redis
import os
import logging

logging.basicConfig(level=logging.INFO, format='%(asctime)s - [Agent A] - %(message)s')

# 連接 Redis
redis_host = os.getenv("REDIS_HOST", "claw_redis")
r = redis.Redis(host=redis_host, port=6379, db=0, decode_responses=True)

logging.info("🎤 Agent A (Hype Man) 啟動！開始監測市場情緒...")

def get_market_sentiment():
    """
    模擬從 Twitter/News 獲取的情緒分數 (0=恐慌, 100=貪婪)
    """
    base_sentiment = 50
    # 模擬隨機波動
    noise = random.randint(-20, 30)
    
    # 偶爾出現 FOMO 事件
    if random.random() < 0.1:
        logging.info("🚀 偵測到社群爆量討論！(FOMO Event)")
        noise += 40
        
    return max(0, min(100, base_sentiment + noise))

while True:
    try:
        score = get_market_sentiment()
        
        # 寫入 Redis，設定 10 秒過期
        r.set("hype_score", str(score), ex=10)
        
        icon = "🔥" if score > 70 else "❄️" if score < 30 else "😐"
        logging.info(f"{icon} 市場熱度: {score}/100")
        
        time.sleep(5)
    except Exception as e:
        logging.error(f"連線錯誤: {e}")
        time.sleep(5)