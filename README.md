<div align="center">
  <img src="public/logo.png" alt="Proti-Lipi Logo" width="250" />
</div>

<h1 align="center">Proti-Lipi (প্রতি-লিপি)</h1>

<p align="center">
  <strong>The Ultimate Digital Companion for Bengali Writers & Authors ✍️</strong>
</p>

## 📖 Introduction
**Proti-Lipi** is a modern, AI-powered Progressive Web App (PWA) designed exclusively for Bengali authors, poets, and storytellers. For many traditional writers, the primary barrier to publishing digitally is the challenge of typing in Bengali and digitizing handwritten notebooks. 

Proti-Lipi bridges this gap by offering a stunning, frictionless environment to **scan handwritten pages via AI OCR**, seamlessly transliterate English into phonetical Bengali, use voice typing, and edit seamlessly in a beautiful glassmorphic UI.

---

## ✨ Key Features & Functionalities

### 1. 📷 Intelligent Multi-Page OCR Scanner
Turn your physical notebooks into digital text instantly.
- **Handwriting Recognition**: Powered by Google's Gemini 1.5 Flash AI, it interprets cursive and complex Bengali handwriting flawlessly without missing structure.
- **Camera & File Flexibility**: On mobile devices, easily choose between snapping a live photo or uploading existing images and **scanned PDFs**.
- **Multi-page Smart Compilation**: Scan an entire chapter page by page, and Proti-Lipi automatically compiles them into a single, cohesive document.

### 2. ⌨️ Effortless Bengali Typing Ecosystem
We offer four distinct ways to type, catering to every generation of authors:
- **Smart Phonetic Typing (Desktop)**: Type `ami bhalo achi` and watch it instantly transform to `আমি ভালো আছি` as you hit Space. Powered by 0-latency Google Input Tools API integration.
- **On-Screen Virtual Keyboard**: A beautifully laid out, fully interactive touch Bengali keyboard embedded right into the editor.
- **Voice Typing (Dictation)**: Tap the microphone and speak naturally. Built-in `bn-BD` web speech recognition accurately types out your sentences.
- **Native Keyboard**: Mobile users automatically defer to their device's native phonetic/Gboard for seamless muscle-memory typing.

### 3. ✨ AI-Powered Bengali Spell Checker
Reviewing scanned notes or phonetic typos? One click of the "Spell Check" (বানান ঠিক করুন) button triggers Gemini AI to contextualize the document, correct grammatical/spelling errors, and offer a unified corrected version for you to accept or discard.

### 4. 🎨 Glassmorphic "Library" Dashboard
A completely unified workspace that feels as elegant as writing poetry. Real-time auto-saving protects your drafts instantly. The Library displays your works as interactive digital books with stunning hover animations, real-time word counts, and progress tracking.

### 5. 👴 "Simple Mode" (সহজ মোড) Accessibility
Understanding that many traditional authors aren't tech-savvy, Proti-Lipi features a global **Simple Mode** toggle. When activated:
- The UI language switches entirely to friendly Bengali instructions.
- Typography size is scaled up dramatically for easy reading.
- Clutter is hidden, presenting only big, obvious actions.

### 6. 📄 Professional Exports
Once a manuscript or poem is finalized, authors can export their work directly to **Word (.docx)** or **PDF (.pdf)** formats in one click, ready for publishers.

### 7. 📱 PWA Ready (Progressive Web App)
Installable straight from the browser onto Android, iOS, Windows, or macOS. It behaves, looks, and feels like a native application with offline affordances and strict device integration.

---

## 🛠️ Technology Stack
This platform is resiliently built using the modern web standard:

- **Frontend & Routing**: [Next.js 15](https://nextjs.org/) (App Router) + React 19
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (Glassmorphism, custom fluid animations) + `lucide-react` icons.
- **Database**: [Neon Serverless PostgreSQL](https://neon.tech/) managed via [Drizzle ORM](https://orm.drizzle.team/).
- **AI / OCR Layer**: `@google/genai` (Gemini API for OCR Vision & NLP Spellcheck).
- **PDF Generation**: Client-side dynamically imported `jspdf`.
- **Phonetic Engine**: Google Input Tools REST API integration.

---

## 🚀 Local Development Setup

**1. Clone the repository**
```bash
git clone https://github.com/Supercoder2005/Proti-Lipi.git
cd Proti-Lipi
```

**2. Install dependencies**
```bash
npm install
```

**3. Configure Environment Variables**
Create a `.env.local` file in the root directory:
```env
# Your Neon PostgreSQL connection string
DATABASE_URL="postgresql://user:password@hostname/dbname?sslmode=require"

# Your Google Gemini API Key
GEMINI_API_KEY="AIzaSy..."
```

**4. Push Database Schema**
Ensure your local/remote Neon database matches the Drizzle schema.
```bash
npx drizzle-kit push
```

**5. Start the Development Server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🤝 Contributing
Proti-Lipi is open to contributions that enhance the digital well-being and productivity of authors globally. If you find a bug or have an idea, feel free to open an Issue or a Pull Request!

<div align="center">
  <br />
  <i>Made with ❤️ for the Bengali Literary Community</i>
</div>
