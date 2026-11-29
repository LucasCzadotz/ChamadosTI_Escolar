require('dotenv').config();
if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL não configurada.');
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET deve possuir pelo menos 32 caracteres.');
}

const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');

const homeRoutes = require('./routes/homeRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const authRoutes = require('./routes/authRoutes');
const chamadoRoutes = require('./routes/chamadoRoutes');
const ausenciaRoutes = require('./routes/ausenciaRoutes');
const painelRoutes = require('./routes/painelRoutes');
const equipamentoRoutes = require('./routes/equipamentoRoutes');
const vinculoRoutes = require('./routes/vinculoRoutes');
const incidenteRoutes = require('./routes/incidenteRoutes');
const classificacaoRoutes = require('./routes/classificacaoRoutes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(ausenciaRoutes);
app.use(painelRoutes);
app.use('/', homeRoutes);
app.use('/', usuarioRoutes);
app.use('/', authRoutes);
app.use('/', chamadoRoutes);
app.use(equipamentoRoutes);
app.use(vinculoRoutes);
app.use(incidenteRoutes);
app.use(classificacaoRoutes);

app.listen(3000, () => {
    console.log('Servidor rodando em http://localhost:3000');
});
