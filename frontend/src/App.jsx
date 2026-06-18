import React, { useState, useEffect } from 'react';
import { setErrorMap } from 'zod/v3';

function App(){

  const [token, setToken] = useState(localStorage.getItem('token') || "");
  const [username, setUsername] = useState(localStorage.getItem('username') || "");
  const [authMode, setAuthMode] = useState("login");

  const [inputUser, setInputUser] = useState("");
  const [inputPass, setInputPass] = useState("");
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");

  const [posts, setPosts] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  //fetch the posts from backend to load on page
  useEffect(() => {
    fetch('http://localhost:3000/api/posts')
      .then(res => res.json())
      .then(data => setPosts(data))
      .catch(err => console.error(err));
  }, []);

  //hadle user registration and login
  const handleAuth = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    const endpoint = authMode === "login" ? "login" : "register";

    try {
      const response = await fetch(`http://localhost:3000/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json'},
        body: JSON.stringify({ username: inputUser, password: inputPass })
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Something went wrong!");

      if (authMode === "login") {
        //save token to browser
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.username);
        setToken(data.token);
        setUsername(data.username);
        setInputUser("");
        setInputPass("");
      } else {
        setSuccessMsg("Account Created! Go ahead and log in");
        setAuthMode("login");
        setInputUser("");
        setInputPasss("");
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  //create a new post
  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!postTitle || !postContent) return;
    setErrorMsg("");

    try {
      const response = await fetch('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify({ title: postTitle, content: postContent, author: username})
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Failed to Post!");

      setPosts([data, ...posts]); //screen update
      setPostTitle("");
      setPostContent("");
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  //Logout
  const handleLogout = () => {
    localStorage.clear();
    setToken("");
    setUsername("");
  };


  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* GLOBAL STARTUP NAVIGATION */}
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800/60 sticky top-0 z-50 px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <span className="text-white font-black text-lg">💡</span>
          </div>
          <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Scribe<span className="text-indigo-400 font-light">OS</span>
          </h1>
        </div>
        
        {token ? (
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2.5 bg-slate-800/80 border border-slate-700/50 px-4 py-2 rounded-xl shadow-xs">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className="text-xs font-semibold text-slate-300">@{username}</span>
            </div>
            <button onClick={handleLogout} className="text-xs font-bold text-slate-400 hover:text-rose-400 transition-colors cursor-pointer">
              Sign Out
            </button>
          </div>
        ) : (
          <div className="text-xs font-semibold tracking-wider text-indigo-400 uppercase bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20">
            Secure Terminal Mode
          </div>
        )}
      </header>

      {/* DASHBOARD GRID LAYER */}
      <main className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* SIDE PANEL: AUTHENTICATION / WORKSPACE PORTAL */}
        <div className="lg:col-span-1">
          {!token ? (
            <div className="bg-slate-800/40 border border-slate-800 p-8 rounded-3xl shadow-xl shadow-black/20 backdrop-blur-xs">
              <h2 className="text-2xl font-extrabold text-white tracking-tight mb-2 capitalize">{authMode} Portal</h2>
              <p className="text-slate-400 text-xs mb-6">Enter credentials to interface with the decentralized database.</p>
              
              {errorMsg && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3.5 rounded-xl text-xs font-medium mb-4">
                  ⚠️ {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl text-xs font-medium mb-4">
                  ✨ {successMsg}
                </div>
              )}
              
              <form onSubmit={handleAuth} className="flex flex-col gap-4">
                <input type="text" placeholder="Username" value={inputUser} onChange={e => setInputUser(e.target.value)} className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors" required />
                <input type="password" placeholder="Password" value={inputPass} onChange={e => setInputPass(e.target.value)} className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors" required />
                <button type="submit" className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 rounded-xl text-sm transition-all duration-200 cursor-pointer shadow-lg shadow-indigo-500/10 active:scale-[0.98] capitalize">
                  Execute {authMode}
                </button>
              </form>

              <div className="mt-6 text-center">
                <button onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setErrorMsg(""); setSuccessMsg(""); }} className="text-xs text-slate-400 hover:text-indigo-400 font-medium transition-colors cursor-pointer">
                  {authMode === "login" ? "Create a credentials pipeline →" : "Access existing identity pipeline →"}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-800/40 border border-slate-800 p-8 rounded-3xl shadow-xl shadow-black/20 backdrop-blur-xs sticky top-28">
              <h2 className="text-2xl font-extrabold text-white tracking-tight mb-1">Compose Story</h2>
              <p className="text-slate-400 text-xs mb-6">Broadcast your telemetry stream to the global feed.</p>
              
              {errorMsg && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3.5 rounded-xl text-xs font-medium mb-4">
                  Validation Lockout: {errorMsg}
                </div>
              )}

              <form onSubmit={handleCreatePost} className="flex flex-col gap-4">
                <input type="text" placeholder="Stunning headline..." value={postTitle} onChange={e => setPostTitle(e.target.value)} className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-bold transition-colors" required />
                <textarea rows="6" placeholder="Write your technical analysis or thought leadership stream here..." value={postContent} onChange={e => setPostContent(e.target.value)} className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed transition-colors" required></textarea>
                <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold py-3 rounded-xl text-sm transition-all duration-200 cursor-pointer shadow-lg shadow-emerald-500/10 active:scale-[0.98]">
                  Publish Nodes 🚀
                </button>
              </form>
            </div>
          )}
        </div>

        {/* FEED PANEL: MODERN BLOG DISCOVERY TIMELINE */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-3">
              Global Stream 
              <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs px-2.5 py-0.5 rounded-full font-black">
                {posts.length} Active
              </span>
            </h2>
            <span className="text-xs text-slate-500 font-mono">Realtime Ledger</span>
          </div>
          
          {posts.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-slate-800 rounded-3xl bg-slate-900/40">
              <span className="text-3xl block mb-3">📡</span>
              <p className="text-slate-500 text-sm font-medium">No telemetry nodes found. Establish the first database stream.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {posts.map(post => (
                <article key={post._id} className="bg-slate-800/20 border border-slate-800/80 p-7 rounded-2xl hover:border-slate-700 transition-all duration-200 group flex flex-col gap-4 shadow-xs">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-md bg-indigo-500/10 text-indigo-400 font-bold text-[10px] flex items-center justify-center border border-indigo-500/20">
                        👤
                      </div>
                      <span className="text-xs font-semibold text-indigo-400 tracking-wide">
                        @{post.author}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 font-mono">
                      {new Date(post.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                    </span>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <h3 className="text-lg font-extrabold text-white tracking-tight group-hover:text-indigo-400 transition-colors leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-slate-400 text-sm whitespace-pre-line leading-relaxed">
                      {post.content}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;