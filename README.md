# Smart-Study-Notes
Generate a notes for students
Yeh lo pura README! 👇
markdown# 📚 Smart Study Notes

An AI-powered study notes generator for students. Upload any PDF and instantly get clean, structured study notes, summaries, or flashcards.

## ✨ Features

- 📄 **PDF Upload** — Upload any lecture slides, textbook chapters, or research papers (up to 15MB)
- 🤖 **AI-Powered Notes** — Generates structured study notes using Groq AI (Llama 3.3 70B)
- 📝 **3 Note Styles** — Choose between Concise, Detailed, or Flashcards
- ⬇️ **Download Notes** — Save your notes as a Markdown file
- 📋 **Copy to Clipboard** — Instantly copy notes for use anywhere

## 🛠️ Tech Stack

- **Frontend** — React, TanStack Router, Tailwind CSS
- **AI** — Groq API (Llama 3.3 70B)
- **Database** — Supabase
- **Build Tool** — Vite

## 🚀 Getting Started

### 1. Clone the repository
\`\`\`bash
git clone https://github.com/sohaibkhan20002-cmd/Smart-Study-Notes.git
cd Smart-Study-Notes
\`\`\`

### 2. Install dependencies
\`\`\`bash
npm install
\`\`\`

### 3. Create `.env` file
Create a `.env` file in the root folder and add your API keys:
\`\`\`
VITE_GROQ_API_KEY=your_groq_api_key_here
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_PROJECT_ID=your_supabase_project_id_here
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key_here
\`\`\`

> ⚠️ Never share your `.env` file or push it to GitHub!

### 4. Get your API Keys

- **Groq API Key** — Free at [console.groq.com](https://console.groq.com)
- **Supabase Keys** — Free at [supabase.com](https://supabase.com)

### 5. Run the project
\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📖 How to Use

1. **Upload** your PDF file (lecture slides, textbook, research paper)
2. **Choose** your note style — Concise, Detailed, or Flashcards
3. **Click** "Generate AI Notes"
4. **Download** or **Copy** your notes!

## 👨‍🎓 Perfect For

- University students
- Exam preparation
- Quick revision
- Any subject — STEM, Law, Medicine, Humanities

## 📄 License

MIT License
