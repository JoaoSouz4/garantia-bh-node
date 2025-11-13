const { Router } = require('express');
const { getDate } = require('./getDate');
const { GenPdf } = require('./genPDF');

const routes = Router();

routes.post('/post/genpdf', getDate, GenPdf);

module.exports = {routes}