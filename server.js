const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'letter.json');

const DEFAULTS = {
  "phone": "+9230 92 333 121",
  "email": "info@AdeebTechHub.com",
  "website": "www.AdeebTechHub.com",
  "mapLink": "https://maps.app.goo.gl/crGNckYpvDn5Mxq68",
  "address": "Green Town Bahawalpur Pak.",
  "letterTitle": "EXPERIENCE LETTER",
  "employeeName": "Asma Iqbal",
  "company": "Adeeb Technology Hub",
  "designation": "Operations Manager",
  "joiningDate": "Oct 10, 2025",
  "endingDate": "Oct 10, 2026",
  "workMode": "Remote",
  "employmentType": "Full-time",
  "responsibilities": "Intern & Team Management, Meeting Organization & Coordination, Social Media Management, Official WhatsApp Handling, Client Communication & Follow-ups, Daily Operations Management, and ensuring smooth coordination between team members and clients.",
  "ntn": "G444818-2",
  "proprietor": "Salman Adeeb Yasin",
  "letterDate": "25-Oct-2026",
  "refNo": "ATL-0747",
  "signatoryName": "Salman Adeeb Yasin",
  "signatoryTitle": "CEO & Founder",
  "signatoryCompany": "Adeeb Technology Hub",
  "signatoryTagline": "Digital Tech Expert Software House.",
  "signatureText": "Salman Adeeb",
  "signatureColor": "#008000"
};

const LIMITS = { responsibilities: 1200 };
const COLOR_FIELDS = ['signatureColor'];

function readData() {
  try {
    const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    return Object.assign({}, DEFAULTS, raw);
  } catch (e) { return Object.assign({}, DEFAULTS); }
}
function writeData(d) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(d, null, 2));
}
function clean(input) {
  const out = Object.assign({}, DEFAULTS);
  for (const k of Object.keys(DEFAULTS)) {
    if (input[k] === undefined) continue;
    if (k === 'showQr') { out[k] = !!input[k]; continue; }
    let v = String(input[k]).slice(0, LIMITS[k] || 300);
    if (COLOR_FIELDS.includes(k) && !/^#[0-9a-fA-F]{6}$/.test(v)) v = DEFAULTS[k];
    out[k] = v;
  }
  return out;
}

app.use(express.json({ limit: '8mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/letter', (req, res) => res.json(readData()));
app.post('/api/letter', (req, res) => {
  const d = clean(req.body || {});
  if (!d.employeeName.trim()) return res.status(400).json({ error: 'Employee name is required.' });
  writeData(d);
  res.json(d);
});
app.post('/api/reset', (req, res) => { writeData(Object.assign({}, DEFAULTS)); res.json(DEFAULTS); });
app.post('/api/upload-logo', (req, res) => {
  const m = /^data:image\/(png|jpeg|webp);base64,(.+)$/.exec((req.body || {}).dataUrl || '');
  if (!m) return res.status(400).json({ error: 'Invalid image.' });
  const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
  const name = 'logo-custom.' + ext;
  fs.writeFileSync(path.join(__dirname, 'public', 'assets', name), Buffer.from(m[2], 'base64'));
  res.json({ path: 'assets/' + name });
});
app.get('/output', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/edit', (req, res) => res.sendFile(path.join(__dirname, 'public', 'edit.html')));

app.listen(PORT, () => console.log('Experience Letter Generator: http://localhost:' + PORT + '/  (edit: /edit)'));
