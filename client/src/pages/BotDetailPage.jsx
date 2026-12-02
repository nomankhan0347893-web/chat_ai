import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Upload, MessageSquare, Loader2, FileText, Send, Settings as SettingsIcon, Users } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';

export default function BotDetailPage() {
  const { id } = useParams();
  const { token } = useAuthStore();
  const [activeTab, setActiveTab] = useState('settings');
  
  const [bot, setBot] = useState(null);
  const [sources, setSources] = useState([]);
  const [leads, setLeads] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Settings State
  const [settingsForm, setSettingsForm] = useState({ name: '', instructions: '', welcome_message: '', lead_capture: false, theme_color: '#3b82f6' });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Chat State
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatting, setIsChatting] = useState(false);

  useEffect(() => {
    fetchBot();
    fetchSources();
    fetchLeads();
  }, [id, token]);

  const fetchBot = async () => {
    try {
      const res = await fetch(`http://localhost:3001/api/bots/${id}`, { headers: { 'Authorization': `Bearer ${token}` }});
      if (res.ok) {
        const data = await res.json();
        setBot(data);
        setSettingsForm({
          name: data.name,
          instructions: data.instructions,
          welcome_message: data.welcome_message,
          theme_color: data.theme_color,
          lead_capture: data.lead_capture
        });
      }
    } catch (err) {}
  };

  const fetchSources = async () => {
    try {
      const res = await fetch(`http://localhost:3001/api/bots/${id}/sources`, { headers: { 'Authorization': `Bearer ${token}` }});
      if (res.ok) setSources(await res.json());
    } catch (err) {}
  };

  const fetchLeads = async () => {
    try {
      const res = await fetch(`http://localhost:3001/api/bots/${id}/leads`, { headers: { 'Authorization': `Bearer ${token}` }});
      if (res.ok) setLeads(await res.json());
    } catch (err) {}
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      const res = await fetch(`http://localhost:3001/api/bots/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(settingsForm)
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {} finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') return setUploadError('Only PDF files supported.');
    setIsUploading(true);
    setUploadError('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch(`http://localhost:3001/api/bots/${id}/sources`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setSources([data, ...sources]);
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;
    const userMessage = { id: Date.now(), sender: 'user', content: inputMessage };
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsChatting(true);
    try {
      const res = await fetch(`http://localhost:3001/api/bots/${id}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage.content })
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', content: data.reply, sources: data.sources }]);
      } else {
        setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', content: `Error: ${data.error || 'Failed to get reply from AI.'}` }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', content: `Error: ${err.message}` }]);
    } finally {
      setIsChatting(false);
    }
  };

  const tabItem = (id, icon, label) => (
    <button 
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center space-x-3 px-5 py-4 rounded-2xl font-bold transition-all ${
        activeTab === id ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30' : 'text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-800/50 hover:shadow-sm'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  const tabContentVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.2 } }
  };

  return (
    <div className="min-h-screen animated-gradient-bg flex flex-col relative overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[30%] h-[30%] bg-blue-500/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] left-[-10%] w-[40%] h-[40%] bg-purple-500/20 rounded-full blur-[120px] pointer-events-none" />

      <header className="glass-panel sticky top-0 z-50 rounded-none border-t-0 border-l-0 border-r-0 backdrop-blur-3xl shadow-sm">
        <div className="container mx-auto px-6 py-4 flex items-center">
          <Link to="/dashboard" className="text-gray-500 hover:text-gray-900 dark:hover:text-white mr-4 transition p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div className="flex flex-col">
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">{bot ? bot.name : 'Manage Agent'}</h1>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Agent Configuration</span>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-10 flex flex-col lg:flex-row gap-8 relative z-10">
        <aside className="w-full lg:w-72 flex flex-col space-y-3">
          {tabItem('settings', <SettingsIcon className="w-5 h-5" />, 'Settings')}
          {tabItem('sources', <Upload className="w-5 h-5" />, 'Data Sources')}
          {tabItem('chat', <MessageSquare className="w-5 h-5" />, 'Test Chat')}
          {tabItem('leads', <Users className="w-5 h-5" />, 'Collected Leads')}
          {tabItem('integration', <FileText className="w-5 h-5" />, 'Integration')}
        </aside>

        <section className="flex-1 glass-panel p-0 rounded-[2.5rem] overflow-hidden flex flex-col min-h-[700px] shadow-2xl shadow-blue-900/5 relative">
          
          <>
            {activeTab === 'settings' && (
              <motion.div key="settings" variants={tabContentVariants} initial="initial" animate="animate" exit="exit" className="p-10">
                <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Agent Configuration</h2>
                <p className="text-gray-500 dark:text-gray-400 font-medium mb-8">Define how your AI acts, responds, and engages with customers.</p>
                
                <form onSubmit={handleSaveSettings} className="space-y-8">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">Agent Name</label>
                    <input type="text" value={settingsForm.name} onChange={e => setSettingsForm({...settingsForm, name: e.target.value})} className="w-full px-5 py-4 bg-white/60 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white transition font-medium" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">System Instructions</label>
                    <textarea value={settingsForm.instructions} onChange={e => setSettingsForm({...settingsForm, instructions: e.target.value})} className="w-full h-40 px-5 py-4 bg-white/60 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white resize-none transition font-medium" placeholder="E.g. You are a highly professional luxury concierge..." />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">Welcome Message</label>
                    <input type="text" value={settingsForm.welcome_message} onChange={e => setSettingsForm({...settingsForm, welcome_message: e.target.value})} className="w-full px-5 py-4 bg-white/60 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none dark:text-white transition font-medium" />
                  </div>
                  <div className="flex items-center space-x-4 glass-panel p-6 rounded-2xl">
                    <div className="flex-1">
                      <label className="text-base font-bold text-gray-900 dark:text-white block">Require Email to Chat (Lead Capture)</label>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Force users to provide an email address before the agent replies.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={settingsForm.lead_capture} onChange={e => setSettingsForm({...settingsForm, lead_capture: e.target.checked})} />
                      <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  <button type="submit" disabled={isSaving || saveSuccess} className={`w-full text-white font-bold py-4 px-6 rounded-2xl transition flex justify-center items-center text-lg shadow-lg ${saveSuccess ? 'bg-green-500 shadow-green-500/30' : 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-500/30 hover:scale-[1.01]'}`}>
                    {isSaving ? <Loader2 className="w-6 h-6 animate-spin" /> : saveSuccess ? 'Settings Saved Successfully!' : 'Save Configuration'}
                  </button>
                </form>
              </motion.div>
            )}

            {activeTab === 'sources' && (
              <motion.div key="sources" variants={tabContentVariants} initial="initial" animate="animate" exit="exit" className="p-10 flex flex-col h-full">
                <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Knowledge Base</h2>
                <p className="text-gray-500 dark:text-gray-400 font-medium mb-8">Upload documents to expand your AI's brain.</p>
                
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-[2rem] p-12 text-center hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors relative bg-white/40 dark:bg-gray-900/40">
                  <input type="file" accept=".pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileUpload} disabled={isUploading} />
                  {isUploading ? (
                    <div className="flex flex-col items-center">
                      <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                      <p className="dark:text-white font-bold text-lg">Extracting & embedding knowledge...</p>
                    </div>
                  ) : (
                    <>
                      <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Upload className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                      </div>
                      <h3 className="text-xl font-bold dark:text-white mb-2">Upload a PDF</h3>
                      <p className="text-gray-500 dark:text-gray-400 font-medium">Drag & drop or click to browse</p>
                    </>
                  )}
                </div>
                {uploadError && <div className="mt-6 p-4 bg-red-500/10 border border-red-500/50 text-red-600 dark:text-red-400 rounded-2xl text-sm font-bold">{uploadError}</div>}
                
                <div className="mt-10 space-y-4 overflow-y-auto flex-1">
                  {sources.map((source, idx) => (
                    <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} transition={{delay: idx * 0.05}} key={source.id} className="flex items-center p-5 glass-panel rounded-2xl">
                      <div className="w-10 h-10 bg-red-100 dark:bg-red-500/20 rounded-xl flex items-center justify-center mr-4">
                        <FileText className="w-5 h-5 text-red-600 dark:text-red-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{source.filename_or_url}</p>
                        <p className="text-xs text-gray-500 font-medium mt-1">Parsed successfully</p>
                      </div>
                      <span className="px-4 py-1.5 bg-green-500/10 text-green-700 dark:text-green-400 text-xs font-bold rounded-full uppercase tracking-wider">{source.status}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'chat' && (
              <motion.div key="chat" variants={tabContentVariants} initial="initial" animate="animate" exit="exit" className="flex flex-col h-full bg-white/30 dark:bg-gray-900/30">
                <div className="p-6 border-b border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 backdrop-blur-md">
                   <h2 className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center">
                     <MessageSquare className="w-5 h-5 mr-2 text-blue-500" />
                     Live Simulator
                   </h2>
                </div>
                <div className="flex-1 p-6 overflow-y-auto space-y-6">
                  {messages.length === 0 && (
                    <div className="text-center mt-32 text-gray-400 dark:text-gray-600">
                      <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                        <MessageSquare className="w-10 h-10 opacity-50" />
                      </div>
                      <p className="font-bold text-lg text-gray-500">Test your AI here</p>
                      <p className="text-sm mt-2 font-medium">It will answer based on your uploaded documents.</p>
                    </div>
                  )}
                  {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-5 rounded-3xl ${msg.sender === 'user' ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-sm shadow-[0_10px_20px_-10px_rgba(37,99,235,0.6)]' : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-bl-sm text-gray-800 dark:text-gray-100 shadow-md'}`}>
                        <p className="text-[15px] leading-relaxed whitespace-pre-wrap font-medium">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                  {isChatting && (
                    <div className="flex justify-start">
                      <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-5 rounded-3xl rounded-bl-sm flex space-x-2 shadow-md">
                        <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce" />
                        <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay:'0.15s'}} />
                        <div className="w-2.5 h-2.5 bg-purple-500 rounded-full animate-bounce" style={{animationDelay:'0.3s'}} />
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-6 bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl border-t border-gray-200 dark:border-gray-800">
                  <form onSubmit={handleSendMessage} className="flex space-x-3">
                    <input type="text" placeholder="Type a message..." value={inputMessage} onChange={e => setInputMessage(e.target.value)} disabled={isChatting} className="flex-1 px-6 py-4 bg-white dark:bg-gray-800 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white shadow-inner font-medium transition" />
                    <button type="submit" disabled={isChatting || !inputMessage.trim()} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4 rounded-2xl font-bold shadow-lg shadow-blue-500/30 hover:scale-105 transition flex items-center justify-center disabled:opacity-50 disabled:hover:scale-100">
                      <Send className="w-6 h-6" />
                    </button>
                  </form>
                </div>
              </motion.div>
            )}

            {activeTab === 'leads' && (
              <motion.div key="leads" variants={tabContentVariants} initial="initial" animate="animate" exit="exit" className="p-10 h-full flex flex-col">
                <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Collected Leads</h2>
                <p className="text-gray-500 dark:text-gray-400 font-medium mb-8">Emails captured from users chatting with this agent.</p>
                {leads.length === 0 ? (
                  <div className="text-center py-20 flex-1 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-[2rem]">
                    <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                      <Users className="w-10 h-10 text-gray-400" />
                    </div>
                    <p className="text-xl font-bold dark:text-white">No leads collected yet.</p>
                    <p className="text-gray-500 mt-2 font-medium">Make sure "Lead Capture" is enabled in Settings.</p>
                  </div>
                ) : (
                  <div className="overflow-hidden glass-panel rounded-3xl border border-gray-200 dark:border-gray-700 flex-1">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-gray-50/50 dark:bg-gray-800/50 backdrop-blur-md">
                        <tr className="border-b border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          <th className="py-5 px-6">Email Address</th>
                          <th className="py-5 px-6">Collected On</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {leads.map(lead => (
                          <tr key={lead.id} className="hover:bg-white/50 dark:hover:bg-gray-800/30 transition">
                            <td className="py-5 px-6 font-bold text-gray-900 dark:text-white">{lead.email}</td>
                            <td className="py-5 px-6 text-sm text-gray-500 font-medium">{new Date(lead.created_at).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'integration' && (
              <motion.div key="integration" variants={tabContentVariants} initial="initial" animate="animate" exit="exit" className="p-10">
                <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Embed on your Website</h2>
                <p className="text-gray-500 dark:text-gray-400 font-medium mb-8">Copy and paste this snippet just before the closing <code>&lt;/body&gt;</code> tag on your website.</p>
                
                <div className="bg-[#0d1117] border border-[#30363d] p-8 rounded-3xl font-mono text-sm overflow-x-auto shadow-2xl relative group">
                  <div className="absolute top-4 right-4 text-xs font-bold text-gray-500 uppercase tracking-widest">HTML snippet</div>
                  <pre className="text-[#c9d1d9] leading-relaxed mt-4">
                    <span className="text-[#7ee787]">&lt;script&gt;</span>{`\n  window.`}<span className="text-[#79c0ff]">SupportGenieBotId</span>{` = `}<span className="text-[#a5d6ff]">"${id}"</span>{`;\n`}<span className="text-[#7ee787]">&lt;/script&gt;</span>{`\n`}<span className="text-[#7ee787]">&lt;script</span> <span className="text-[#79c0ff]">src</span>=<span className="text-[#a5d6ff]">"http://localhost:3001/widget.js"</span><span className="text-[#7ee787]">&gt;&lt;/script&gt;</span>
                  </pre>
                </div>
              </motion.div>
            )}
          </>
        </section>
      </main>
    </div>
  );
}
