import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Settings, Trash2, Loader2, MessageSquare } from 'lucide-react';

export default function BotCard({ bot, onDelete, token }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this bot?')) return;
    
    setIsDeleting(true);
    try {
      const res = await fetch(`http://localhost:3001/api/bots/${bot.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        onDelete(bot.id);
      }
    } catch (err) {
      console.error(err);
      setIsDeleting(false);
    }
  };

  return (
    <div 
      onClick={() => navigate(`/dashboard/bot/${bot.id}`)}
      className="glass-panel rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-blue-500/20 transition-all duration-300 cursor-pointer group flex flex-col h-full relative"
    >
      <div 
        className="h-2 w-full" 
        style={{ backgroundColor: bot.theme_color || '#3b82f6' }}
      ></div>
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center space-x-3">
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm"
              style={{ backgroundColor: bot.theme_color || '#3b82f6' }}
            >
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white leading-tight">{bot.name}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">ID: {bot.id.substring(0,8)}...</p>
            </div>
          </div>
        </div>
        
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 line-clamp-2">
          {bot.welcome_message}
        </p>

        <div className="mt-auto flex items-center justify-end space-x-2 pt-4 border-t border-gray-100 dark:border-gray-800">
          <Link 
            to={`/dashboard/bot/${bot.id}`}
            onClick={(e) => e.stopPropagation()}
            className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 transition"
          >
            <Settings className="w-4 h-4" />
          </Link>
          <button 
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition disabled:opacity-50 z-10 relative"
          >
            {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
