FROM --platform=linux/amd64 ballerina/ballerina:2201.12.9

USER root
WORKDIR /app

COPY . /app

RUN rm -rf /app/target /app/Dependencies.toml || true
RUN bal build

EXPOSE 9091

CMD ["bal", "run"]