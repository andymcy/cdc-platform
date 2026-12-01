const { Kafka } = require('kafkajs');
const http = require('http');
const client = require('@prometheus-io/client');

const kafka = new Kafka({
    clientId: 'cdc-consumer',
    brokers: ['kafka:9092']
});

const consumer = kafka.consumer({
    groupId: 'cdc-group'
});

const counter = new client.Counter({
    name: 'cdc_events_total',
    help: 'Number of CDC events',
    labelNames: ['table', 'operation']
});

const operations = {
    c: 'insert',
    u: 'update',
    d: 'delete'
};

for (const table of ['users', 'orders']) {
    for (const operation of Object.values(operations)) {
        counter.inc({ table, operation }, 0);
    }
}

http.createServer(async (req, res) => {
    if (req.url === '/metrics') {
        res.setHeader('Content-Type', client.register.contentType);
        res.end(await client.register.metrics());
    } else {
        res.statusCode = 404;
        res.end();
    }
}).listen(65530);

async function start() {
    const admin = kafka.admin();
    await admin.connect();

    await admin.createTopics({
        topics: [
            { topic: 'cdc.app_db.users' },
            { topic: 'cdc.app_db.orders' }
        ]
    });

    await admin.disconnect();
    await consumer.connect();

    await consumer.subscribe({
        topics: ['cdc.app_db.users', 'cdc.app_db.orders'],
        fromBeginning: true
    });

    await consumer.run({
        eachMessage: async ({ message }) => {
            if (!message.value) return;

            const event = JSON.parse(message.value.toString());
            const operation = operations[event.op];

            if (!operation) return;

            const table = event.source.table;

            console.log(JSON.stringify(event));
            counter.inc({ table, operation });
        }
    });
}

start().catch(err => {
    console.error(err);
    process.exit(1);
});