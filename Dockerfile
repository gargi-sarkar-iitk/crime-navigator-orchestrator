FROM nodejs:18

ARG BASE_DIR="/var/crime-navigator-orchestrator/"

COPY . ${BASE_DIR}

WORKDIR ${BASE_DIR}

RUN npm install

CMD ["npm", "start"]
