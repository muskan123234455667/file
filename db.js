const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "4321",
  database: "filedb"
});

module.exports = db;