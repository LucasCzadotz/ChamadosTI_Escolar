function exibirInicio(req, res) {
    res.render('index', {
        usuario: req.usuario
    });
}

module.exports = {
    exibirInicio
};
