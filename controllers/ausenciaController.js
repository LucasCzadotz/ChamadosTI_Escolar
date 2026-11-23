const ausenciaService = require('../services/ausenciaService');

function exibirFormulario(req, res) {
    res.render('cadastrarAusencia', {
        erro: null,
        sucesso: null
    });
}

async function cadastrarAusencia(req, res) {
    try {
        await ausenciaService.cadastrarAusencia(req.body, req.usuario.id);

        res.render('cadastrarAusencia', {
            erro: null,
            sucesso: 'Ausência cadastrada com sucesso!'
        });
    } catch (erro) {
        res.status(400).render('cadastrarAusencia', {
            erro: erro.message,
            sucesso: null
        });
    }
}

module.exports = {
    exibirFormulario,
    cadastrarAusencia
};