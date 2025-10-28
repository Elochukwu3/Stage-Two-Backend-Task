import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();
console.log({
   password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
});

async function connectDB() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
       port: process.env.DB_PORT || 3306,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
  
    });

    console.log("✅ Connected to MySQL");

    await connection.query(`
      CREATE TABLE IF NOT EXISTS Country (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        capital VARCHAR(100),
        region VARCHAR(100),
        population BIGINT,
        currency_code VARCHAR(10),
        exchange_rate DECIMAL(10, 4),
        estimated_gdp DECIMAL(15, 2),
        flag_url VARCHAR(255),
        last_refreshed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("🗄️  Country table verified or created.");

    await connection.query(`
      CREATE TABLE IF NOT EXISTS Status (
        id INT PRIMARY KEY,
        total_countries INT DEFAULT 0,
        last_refreshed_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log("🗄️  Status table verified or created.");

    await connection.query(`
      INSERT INTO Status (id, total_countries, last_refreshed_at)
      SELECT 1, 0, NOW()
      WHERE NOT EXISTS (SELECT 1 FROM Status WHERE id = 1)
    `);
    console.log("✅ Default Status row verified or inserted.");

    return connection;
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    process.exit(1);
  }
}

const connection = await connectDB();
export default connection;
