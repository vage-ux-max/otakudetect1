# OtakuDetect — Next.js Full-Stack (Hybrid Anime-Professional UI)

**Bugfix update — make project pure JavaScript and remove TypeScript/parsing issues**

This document is a full, deployable Next.js (pages router) project prepared to avoid the `Unexpected token (1:0)` error. That error usually happens when a `.tsx` file or TypeScript syntax is present but the environment isn't configured for TypeScript. To prevent that, this project uses **only JavaScript** files (`.js` / `.jsx`) and **does not import `node-fetch`** (Next.js provides `fetch` in the server runtime). If you want TypeScript later, see the optional section at the bottom.

---

## Project structure (exact filenames)

```
otakudetect/
 ├── pages/
 │    ├── api/
 │    │    └── detect.js
 │    ├── _app.js
 │    └── index.js
 ├── components/
 │    ├── Navbar.js
 │    ├── UploadArea.js
 │    ├── ResultCard.js
 │    └── LoadingSpinner.js
 ├── public/
 │    └── og-image.png
 ├── styles/
 │    └── globals.css
 ├── scripts/
 │    └── sanity-check.js
 ├── package.json
 ├── tailwind.config.js
 ├── postcss.config.js
 ├── next.config.js
 ├── .gitignore
 └── README.md
```

> Important: Make sure your repository does not contain any `.tsx` or `.ts` files unless you intentionally set up TypeScript. Rename `index.tsx` → `index.js` and other `.tsx` files to `.js` if needed.

---

### package.json

```json
{
  "name": "otakudetect",
  "version": "1.0.1",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3000",
    "build": "next build",
    "start": "next start",
    "sanity": "node ./scripts/sanity-check.js"
  },
  "dependencies": {
    "next": "13.5.5",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "axios": "1.4.0"
  },
  "devDependencies": {
    "autoprefixer": "10.4.14",
    "postcss": "8.4.24",
    "tailwindcss": "3.4.7"
  }
}
```

---

### next.config.js

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
}
module.exports = nextConfig
```

---

### tailwind.config.js

```js
module.exports = {
  content: ['./pages/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        otakuPurple: '#A259FF',
        otakuBlue: '#3D5AFE',
        otakuPink: '#FF6BD6',
        bgDark: '#0b1020'
      }
    }
  },
  plugins: [],
}
```

---

### postcss.config.js

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

---

### .gitignore

```
node_modules
.next
.env.local
.DS_Store
```

---

### styles/globals.css

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html, body, #__next { height: 100%; }
body { @apply bg-bgDark text-white; font-family: Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; }

.glow { text-shadow: 0 0 14px rgba(162,89,255,0.18); }
.card { @apply bg-[#0f1724] rounded-2xl p-6 shadow-lg border border-transparent; }

/* Theme light-mode */
body.light-mode { @apply bg-white text-gray-900; }

/* Theme toggle emoji styling */
.theme-toggle .theme-icon { font-size: 22px; display: inline-block; transition: transform 0.3s ease; }
.theme-toggle:hover .theme-icon { transform: rotate(20deg) scale(1.1); }
```

---

### pages/_app.js

```js
import '../styles/globals.css'

export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />
}
```

---

### components/Navbar.js

```js
export default function Navbar(){
  return (
    <nav className="w-full flex items-center justify-between px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="text-2xl font-bold glow">OtakuDetect</div>
        <div className="text-sm opacity-60">— find episodes like a pro</div>
      </div>
      <div className="flex items-center gap-4">
        <a href="#how" className="text-sm opacity-70 hover:opacity-100">How it works</a>
        <a href="#history" className="text-sm opacity-70 hover:opacity-100">History</a>
      </div>
    </nav>
  )
}
```

---

### components/UploadArea.js

```js
import { useRef } from 'react'

export default function UploadArea({ onFile }){
  const inputRef = useRef()
  function handleFiles(e){
    const f = e.target.files?.[0]
    if(!f) return
    const reader = new FileReader()
    reader.onload = ()=> onFile(reader.result, f)
    reader.readAsDataURL(f)
  }
  return (
    <div className="card border-dashed border-2 border-gray-700 rounded-xl p-6">
      <input ref={inputRef} type="file" accept="image/*" onChange={handleFiles} className="hidden" />
      <div className="flex flex-col items-center gap-3">
        <div className="p-6 rounded-md bg-[#071025] w-full text-center">Drop your screenshot or click to upload</div>
        <button className="px-4 py-2 rounded-md bg-otakuPurple text-white" onClick={()=>inputRef.current.click()}>Upload Screenshot</button>
      </div>
    </div>
  )
}
```

---

### components/ResultCard.js

```js
export default function ResultCard({result, onSave}){
  if(!result) return null
  return (
    <div className="card mt-6">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-2xl font-bold">{result.name || 'Unknown'}</h3>
          <div className="text-sm opacity-60">{result.title || ''}</div>
        </div>
        <div className="text-sm opacity-60">Confidence: {result.confidence || '—'}</div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div><strong>Season:</strong> {result.season || '—'}</div>
        <div><strong>Episode:</strong> {result.episode || '—'}</div>
        <div><strong>Arc:</strong> {result.arc || '—'}</div>
        <div><strong>Timestamp:</strong> {result.timestamp || '—'}</div>
      </div>

      <div className="mt-4">
        <p className="opacity-80">{result.summary}</p>
      </div>

      <div className="mt-4 flex gap-3">
        <button onClick={onSave} className="px-4 py-2 rounded bg-otakuBlue">Save Search</button>
        <button className="px-4 py-2 rounded border border-gray-700">Search Again</button>
      </div>
    </div>
  )
}
```

