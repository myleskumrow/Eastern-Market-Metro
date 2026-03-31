const express = require('express');
const fetch = require('node-fetch');
const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.WMATA_KEY;
const STATION = 'F06'; // Eastern Market station code

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  next();
});

app.get('/arrivals', async (req, res) => {
  try {
    const url = `https://api.wmata.com/StationPrediction.svc/json/GetPrediction/${STATION}`;
    const response = await fetch(url, { headers: { 'api_key': API_KEY } });
    const data = await response.json();
    const filtered = data.Trains.filter(t => ['BL','OR','SV'].includes(t.Line));
    res.json(filtered);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch' });
  }
});

app.get('/', async (req, res) => {
  const url = `https://api.wmata.com/StationPrediction.svc/json/GetPrediction/${STATION}`;
  const response = await fetch(url, { headers: { 'api_key': API_KEY } });
  const data = await response.json();
  const trains = data.Trains.filter(t => ['BL','OR','SV'].includes(t.Line));
  const lineColor = { BL: '#1E6FBF', OR: '#F07830', SV: '#9D9FA2' };
  const lineName = { BL: 'Blue', OR: 'Orange', SV: 'Silver' };

  const rows = trains.map(t => `
    <tr>
      <td><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${lineColor[t.Line]};margin-right:8px"></span>${lineName[t.Line]}</td>
      <td>${t.Destination}</td>
      <td style="font-weight:600">${t.Min === 'BRD' ? 'Boarding' : t.Min === 'ARR' ? 'Arriving' : t.Min + ' min'}</td>
      <td>${t.Car || '—'} cars</td>
    </tr>`).join('');

  res.send(`<!DOCTYPE html><html><head>
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Eastern Market Metro</title>
    <style>
      body { font-family: -apple-system, sans-serif; background: #000; color: #fff; margin: 0; padding: 20px; }
      h1 { font-size: 20px; font-weight: 700; margin: 0 0 4px; }
      .sub { font-size: 13px; color: #888; margin: 0 0 20px; }
      table { width: 100%; border-collapse: collapse; }
      td { padding: 12px 8px; border-bottom: 1px solid #222; font-size: 15px; }
      tr:last-child td { border-bottom: none; }
      meta[http-equiv] { }
    </style>
    <meta http-equiv="refresh" content="30">
  </head><body>
    <h1>Eastern Market</h1>
    <p class="sub">Blue · Orange · Silver &nbsp;·&nbsp; Auto-refreshes every 30s</p>
    <table>${rows}</table>
  </body></html>`);
});

app.listen(PORT, () => console.log(`Running on port ${PORT}`));
