CDC PLATFORM

A docker compose environment for capturing MySQL changes and monitoring events.

Stack:
- MySQL 8
- APACHE KAFKA
- Kafka connect - debezium
- Node.js
- Prometheus
- Fluent bit
- Elasticsearch
- Grafana

Requirements:
- Docker
- Docker compose

To run:
docker compose up

Services:
- Grafana - http://localhost:3001
- Prometheus - http://localhost:9090
- Elastic - http://localhost:9200
- Kafka connect - http://localhost:8083
- Consumer metrics - http://localhost:65530/metrics

To connect to MySQL:
docker compose exec mysql mysql -u app_user -p app_db
password: app_pass

Monitoring:
the consumer exposes a Prometheus counter called cdc_events_total with table and operation labels.
Fluent bit parses the JSON logs, filters CDC events and sends them to Elastic.