import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, ArrowLeft, Send } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

export default function InboxPage() {
  const { token } = useAuthStore();
  const [bots, setBots] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [replyText, setReplyText] = useState('');

  // Fetch all bots, then their sessions
  useEffect(() => {
    fetchBots();
  }, [token]);

  const fetchBots = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/bots', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBots(data);
        if (data.length > 0) {
          fetchAllSessions(data);
        }
      }
    } catch (err) {}
  };

  const fetchAllSessions = async (botsList) => {
    try {
      let allSessions = [];
      for (const bot of botsList) {
        const res = await fetch(`http://localhost:3001/api/bots/${bot.id}/sessions`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          // Add bot info to each session
          data.forEach(s => s.botName = bot.name);
          allSessions = [...allSessions, ...data];
        }
      }
      // Sort by latest
      allSessions.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setSessions(allSessions);
    } catch (err) {}
  };

  // Poll for updates on the selected session
  useEffect(() => {
    let interval;
    if (selectedSession) {
      interval = setInterval(async () => {
        try {
          const res = await fetch(`http://localhost:3001/api/sessions/${selectedSession.id}/messages`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
            const msgs = await res.json();
            setSelectedSession(prev => ({ ...prev, messages: msgs }));
          }
        } catch (err) {}
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [selectedSession, token]);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedSession) return;

    const content = replyText;
    setReplyText('');

    try {
      await fetch(`http://localhost:3001/api/sessions/${selectedSession.id}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content })
      });
      // It will be fetched by polling, but we can also refetch immediately
    } catch (err) {}
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 py-4">
        <div className="container mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link to="/dashboard" className="text-gray-500 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Inbox</h1>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-8 flex gap-6 h-[calc(100vh-80px)]">
        
        {/* Sidebar */}
        <aside className="w-1/3 bg-white rounded-xl border border-gray-200 shadow-sm overflow-y-auto flex flex-col">
          <div className="p-4 border-b border-gray-200 bg-gray-50 font-bold text-gray-700">
            Active Chats ({sessions.length})
          </div>
          {sessions.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No active chats found.</div>
          ) : (
            <div className="flex-1 overflow-y-auto">
              {sessions.map(s => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSession(s)}
                  className={`w-full text-left p-4 border-b border-gray-100 hover:bg-blue-50 transition ${
                    selectedSession?.id === s.id ? 'bg-blue-50 border-l-4 border-blue-600' : 'border-l-4 border-transparent'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-gray-900">{s.botName}</span>
                    <span className="text-xs text-gray-400">
                      {new Date(s.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-0.5 text-xs rounded-full font-bold uppercase ${
                      s.status === 'human' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {s.status === 'human' ? 'Needs Human' : 'AI Handled'}
                    </span>
                    <span className="text-sm text-gray-500 truncate max-w-[150px]">
                      {s.messages[s.messages.length - 1]?.content || 'Started...'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </aside>

        {/* Chat Area */}
        <section className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
          {selectedSession ? (
            <>
              <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <div>
                  <h2 className="font-bold text-gray-900">Chat with User</h2>
                  <p className="text-xs text-gray-500">Session ID: {selectedSession.id}</p>
                </div>
                {selectedSession.status === 'human' && (
                  <span className="px-3 py-1 bg-red-100 text-red-700 font-bold rounded-full text-xs uppercase animate-pulse">
                    Live Human Mode
                  </span>
                )}
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
                {selectedSession.messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[70%] p-3 rounded-xl ${
                      msg.sender === 'user'
                        ? 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'
                        : msg.sender === 'human'
                        ? 'bg-green-600 text-white rounded-br-none'
                        : 'bg-blue-600 text-white rounded-br-none'
                    }`}>
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                      <p className="text-[10px] opacity-70 mt-1 text-right uppercase">{msg.sender}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-white border-t border-gray-200">
                <form onSubmit={handleReply} className="flex space-x-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type to reply as human..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold flex items-center hover:bg-blue-700">
                    <Send className="w-4 h-4 mr-2" /> Reply
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
              <MessageSquare className="w-16 h-16 mb-4 opacity-50" />
              <p>Select a chat session to view history or reply.</p>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
