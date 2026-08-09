// One-time, idempotent migration: splits the legacy single-document `ace-offs` queue (one
// document whose `message` field held the whole queue as a newline-delimited string) into one
// document per theme, with a `position` field for ordering.
//
// This is a plain mongosh script -- not part of the bot, no TypeScript, no build step, no npm
// deps -- so it runs identically in dev and prod. Delete this file (and its mention in the
// README/plan) once production has been migrated.
//
// Usage (run against a STOPPED bot, after taking a `mongodump` backup):
//   mongosh "mongodb://localhost:27017/ECA" scripts/migrate-aceoff-queue.js
// or, if mongosh isn't installed on the host:
//   docker compose exec -T mongo mongosh "mongodb://localhost:27017/ECA" < scripts/migrate-aceoff-queue.js

const collection = db.getCollection('ace-offs');

// Legacy documents are exactly those with no `position` field -- every document written by the
// new code always has one. Safe to re-run: once migrated, this matches nothing.
const legacyDocs = collection.find({ position: { $exists: false } }).toArray();

if (legacyDocs.length === 0) {
  print('No legacy ace-offs documents found -- nothing to migrate.');
} else {
  print(`Found ${legacyDocs.length} legacy document(s).`);

  let position = 0;
  let inserted = 0;

  for (const doc of legacyDocs) {
    const lines = (doc.message || '').split('\n').map((line) => line.trim()).filter(Boolean);

    for (const line of lines) {
      collection.insertOne({ message: line, position: position++ });
      inserted++;
    }

    collection.deleteOne({ _id: doc._id });
  }

  const remaining = collection.countDocuments({});
  print(`Migrated ${legacyDocs.length} legacy document(s) into ${inserted} queue entries.`);
  print(`ace-offs now has ${remaining} document(s) total.`);
}
