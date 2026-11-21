require('dotenv').config();

const express = require('express');
const path = require('path');

const homeRoutes = require('./routes/homeRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));

// Permite receber dados de formulários HTML
app.use(express.urlencoded({ extended: true }));

app.use('/', homeRoutes);
app.use('/', usuarioRoutes);

app.listen(3000, () => {
    console.log('Servidor rodando em http://localhost:3000');
});
