# 使用 Node.js 18
FROM node:18-alpine

WORKDIR /app

# 安裝依賴
COPY package.json .
COPY tsconfig.json .
RUN npm install

# 複製程式碼
COPY src ./src

# 編譯 TypeScript -> JavaScript
RUN npm run build

# 啟動
CMD ["npm", "start"]