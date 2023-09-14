FROM nodejs:18

ARG BASE_DIR="/usr/share/jwt-authentication/"

COPY . /usr/share/${BASE_DIR}

WORKDIR /usr/share/${BASE_DIR}

RUN npm install

CMD ["npm", "start"]
