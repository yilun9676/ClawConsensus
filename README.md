# 🦞 ClawConsensus: AI-Powered Multi-Agent Trading System

> **"When Hype meets Logic."** > An automated trading decision system based on Multi-Agent Consensus mechanisms.

---

### 📖 Introduction

ClawConsensus is an automated trading and risk management system that simulates a human investment team's decision-making process using three distinct AI Agents. The system utilizes a **Dockerized Microservices Architecture**, communicates via **Redis**, and decisions are executed by the **Treasury Manager**.

Unlike traditional trading bots that rely on a single logic (e.g., only price action), ClawConsensus introduces a "Consensus Mechanism" driven by:

* **Greed:** Driven by market sentiment (FOMO).
* **Logic:** Driven by on-chain whale movements.
* **Fear:** Driven by contract security checks.

### 🏗 Architecture

We employ a **"Golden Triangle"** architecture to ensure balanced decision-making.

```mermaid
graph TD
    subgraph "Decision Layer (AI Agents)"
        A[🎤 Agent A: Hype Man] -- "Sentiment Score (0-100)" --> Redis[(Redis Bus)]
        B[🐳 Agent B: Whale Watcher] -- "Net Flow Status" --> Redis
        C[🕵️‍♂️ Agent C: The Skeptic] -- "Veto / Risk Alert" --> Redis
    end

    subgraph "Execution Layer"
        Redis -->|Read Consensus| T[🤖 Treasury Manager]
        T -->|Execute Decision| Chain((BSC / Blockchain))
    end

    style A fill:#ff9999,stroke:#333,stroke-width:2px
    style B fill:#99ccff,stroke:#333,stroke-width:2px
    style C fill:#99ff99,stroke:#333,stroke-width:2px
    style T fill:#ffcc00,stroke:#333,stroke-width:4px

```

### 🤖 Meet the Agents

#### 1. 🎤 Agent A - The Hype Man (Sentiment)

* **Role:** Monitors social media (Twitter/X, News) heat and trends.
* **Personality:** Emotional, FOMO-driven. Wants to buy whenever people are talking.
* **Tech:** Python, NLP Analysis (Simulated for MVP).

#### 2. 🐳 Agent B - The Whale Watcher (On-Chain)

* **Role:** Tracks large capital flows (Whales) on the blockchain.
* **Personality:** Calm, data-driven. Trusts only actual liquidity flow, not words.
* **Tech:** TypeScript (Node 20), viem, tsup.

#### 3. 🕵️‍♂️ Agent C - The Skeptic (Risk)

* **Role:** Scans smart contracts for vulnerabilities (Honeypots, Rug Pulls).
* **Personality:** Paranoid, pessimistic. Holds **Veto Power** to stop any trade.
* **Tech:** Python, Web3.py.

#### 4. 🤖 Treasury Manager (Execution)

* **Role:** Aggregates signals from A, B, and C. Executes trades only when **C does not veto** and **A+B reach a consensus threshold**.
* **Tech:** TypeScript (Node 20).

### 🚀 Quick Start

#### Prerequisites

* [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed.
* [Git](https://git-scm.com/) installed.

#### 1. Clone the Repository

```bash
git clone https://github.com/YourUsername/ClawConsensus.git
cd ClawConsensus

```

#### 2. Launch the Fleet

Use Docker Compose to start all services with one command:

```bash
docker-compose up -d --build

```

#### 3. Observe the Decision Process

View the Treasury Manager's logs to see the consensus in action:

```bash
docker logs -f claw_treasury

```

*Expected Output:*

> 📊 Status: Veto=[False], Hype=[75], Whale=[Inflow]
> ✅ [Security] Agent C approved contract.
> 🚀 [Trade] Sending Buy request...

---

### 📖 專案簡介

ClawConsensus 是一個基於 **多代理人共識機制 (Multi-Agent Consensus)** 的去中心化交易決策系統。透過三個性格迥異的 AI Agent 互相制衡，模擬專業投資團隊的決策過程。系統採用 **Docker 微服務架構**，利用 **Redis** 進行即時通訊，最終由 **Treasury Manager** 統籌執行。

傳統的 Trading Bot 通常只有單一邏輯（例如只看價格或只看籌碼），而 ClawConsensus 引入了「黃金三角」共識：

* **貪婪 (Greed):** 由市場情緒驅動。
* **理智 (Logic):** 由鏈上籌碼驅動。
* **恐懼 (Fear):** 由合約安全驅動。

### 🤖 角色介紹

#### 1. 🎤 Agent A - The Hype Man (市場情緒)

* **職責：** 監測社群媒體 (Twitter/X, News) 的討論熱度。
* **性格：** 容易激動，FOMO (錯失恐懼症)，只要大家在討論就想買。
* **技術：** Python, NLP 分析 (MVP 階段為模擬數據)。

#### 2. 🐳 Agent B - The Whale Watcher (籌碼分析)

* **職責：** 監控鏈上大戶 (Whale) 的資金流向。
* **性格：** 冷靜、數據導向。只相信真金白銀的流動，不相信嘴砲。
* **技術：** TypeScript (Node 20), viem, tsup。

#### 3. 🕵️‍♂️ Agent C - The Skeptic (風控衛士)

* **職責：** 掃描智能合約漏洞 (Honeypot, Rug Pull, Mint function)。
* **性格：** 極度多疑、悲觀。擁有一票否決權 (Veto Power)。
* **技術：** Python, Web3.py。

#### 4. 🤖 Treasury Manager (國庫總管)

* **職責：** 匯總 ABC 三者的訊號。只有當 **C 不否決** 且 **A+B 達到共識閾值** 時，才會執行交易。
* **技術：** TypeScript (Node 20)。

### 🚀 快速啟動教學

#### 1. 下載專案

```bash
git clone https://github.com/YourUsername/ClawConsensus.git
cd ClawConsensus

```

#### 2. 啟動艦隊

使用 Docker Compose 一鍵啟動所有服務：

```bash
docker-compose up -d --build

```

#### 3. 觀察日誌

查看 Treasury Manager 的決策過程：

```bash
docker logs -f claw_treasury

```

你將看到如下的決策輸出：

> 📊 當前狀態: Veto=[False], Hype=[75], Whale=[Inflow]
> ✅ [安全確認] Agent C 判定合約安全。
> 🚀 [模擬交易] 正在發送買入請求...

---

## 🛠 Tech Stack (技術堆疊)

* **Runtime:** Node.js v20 (TypeScript), Python 3.9
* **Containerization:** Docker, Docker Compose
* **Communication:** Redis (Pub/Sub & Key-Value Store)
* **Blockchain Interaction:** viem (TS), Web3.py
* **Build Tool:** tsup (High-speed TypeScript bundler)

---

## ⚠️ Disclaimer (免責聲明)

This project is a Hackathon submission for educational and demonstration purposes only. Trades are currently executed in **Simulation Mode**. Using automated trading bots involves high risk. Do not use with real funds without auditing.

本專案為黑客松 (Hackathon) 參賽作品，僅供技術展示與教育用途。系統中的交易目前為**模擬模式 (Simulation Mode)**。使用自動化交易機器人涉及高風險，請勿直接用於真實資金交易。

---

*Built with ❤️ by the ClawConsensus Team.*
