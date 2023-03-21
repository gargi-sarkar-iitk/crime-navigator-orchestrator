FROM ubuntu:22.04

# Replace shell with bash so we can source files
RUN rm /bin/sh && ln -s /bin/bash /bin/sh

RUN apt update && \
  apt install -y curl && \ 
  curl -sL https://deb.nodesource.com/setup_16.x | bash - && \
  apt-get -y install nodejs

WORKDIR /usr/share/crime-navigator-orchestrator/

CMD ["npm", "start"]
