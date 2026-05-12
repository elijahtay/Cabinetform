const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'hogcfm2024';

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Config file path
const CONFIG_FILE = path.join(__dirname, 'config.json');

// Default config
const DEFAULT_CONFIG = {
  formTitle: "FM Cabinet Log",
  formSubtitle: "Please fill in your details before taking items from the cabinet.",
  cgOptions: ["CG1", "CG2", "CG3", "CG4", "CG5", "CG6", "CG7", "CG8"],
  links: [],
  googleSheetUrl: "",
  googleScriptUrl: ""
};

function getConfig() {
  if (fs.existsSync(CONFIG_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    } catch (e) {
      return DEFAULT_CONFIG;
    }
  }
  return DEFAULT_CONFIG;
}

function saveConfig(config) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

// GET config (public — form needs it)
app.get('/api/config', (req, res) => {
  res.json(getConfig());
});

// POST update config (admin only)
app.post('/api/config', (req, res) => {
  const { password, ...configData } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Incorrect password' });
  }
  const current = getConfig();
  const updated = { ...current, ...configData };
  saveConfig(updated);
  res.json({ success: true, config: updated });
});

// POST form submission — proxy to Google Sheets script
app.post('/api/submit', async (req, res) => {
  const config = getConfig();
  if (!config.googleScriptUrl) {
    return res.status(400).json({ error: 'Google Script URL not configured. Please ask your FM admin.' });
  }

  try {
    const fetch = (await import('node-fetch')).default;
    const response = await fetch(config.googleScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body)
    });
    const text = await response.text();
    res.json({ success: true, message: text });
  } catch (err) {
    // Fallback: if node-fetch not available, redirect approach
    res.json({ 
      success: true, 
      fallback: true,
      scriptUrl: config.googleScriptUrl,
      data: req.body
    });
  }
});

// Serve admin page
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Serve main form
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`HOGC FM Form running on port ${PORT}`);
  console.log(`Admin password: ${ADMIN_PASSWORD}`);
});
