# Deutsch A1 — App de Pronúncia (ElevenLabs)

App funcional de aprendizado de alemão A1, Módulo 1 (verbo **sein**), com pronúncia de alta qualidade via ElevenLabs e reconhecimento de voz via Web Speech API.

## Estrutura

```
deutsch-app/
├── server.js           # Backend Express (protege API key, chama ElevenLabs)
├── package.json
├── .env.example        # Copie para .env e preencha
└── public/
    └── index.html      # Frontend single-file
```

## Instalação

Requer **Node.js 18+** (usa `fetch` nativo).

```bash
cd deutsch-app

# 1. Inicializar (se necessário) e instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Edite .env e coloque sua ELEVENLABS_API_KEY

# 3. Rodar
npm start
```

Acesse: **http://localhost:3000**

## Configuração do ElevenLabs

1. Crie conta em https://elevenlabs.io
2. Copie sua API key (Profile → API Keys)
3. Cole em `.env` na variável `ELEVENLABS_API_KEY`
4. (Opcional) Escolha uma voice ID diferente no painel → cole em `ELEVENLABS_VOICE_ID`

Modelo usado: `eleven_multilingual_v2` (suporta alemão com qualidade quase nativa).

## Uso

- **🔊 Ouvir** — reproduz a frase em alemão com voz ElevenLabs (áudio cacheado após 1ª requisição).
- **🎤 Falar** — ativa o microfone (Chrome/Edge), compara sua fala com a frase alvo e dá feedback.
- **← / →** — navega entre as frases.

## Segurança

A API key do ElevenLabs **nunca** é exposta ao navegador. Todo chamado passa pelo backend `/speak`.

## Ajustes de qualidade de áudio

Em `server.js`, ajuste `VOICE_SETTINGS`:

| Parâmetro           | Padrão | Efeito                                              |
|---------------------|--------|-----------------------------------------------------|
| `stability`         | 0.45   | Menor = mais expressivo; Maior = mais estável       |
| `similarity_boost`  | 0.85   | Fidelidade à voz original                           |
| `style`             | 0.15   | Expressividade emocional                            |
| `use_speaker_boost` | true   | Aumenta clareza do falante                          |

## Troubleshooting

- **"API key não configurada"** → verifique o `.env` e reinicie o servidor.
- **Reconhecimento de voz não funciona** → use Chrome ou Edge (Web Speech API).
- **Áudio não toca** → abra o DevTools → Network, veja se `/speak` retornou 200.
