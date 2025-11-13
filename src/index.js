const express = require('express');
const {routes} = require('./routes.js');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());
app.use(routes);

const port = 3001;

app.listen(port, async () => {
    console.log("Server is running at port: ", port);
})