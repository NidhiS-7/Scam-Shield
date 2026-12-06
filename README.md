# Scam Shield

Paste a suspicious SMS, WhatsApp message, email (with headers) or link. Scam Shield scores the risk, highlights the exact words and links that triggered it, explains each red flag, and tells you what to do next. It also teaches people to spot scams through short games, and has a Gemini-powered chat assistant.

## Features

- **Check:** a rule-based detection engine that runs in the browser (nothing you paste is uploaded)
  - link analysis: raw IPs, look-alike characters, hidden `@` destinations, brand names in subdomains, one-letter misspellings, risky endings, shorteners, http
  - 20 scam-pattern rules tuned for India and global scams: KYC and OTP fraud, "digital arrest", UPI/QR tricks, fake jobs, investment bait, "Hi Mum" impersonation, tech support, courier fees
  - email header checks: From vs Reply-To, brand name vs sender domain, SPF/DKIM/DMARC failures
  - noisy-OR scoring with a "pressure plus a request" boost, a confidence level, and a defanged link inspector
- **Practice:** lessons, scam-or-legit rounds, red-flag hunt, link detective, branching stories and a quiz, with XP, levels, streaks and badges
- **It happened:** step-by-step recovery for five common situations
- **History:** your last 12 checks, stored only in your browser
- **Ask Shield:** a chat assistant. With a Gemini key it gives live answers using your latest check as context. Without one it falls back to an offline guide.
- Animated, cursor-reactive background that tints with the verdict (respects reduced-motion)

## Project layout

```
server.py          Python standard-library server: static files, /api/chat (Gemini proxy), /api/status, /healthz
public/
  index.html       page shell
  styles.css       styles (light and dark)
  app.js           detection engine, Check view, history, recovery playbook, background, chat
  learn.js         Practice hub: lessons, games, XP and badges
render.yaml        Render Blueprint
requirements.txt   empty on purpose (no dependencies)
.env.example       environment variables
```

## Run locally

```bash
export GEMINI_API_KEY="your-key"     # Windows (cmd): set GEMINI_API_KEY=your-key
python server.py
# open http://localhost:8000
```

Get a free key from Google AI Studio. Without a key everything works except live chat answers.

## Deploy on Render

1. Create a new GitHub repository and push this folder's contents to it (the repo root must contain `server.py` and `render.yaml`).
2. On render.com choose **New, Blueprint**, select the repo, and approve. (Or choose **New, Web Service** and use build command `pip install -r requirements.txt` and start command `python server.py`.)
3. When prompted, set **GEMINI_API_KEY** to your key. You can also add or change it later under **Environment**.
4. Deploy. Render sets `PORT` for you, and `/healthz` is used as the health check.

On Render's free plan the service sleeps after inactivity, so the first request after a break can take about a minute.

## Environment variables

| Name | Required | Default | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | for live chat | none | Google AI Studio key. Stays on the server and never reaches the browser |
| `GEMINI_MODEL` | no | `gemini-2.5-flash` | Any Gemini model that supports `generateContent` |
| `PORT` | no | `8000` | Set by Render |
| `HOST` | no | `0.0.0.0` | Bind address |

## API

- `GET /api/status` returns `{"gemini": true|false, "model": "..."}`
- `POST /api/chat` takes `{"messages": [{"role": "user"|"model", "text": "..."}], "context": "optional scan summary"}` and returns `{"reply": "..."}`. It is limited to 20 requests a minute per IP, 10 history messages, and 1,000 characters per message.

## Safety notes

- The detector is pattern-based. It can miss new scams and can flag genuine messages, and the interface says so. When money or identity is involved, verify through an official app or number.
- The chat assistant is instructed never to ask for OTPs or passwords and not to help create scams.
- Responses carry a Content-Security-Policy, `nosniff` and a no-referrer policy. Static files are served only from `public/`.

## Customising

- Add or tune scam patterns in the `RULES` array at the top of `public/app.js` (category, weight, title, explanation, regex).
- Add trusted brands in `BRANDS`. Add lessons, scenarios, links and questions in the arrays at the top of each section in `public/learn.js`.

MIT licensed.
