const { Pool } = require('pg');
require('dotenv').config();

constpool = new Pool({
    connectionString: process.env.DATABASE_URL,
    //Beberapalayanancloud(termasukNeon)memerlukanSSL
    ssl: {
        rejectUnauthorized: false
    }
});

module.exports = {
    query: (text, params) => pool.query(text, params),
};