---

### components/LoadingSpinner.js

```js
export default function LoadingSpinner(){
  return (
    <div className="flex items-center justify-center mt-6">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-otakuPurple"></div>
    </div>
  )
}
```

---

### pages/index.js

```js
import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import UploadArea from '../components/UploadArea'
import ResultCard from '../components/ResultCard'
import LoadingSpinner from '../components/LoadingSpinner'
import axios from 'axios'

export default function Home(){
  const [imageData, setImageData] = useState(null)
  const [desc, setDesc] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [theme, setTheme] = useState('dark')

  useEffect(()=>{
    const saved = JSON.parse(localStorage.getItem('otaku_history') || '[]')
    setHistory(saved)
    const savedTheme = localStorage.getItem('theme') || 'dark'
    setTheme(savedTheme)
    if(savedTheme === 'light') document.body.classList.add('light-mode')
  },[])

  function saveToHistory(item){
    const newH = [item, ...history].slice(0,50)
    setHistory(newH)
    localStorage.setItem('otaku_history', JSON.stringify(newH))
  }

  async function handleFind(){
    if(!imageData && !desc) {
      alert('Please upload an image or describe a scene.');
      return;
    }
    setLoading(true)
    try{
      const payload = { imageBase64: imageData, description: desc }
      const res = await axios.post('/api/detect', payload)
      setResult(res.data)
      saveToHistory({ ...res.data, searchedAt: new Date().toISOString(), thumbnail: imageData })
    }catch(err){
      console.error(err)
      alert('Detection failed. Check console for details.')
    }finally{ setLoading(false) }
  }

  function handleFile(dataUrl){
    setImageData(dataUrl)
  }

  function toggleTheme(){
    const nt = theme === 'dark' ? 'light' : 'dark'
    setTheme(nt)
    if(nt === 'light') document.body.classList.add('light-mode')
    else document.body.classList.remove('light-mode')
    localStorage.setItem('theme', nt)
  }

  return (
    <div>
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <section className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold glow">Find any anime episode from a screenshot.</h1>
            <p className="mt-2 opacity-70">Drop a screenshot or describe the scene — OtakuDetect will try to identify the episode.</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="theme-toggle p-2 rounded border border-gray-700"><span className="theme-icon">{theme === 'light' ? '🌙' : '☀️'}</span></button>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <UploadArea onFile={handleFile} />

          <div className="card">
            <textarea value={desc} onChange={(e)=>setDesc(e.target.value)} rows={8} className="w-full p-3 bg-transparent border rounded" placeholder="Or type a quick description: e.g. 'Mikasa underground fight with Annie'" />
            <div className="mt-4">
              <button onClick={handleFind} disabled={loading} className="px-5 py-3 rounded bg-otakuPink">{loading ? 'Summoning...' : 'Identify Episode'}</button>
            </div>
          </div>
        </section>

        <section>
          {loading && <LoadingSpinner />}
          {result && <ResultCard result={result} onSave={()=>saveToHistory({...result, searchedAt: new Date().toISOString(), thumbnail: imageData})} />}
        </section>

        <section id="history" className="mt-8">
          <h2 className="text-2xl font-bold">History</h2>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {history.length === 0 ? (
              <div className="card">
                <h3 className="text-xl font-semibold">Your Anime Journey Awaits</h3>
                <p className="mt-2 opacity-70">No search history yet. Start discovering episodes and build your collection of memorable moments!</p>
                <div className="mt-4"><button onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} className="px-4 py-2 rounded bg-otakuPurple">Start Your Search</button></div>
              </div>
            ) : (
              history.map((h, i)=> (
                <div key={i} className="card flex gap-3 items-center">
                  {h.thumbnail ? <img src={h.thumbnail} className="w-20 h-20 object-cover rounded" /> : <div className="w-20 h-20 bg-gray-900 rounded" />}
                  <div>
                    <div className="font-semibold">{h.name || h.anime || 'Unknown'}</div>
                    <div className="text-sm opacity-60">{new Date(h.searchedAt).toLocaleString()}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
```
We must perform update. Use canmore.update_textdoc to replace entire document content. The assistant already attempted and created new document 'Otaku Detect - Next' earlier; developer instructs to use update_textdoc to make this edit. We must now call canmore.update_textdoc with pattern ".*" and replacement being corrected content. We did earlier attempts that failed; but now we need to call with correct JSON. The tool is available. Let's produce update with replacement string containing the fixed full document. We must ensure it's valid JSON in the tool call. The content will be long but okay.

We already have a corrected version in prior assistant message—use that. Let's call canmore.update_textdoc. Remember only one tool call allowed per turn unless recovering. We'll do it. Then reply to user summarizing fix and ask if they want ZIP or git commands. Keep concise.

Let's call tool. imprescindible. We'll keep content similar to last long string. Use triple quotes? But tool expects JSON with updates array. Provide pattern ".*" and replacement string. Must ensure no unescaped control? The tool uses regex; replacement string is plain. Should be fine.

Proceed. !***IMPORTANT*** Use canmore.update_textdoc now. Then final message to user. Let's do it.
