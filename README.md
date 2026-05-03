# ResearchMind: Multi-Agent AI Research System 🧠🚀

ResearchMind is a professional-grade, automated research platform that leverages a collaborative multi-agent AI pipeline to conduct deep-web research, synthesize professional reports, and provide real-time news insights.

Built with a modern **React + FastAPI** architecture, it uses **LangChain** and **LangGraph** to orchestrate specialized agents for searching, reading, writing, and critiquing information.

---

## ✨ Key Features

- **Autonomous Research Pipeline**: Four specialized agents (Search, Reader, Writer, Critic) work in sequence to generate a polished report.
- **AI-Powered Newsroom**: Real-time news aggregation across Technology, AI, Science, and more via GNews API.
- **Persistent Search History**: Save and revisit past research sessions powered by SQLAlchemy and SQLite.
- **Resilient AI Strategy**: Multi-model fallback system using **DeepSeek** (Primary), **Google Gemini**, and **Groq**.
- **Premium UI/UX**: Modern dark-mode interface with glassmorphism and real-time pipeline status tracking.

---

## 🛠️ Tech Stack

### **Frontend**
- **React 18** (Vite)
- **TailwindCSS** / Custom CSS Glassmorphism
- **React Router** & **Axios**

### **Backend**
- **FastAPI** (Python 3.12+)
- **LangChain** & **LangGraph**
- **SQLAlchemy** (SQLite)
- **Tavily Search API** & **BeautifulSoup4**

---

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/abdullah1208/ResearchMind.git
cd ResearchMind
```

### 2. Backend Setup
```bash
cd backend
# Create a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create a .env file with your API keys
# TAVILY_API_KEY=...
# DEEPSEEK_API_KEY=...
# GEMINI_API_KEY=...
# GROQ_API_KEY=...

# Run the server
uvicorn main:app --reload
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```

---

## 🤖 The Multi-Agent Pipeline

1. **Search Agent**: Uses Tavily API to find the most relevant, up-to-date web sources.
2. **Reader Agent**: Evaluates sources and scrapes deep content using BeautifulSoup.
3. **Writer Agent**: Synthesizes a structured report in Markdown format.
4. **Critic Agent**: Reviews the report, provides a score, and suggests improvements.

---

## 📜 License
This project is developed as part of an MCA Final Year Project. 

---

## 👨‍💻 Developer
Developed by **Abdullah**
