const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');

function ensureDataFile(collectionName) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const filePath = path.join(DATA_DIR, `${collectionName}.json`);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]', 'utf8');
  }
  return filePath;
}

function readCollection(collectionName) {
  const filePath = ensureDataFile(collectionName);
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw || '[]');
}

function writeCollection(collectionName, records) {
  const filePath = ensureDataFile(collectionName);
  fs.writeFileSync(filePath, JSON.stringify(records, null, 2), 'utf8');
}

function generateObjectId() {
  return crypto.randomBytes(12).toString('hex');
}

function matchesFilter(record, filter = {}) {
  return Object.entries(filter).every(([key, value]) => {
    if (key === '$or' && Array.isArray(value)) {
      return value.some((subFilter) => matchesFilter(record, subFilter));
    }
    return String(record[key]) === String(value);
  });
}

function createLocalStore(collectionName) {
  return {
    async create(data) {
      const records = readCollection(collectionName);
      const now = new Date().toISOString();
      const doc = {
        _id: generateObjectId(),
        ...data,
        createdAt: now,
        updatedAt: now,
      };
      records.push(doc);
      writeCollection(collectionName, records);
      return { ...doc };
    },

    async findOne(filter) {
      const records = readCollection(collectionName);
      const found = records.find((item) => matchesFilter(item, filter));
      return found ? { ...found } : null;
    },

    async findById(id) {
      const records = readCollection(collectionName);
      const found = records.find((item) => item._id === String(id));
      return found ? { ...found } : null;
    },

    async find(filter = {}) {
      const records = readCollection(collectionName);
      return records
        .filter((item) => matchesFilter(item, filter))
        .map((item) => ({ ...item }));
    },

    async findByIdAndUpdate(id, updates) {
      const records = readCollection(collectionName);
      const index = records.findIndex((item) => item._id === String(id));
      if (index === -1) return null;

      records[index] = {
        ...records[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      writeCollection(collectionName, records);
      return { ...records[index] };
    },

    async findByIdAndDelete(id) {
      const records = readCollection(collectionName);
      const index = records.findIndex((item) => item._id === String(id));
      if (index === -1) return null;

      const [deleted] = records.splice(index, 1);
      writeCollection(collectionName, records);
      return { ...deleted };
    },
  };
}

module.exports = { createLocalStore };
