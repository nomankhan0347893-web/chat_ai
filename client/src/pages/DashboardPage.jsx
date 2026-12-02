import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Plus, Bot as BotIcon, Loader2, MessageSquare, Moon, Sun, BarChart } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import BotCard from '../components/BotCard';
import CreateBotModal from '../components/CreateBotModal';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const dummyData = [
  { name: 'Mon', messages: 40 },
  { name: 'Tue', messages: 30 },
  { name: 'Wed', messages: 60 },
  { name: 'Thu', messages: 45 },
  { name: 'Fri', messages: 90 },
  { name: 'Sat', messages: 120 },
  { name: 'Sun', messages: 100 },
];

export default function DashboardPage() {
  const { user, token, logout } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [metrics, setMetrics] = useState({ totalBots: 0, totalSessions: 0, humanHandoffs: 0 });

  const fetchBots = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/bots', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBots(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetrics = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/metrics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMetrics(data);
      }
    } catch (err) {}
  };

  useEffect(() => {
    fetchBots();
    fetchMetrics();
  }, [token]);

  const handleBotCreated = (newBot) => {
    setBots([...bots, newBot]);
  };

  const handleBotDeleted = (id) => {
    setBots(bots.filter(b => b.id !== id));
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0, scale: 0.95 },
    visible: { y: 0, opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 100, damping: 20 } }
  };

  return (
    <div className="min-h-screen animated-gradient-bg flex flex-col relative overflow-hidden">
      {/* Decorative background orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[30%] h-[30%] bg-blue-500/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] left-[-10%] w-[40%] h-[40%] bg-purple-500/20 rounded-full blur-[120px] pointer-events-none" />

      <nav className="glass-panel sticky top-0 z-50 rounded-none border-t-0 border-l-0 border-r-0 shadow-sm backdrop-blur-3xl">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2 text-xl font-bold dark:text-white cursor-pointer hover:opacity-80 transition">
            <BotIcon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            <span>Support<span className="gradient-text">Genie</span></span>
          </div>
          <div className="flex items-center space-x-6">
            <button onClick={toggleTheme} className="p-2 rounded-full glass-panel hover:-translate-y-0.5 hover:shadow-lg transition text-gray-800 dark:text-white border-none shadow-sm">
              {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-blue-900" />}
            </button>
            <span className="text-sm font-bold dark:text-gray-300 bg-white/40 dark:bg-gray-800/40 px-4 py-1.5 rounded-full">{user?.email}</span>
            <button 
              onClick={logout}
              className="text-gray-600 dark:text-gray-400 hover:text-red-500 flex items-center space-x-2 transition font-bold"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-10 flex-1 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4"
        >
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">Welcome back! 👋</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2 font-medium">Here's what's happening with your AI agents today.</p>
          </div>
          <div className="flex items-center space-x-4">
            <Link 
              to="/dashboard/inbox"
              className="glass-panel px-6 py-3 rounded-2xl font-bold hover:shadow-[0_8px_32px_0_rgba(31,38,135,0.15)] hover:-translate-y-0.5 transition flex items-center text-gray-800 dark:text-white"
            >
              <MessageSquare className="w-5 h-5 mr-2 text-indigo-500" />
              Inbox
            </Link>
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-700 transition flex items-center shadow-lg shadow-blue-500/30 hover:-translate-y-0.5"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Agent
            </button>
          </div>
        </motion.div>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2 glass-panel rounded-[2rem] p-8 flex flex-col h-[350px]">
            <h3 className="text-xl font-bold mb-6 dark:text-white flex items-center"><BarChart className="w-5 h-5 mr-2 text-blue-500"/> Engagement Overview</h3>
            <div className="flex-1 w-full h-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dummyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <YAxis axisLine={false} tickLine={false} stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: theme === 'dark' ? 'rgba(31, 41, 55, 0.9)' : 'rgba(255, 255, 255, 0.9)',
                      borderRadius: '16px',
                      border: '1px solid rgba(255,255,255,0.1)',
                      backdropFilter: 'blur(10px)',
                      boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.2)'
                    }} 
                  />
                  <Line type="monotone" dataKey="messages" stroke="url(#colorUv)" strokeWidth={4} dot={{ r: 6, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
                  <defs>
                    <linearGradient id="colorUv" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={1}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={1}/>
                    </linearGradient>
                  </defs>
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <div className="flex flex-col gap-6">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} whileHover={{ scale: 1.02 }} className="glass-panel p-6 rounded-3xl flex items-center space-x-5 flex-1 relative overflow-hidden group">
              <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all duration-500"></div>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                <BotIcon className="w-7 h-7" />
              </div>
              <div className="relative z-10">
                <p className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Agents</p>
                <h3 className="text-4xl font-extrabold dark:text-white mt-1">{metrics.totalBots}</h3>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} whileHover={{ scale: 1.02 }} className="glass-panel p-6 rounded-3xl flex items-center space-x-5 flex-1 relative overflow-hidden group">
              <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all duration-500"></div>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                <MessageSquare className="w-7 h-7" />
              </div>
              <div className="relative z-10">
                <p className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Chats</p>
                <h3 className="text-4xl font-extrabold dark:text-white mt-1">{metrics.totalSessions}</h3>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} whileHover={{ scale: 1.02 }} className="glass-panel p-6 rounded-3xl flex items-center space-x-5 flex-1 relative overflow-hidden group">
              <div className="absolute right-[-20%] top-[-20%] w-32 h-32 bg-orange-500/10 rounded-full blur-2xl group-hover:bg-orange-500/20 transition-all duration-500"></div>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/30">
                <LogOut className="w-7 h-7" />
              </div>
              <div className="relative z-10">
                <p className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Handoffs</p>
                <h3 className="text-4xl font-extrabold dark:text-white mt-1">{metrics.humanHandoffs}</h3>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-extrabold dark:text-white tracking-tight">Active Agents</h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-32">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
          </div>
        ) : bots.length === 0 ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-24 glass-panel rounded-[2rem] border-dashed border-2 border-gray-300 dark:border-gray-700 bg-white/20 dark:bg-gray-900/20">
            <div className="w-20 h-20 bg-blue-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <BotIcon className="w-10 h-10 text-blue-500" />
            </div>
            <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-2">No agents deployed</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm mx-auto font-medium">Create your first AI support assistant and train it on your custom data in seconds.</p>
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-blue-500/30 hover:-translate-y-1 transition text-lg inline-flex items-center"
            >
              <Plus className="w-5 h-5 mr-2" /> Create First Agent
            </button>
          </motion.div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8"
          >
            {bots.map(bot => (
              <motion.div key={bot.id} variants={itemVariants}>
                <BotCard 
                  bot={bot} 
                  onDelete={handleBotDeleted} 
                  token={token}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>

      {isCreateModalOpen && (
        <CreateBotModal 
          onClose={() => setIsCreateModalOpen(false)} 
          onCreated={handleBotCreated}
          token={token}
        />
      )}
    </div>
  );
}
