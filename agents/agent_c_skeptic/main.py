import time
import json
import os
import requests
import redis
import logging

# --- 設定日誌 ---
logging.basicConfig(level=logging.INFO, format='%(asctime)s - [Agent C] - %(message)s')
logger = logging.getLogger()

# --- 設定變數 ---
# 預設監控 USDT (BSC) 作為測試，之後改成你要的目標幣
TARGET_TOKEN = os.getenv("TARGET_TOKEN", "0x55d398326f99059ff775485246999027b3197955") 
CHAIN_ID = "56" # BSC Mainnet Chain ID
REDIS_HOST = os.getenv("REDIS_HOST", "claw_redis") # 對應 docker-compose 的 service name

# 連接 Redis
try:
    r = redis.Redis(host=REDIS_HOST, port=6379, decode_responses=True)
    r.ping()
    logger.info("✅ 成功連接到 Redis!")
except Exception as e:
    logger.error(f"❌ 無法連接 Redis: {e}")
    exit(1)

def check_token_security(token_address):
    """
    呼叫 GoPlus API 檢查代幣安全性
    """
    url = f"https://api.gopluslabs.io/api/v1/token_security/{CHAIN_ID}?contract_addresses={token_address}"
    
    try:
        response = requests.get(url, timeout=10)
        data = response.json()
        
        if data['code'] != 1:
            logger.warning(f"API 回傳錯誤: {data.get('message')}")
            return True # 保守起見，API 壞掉就先 Veto (True)
            
        result = data['result'].get(token_address.lower())
        if not result:
            # 有時候 API 會回傳原始大小寫的 Key
            result = data['result'].get(token_address)

        if not result:
            logger.warning("找不到代幣資料")
            return True

        # --- 核心風控邏輯 (The Skeptic Logic) ---
        reasons = []
        is_unsafe = False

        # 1. 檢查是否為貔貅 (Honeypot)
        if str(result.get('is_honeypot')) == "1":
            reasons.append("🚨 偵測到貔貅盤 (Honeypot)!")
            is_unsafe = True

        # 2. 檢查交易稅 (Buy/Sell Tax) > 10%
        buy_tax = float(result.get('buy_tax', 0)) * 100
        sell_tax = float(result.get('sell_tax', 0)) * 100
        if buy_tax > 10 or sell_tax > 10:
            reasons.append(f"⚠️ 交易稅過高 (買:{buy_tax}% / 賣:{sell_tax}%)")
            is_unsafe = True

        # 3. 檢查是否開源
        if str(result.get('is_open_source')) == "0":
            reasons.append("⚠️ 合約未開源")
            is_unsafe = True

        # 4. 檢查是否有代理合約 (可能隨時被升級修改邏輯)
        if str(result.get('is_proxy')) == "1":
            reasons.append("⚠️ 這是代理合約 (Proxy)，存在邏輯更換風險")
            # 視情況，這裡可以只警告不 Veto，或是嚴格模式下 Veto
        
        if is_unsafe:
            logger.info(f"🛑 否決交易! 原因: {', '.join(reasons)}")
            return True # Veto = True (危險)
        else:
            logger.info("✅ 合約檢查通過，安全。")
            return False # Veto = False (安全)

    except Exception as e:
        logger.error(f"API 請求失敗: {e}")
        return True # 發生錯誤時，預設為危險

def main():
    logger.info(f"啟動 Agent C (Skeptic)... 目標代幣: {TARGET_TOKEN}")
    
    while True:
        # 1. 執行檢查
        veto_signal = check_token_security(TARGET_TOKEN)
        
        # 2. 寫入 Redis (設定 15 秒過期，防止舊資料殘留)
        # Key: risk_veto
        # Value: "True" or "False"
        try:
            r.set("risk_veto", str(veto_signal), ex=15)
            logger.info(f"🔄 更新 Redis: risk_veto = {veto_signal}")
        except Exception as e:
            logger.error(f"寫入 Redis 失敗: {e}")

        # 3. 休息 10 秒 (GoPlus 免費版不要刷太快)
        time.sleep(10)

if __name__ == "__main__":
    main()