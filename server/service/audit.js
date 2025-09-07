// Audit logger for reservation events (MongoDB)

let useMongo = process.env.MONGO_URI && process.env.MONGO_URI !== 'disabled';
let collection;
let client;
if (useMongo) {
  const { MongoClient } = require('mongodb');
  client = new MongoClient(process.env.MONGO_URI);
}

async function connect() {
  if (useMongo && !collection) {
    await client.connect();
    const db = client.db('office_management');
    collection = db.collection('audit_events');
  }
}

module.exports = {
  async log(event) {
    if (!useMongo) return; // skip logging if MongoDB is not enabled
    await connect();
    event.timestamp = new Date();
    await collection.insertOne(event);
  }
}
