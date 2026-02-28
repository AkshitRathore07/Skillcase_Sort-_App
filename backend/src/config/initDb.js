const pool = require("../config/db");
const fs = require("fs");
const path = require("path");

async function initializeDatabase() {
  try {
    const schemaPath = path.join(__dirname, "../models/schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf-8");
    await pool.query(schema);
    console.log("Database schema initialized successfully");
  } catch (error) {
    console.error("Error initializing database schema:", error.message);
    throw error;
  }
}

module.exports = initializeDatabase;
