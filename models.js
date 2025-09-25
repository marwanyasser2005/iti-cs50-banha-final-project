const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'db.sqlite');
const SQL_INIT = fs.readFileSync(path.join(__dirname, 'init_db.sql'), 'utf8');

function getDb() {
  return new sqlite3.Database(DB_PATH);
}

async function initDb() {
  const db = getDb();
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(DB_PATH)) {
      db.exec(SQL_INIT, (err) => {
        if (err) {
          console.error('Init DB error:', err);
          reject(err);
        } else {
          console.log('DB initialized');
          resolve();
        }
        db.close();
      });
    } else {
      console.log('DB already exists');
      db.close();
      resolve();
    }
  });
}

module.exports = { getDb, initDb };