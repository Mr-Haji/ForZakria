# API Server
#  STAGE 1

FROM node:12-alpine as build-stage

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY tsconfig.json  ./

COPY ./src  ./src

RUN npm run build

#  STAGE 2

FROM ubuntu:18.04 AS serve-stage

WORKDIR /app

ARG DEBIAN_FRONTEND=noninteractive

RUN apt update \
    && apt -y install curl dirmngr apt-transport-https lsb-release ca-certificates \
    && apt install -y npm \
    && apt install -y mongo-tools \
    && curl -sL https://deb.nodesource.com/setup_14.x | bash - && apt-get install -y nodejs

COPY --from=build-stage /app/dist ./

COPY ./package*.json entrypoint.sh ./

RUN  npm install --only=production && chmod +x ./entrypoint.sh

ENTRYPOINT /app/entrypoint.sh

# METADATA #

VOLUME [ "/livo_data" ]

EXPOSE 4000

# Trigger Workflow #

# Copy wait-for-it.sh and make it executable
COPY wait-for-it.sh /wait-for-it.sh
RUN chmod +x /wait-for-it.sh

