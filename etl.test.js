const mysql = require('mysql2/promise');

let connection;

// Avant de lancer les tests, on se connecte à ta base MySQL Docker (port 3307)
beforeAll(async () => {
    connection = await mysql.createConnection({
        host: 'localhost',
        port: process.env.DB_PORT || 3307,
        user: 'root',
        password: 'root',
        database: 'db_clean'
    });
});

// Une fois les tests finis, on ferme proprement la connexion
afterAll(async () => {
    await connection.end();
});

// Test 1 : Vérification mathématique des emails
test('Vérification : Aucun email ne doit être vide ou null', async () => {
    const [rows] = await connection.query('SELECT COUNT(*) AS count FROM users WHERE email IS NULL OR email = ""');
    // Le nombre de lignes d'emails invalides doit être strictement égal à 0
    expect(rows[0].count).toBe(0);
});

// Test 2 : Vérification mathématique des doublons
test('Vérification : Aucun doublon d\'ID dans la table users', async () => {
    const [totalRows] = await connection.query('SELECT COUNT(*) AS total FROM users');
    const [distinctRows] = await connection.query('SELECT COUNT(DISTINCT id) AS distinctTotal FROM users');
    
    // Si le nombre total de lignes est égal au nombre de lignes uniques, il n'y a pas de doublon
    expect(totalRows[0].total).toBe(distinctRows[0].distinctTotal);
});