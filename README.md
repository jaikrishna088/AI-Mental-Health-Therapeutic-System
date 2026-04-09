# 🌿 Calm — Mental Wellness Platform

A calm, caring, and fully accessible mental health support web application for **every generation** — grandparents, parents, and grandchildren.

---

## 📁 Project Structure

```
calm-app/
├── index.html       → Landing page (hero, features, testimonials, CTA)
├── login.html       → Sign-in page with form validation
├── dashboard.html   → User dashboard with mood tracker & breathing exercise
├── chatbot.html     → AI-powered chat interface
├── resources.html   → Wellness resources, techniques & helplines
├── style.css        → All styling (light green theme, accessible, responsive)
├── script.js        → All JavaScript logic (chatbot engine, mood tracker, etc.)
└── responses.json   → 500+ predefined therapeutic Q&A pairs (no API needed)
```

---

## ✨ Features

- 💬 **Chatbot** — Keyword-based matching from 500+ therapeutic responses (CBT/DBT)
- 🌡️ **Mood Tracker** — Daily check-in with 5 mood options, saved to localStorage
- 🧘 **Breathing Exercise** — Guided interactive box breathing on the dashboard
- 🚨 **Crisis Support** — One-tap emergency helpline overlay on every page
- 📚 **Wellness Resources** — Grounding, sleep, self-care, journaling guides
- 🔐 **Login System** — Demo auth with localStorage (no backend needed)
- 🌿 **Light Green Theme** — Calming, large fonts, high contrast, accessible design
- 📱 **Fully Responsive** — Works on mobile, tablet, and desktop

---

## 🚀 How to Run

**No server, no setup, no dependencies.** Just open in a browser:

1. Double-click `index.html`  
   **or** right-click → `Open with` → your browser
2. Navigate between pages using the top navigation bar
3. Open `chatbot.html` directly to start chatting immediately

---

## 🤖 Chatbot — How It Works

The chatbot uses **zero external APIs**. Everything runs locally:

1. On page load, `script.js` fetches `responses.json`
2. When you type, the message is normalized (lowercase, trimmed)
3. Each word is scored against all 500+ question entries
4. The highest-scoring answer is displayed
5. If no match is found (score < 2), a warm fallback reply is shown
6. **Crisis keywords** (e.g. "want to die", "suicidal") trigger the crisis overlay immediately

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary Green | `#2E9E6B` |
| Light Accent | `#A8E6CF` / `#D4F5E9` |
| Background | `#F4FBF8` |
| Font | Plus Jakarta Sans (Google Fonts) |
| Min Font Size | 15px (`--fs-sm`) |
| Border Radius | `10px` – `32px` |

---

## 🆘 Crisis Helplines (India)

| Service | Number | Hours |
|---------|--------|-------|
| iCall | 9152987821 | Mon–Sat 8am–10pm |
| Vandrevala Foundation | 1860-2662-345 | 24/7 |
| Emergency | 112 | Always |

---

## ⚠️ Disclaimer

Calm is a **supportive tool only** — not a substitute for professional therapy or medical advice. If you are in crisis, please contact a helpline immediately.

---

## 🛠️ Tech Stack

- **HTML5** — Semantic, accessible markup
- **CSS3** — Vanilla CSS with design tokens, animations, responsive grid
- **JavaScript (ES6+)** — No frameworks, no dependencies
- **responses.json** — 500+ built-in Q&A pairs for the chatbot

---

*Made with 💚 in India · Hackathon 2026*
