import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar datos desde el GeoJSON
const geojsonPath = path.join(__dirname, '../public/data/monumentos.geojson');
const geojsonData = JSON.parse(fs.readFileSync(geojsonPath, 'utf8'));
const monumentos = geojsonData.features;

router.get('/', (req, res) => {
  const welcomeMsg = req.query.welcome === '1' && req.session.user
    ? req.session.user.username
    : null;

  res.render('index', { title: 'Monumentos de Málaga', monumentos, welcomeMsg });
});

router.get('/api/monumentos', (req, res) => {
  res.json(monumentos);
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === '1234') {
    req.session.user = { username: 'admin' };
    res.redirect('/?welcome=1');
  } else {
    res.redirect('/');
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

export default router;
