FROM node:22-alpine

WORKDIR /usr/src/app

COPY package.json index.js index.html ./

ENV PORT=3000
EXPOSE 3000

CMD ["node", "index.js"]
