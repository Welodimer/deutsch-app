// server.js — Backend Express para app de alemão A1
// Integra com ElevenLabs (eleven_multilingual_v2) e serve o frontend estático.

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// === Configuração ElevenLabs ===
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
// Voice ID padrão (pode ser trocado via .env). Esta é uma voz multilingual padrão.
// Recomenda-se usar uma voz com bom desempenho em alemão. Ex.: "EXAVITQu4vr4xnSDxMaL" (Sarah) ou buscar no painel ElevenLabs.
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL';
const MODEL_ID = 'eleven_multilingual_v2';

// Parâmetros de qualidade de áudio (ajustáveis para pronúncia natural)
const VOICE_SETTINGS = {
  stability: 0.45,           // menor = mais expressivo; maior = mais estável
  similarity_boost: 0.85,    // alto para manter timbre natural
  style: 0.15,               // leve expressividade
  use_speaker_boost: true
};

// === Middleware ===
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// === Verificação básica ===
if (!ELEVENLABS_API_KEY) {
  console.warn('[AVISO] ELEVENLABS_API_KEY não configurada. Defina no arquivo .env');
}

// === Endpoint principal: POST /speak ===
// Recebe { text } e retorna áudio MPEG.
app.post('/speak', async (req, res) => {
  const { text, voiceId } = req.body || {};

  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return res.status(400).json({ error: 'Campo "text" é obrigatório.' });
  }

  if (!ELEVENLABS_API_KEY) {
    return res.status(500).json({ error: 'API key não configurada no servidor.' });
  }

  const selectedVoice = voiceId || VOICE_ID;
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${selectedVoice}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'xi-api-key': ELEVENLABS_API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg'
      },
      body: JSON.stringify({
        text,
        model_id: MODEL_ID,
        voice_settings: VOICE_SETTINGS
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('[ElevenLabs erro]', response.status, errorBody);
      return res.status(response.status).json({
        error: 'Falha ao gerar áudio',
        details: errorBody
      });
    }

    // Recebe o áudio e repassa ao cliente como audio/mpeg
    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = Buffer.from(arrayBuffer);

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length,
      'Cache-Control': 'no-store'
    });
    return res.send(audioBuffer);
  } catch (err) {
    console.error('[Erro servidor]', err);
    return res.status(500).json({ error: 'Erro interno', details: err.message });
  }
});

// === Healthcheck ===
app.get('/health', (_req, res) => {
  res.json({ ok: true, hasApiKey: Boolean(ELEVENLABS_API_KEY), voiceId: VOICE_ID });
});

// === Start ===
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`🎤 Voice ID atual: ${VOICE_ID}`);
});
