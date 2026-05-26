const axios = require('axios');
const mysql = require('mysql2/promise');

async function runETL() {
    // Connexion à ton Docker (Port 3307 comme configuré dans ton YAML)
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: process.env.DB_PORT || 3307,
        user: 'root',
        password: 'root',
        database: 'db_clean'
    });

    try {
        // 1. Création de la table (IDEMPOTENCE)
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT PRIMARY KEY,
                name VARCHAR(255),
                email VARCHAR(255)
            )
        `);

        // 2. Extraction depuis l'API
        console.log("Récupération des données sur JSONPlaceholder...");
        const response = await axios.get('https://jsonplaceholder.typicode.com/users');
        const users = response.data;

        // 3. Transformation et Insertion (IDEMPOTENCE avec INSERT IGNORE)
        for (let user of users) {
            const cleanName = user.name.toUpperCase(); // Petit nettoyage : tout en majuscules
            
            await connection.execute(
                'INSERT IGNORE INTO users (id, name, email) VALUES (?, ?, ?)',
                [user.id, cleanName, user.email]
            );
        }

        console.log("✅ ETL terminé ! Vérifie phpMyAdmin sur localhost:8080");

    } catch (error) {
        console.error("❌ Erreur :", error.message);
    } finally {
        await connection.end();
    }
}

runETL();