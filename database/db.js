const mysql = require("mysql2");

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "agente_ia",
    port: 3306
});

connection.connect((err) => {
    if (err) {
        console.log("Erro ao conectar no MySQL");
        console.log(err);
    } else {
        console.log("MySQL conectado com sucesso!");
    }
});

module.exports = connection;