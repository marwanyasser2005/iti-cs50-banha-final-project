const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const { initDb } = require('./models');
const routes = require('./routes');

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(routes);

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  initDb().then(() => {
    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  }).catch(err => console.error('Failed to init DB:', err));
}