FROM node:20-alpine

WORKDIR /app

COPY package.json .
COPY package-lock.json .
COPY tsconfig.json .
RUN npm ci

RUN cat tsconfig.json

#RUN npm install

COPY src ./src

RUN npm run build
RUN ls dist/

CMD ["npm", "start"]