FROM node:20-alpine
WORKDIR /app
COPY src ./src
ENV PORT=3000
EXPOSE 3000
USER node
CMD ["node", "src/main.js"]
