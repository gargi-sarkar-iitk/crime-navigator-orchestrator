FROM nodejs:18

COPY . /usr/share/crime-navigator-orchestrator/

WORKDIR /usr/share/crime-navigator-orchestrator/

RUN npm install

CMD ["npm", "start"]
