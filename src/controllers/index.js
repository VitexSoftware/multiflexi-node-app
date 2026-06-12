class IndexController {
    getIndex(req, res) {
        res.send('Welcome to the Multiflexi Node App!');
    }
}

module.exports = IndexController;