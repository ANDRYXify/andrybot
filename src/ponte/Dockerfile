# Il ponte fra i dispositivi dello Studio (docs/DIRETTA.md). Due file e niente
# altro: cambia, e quindi riparte, solo quando cambiano loro.
FROM node:22-bookworm-slim
WORKDIR /ponte
RUN echo '{"type":"module"}' > package.json
COPY ripetitore.js avvio.js ./
USER node
CMD ["node", "avvio.js"]
