# 使用輕量級的 Python 映像檔
FROM python:3.9-slim

# 設定工作目錄
WORKDIR /app

# 複製需求檔並安裝
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 複製程式碼
COPY . .

# 設定 Python 不緩衝輸出 (讓你可以即時看到 Log)
ENV PYTHONUNBUFFERED=1

# 啟動程式
CMD ["python", "main.py"]