import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';

export default function CreateBotModal({ onClose, onCreated, token }) {
  const [name, setName] = useState('');
  const [instructions, setInstructions] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('Hello! How can I help you today?');
  const [themeColor, setThemeColor] = useState('#3b82f6');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('http://localhost:3001/api/bots', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          instructions,
          welcome_message: welcomeMessage,
          theme_color: themeColor
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create bot');

      onCreated(data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Create New Bot</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-red-50 text-red-500 p-3 rounded-md text-sm">{error}</div>}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bot Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Sales Assistant"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">System Instructions</label>
            <textarea
              rows="3"
              placeholder="You are a helpful customer support bot for our company..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            ></textarea>
            <p className="text-xs text-gray-500 mt-1">Tell the bot how it should behave.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Welcome Message</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Theme Color</label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                className="w-10 h-10 rounded cursor-pointer border-0 p-0"
                value={themeColor}
                onChange={(e) => setThemeColor(e.target.value)}
              />
              <span className="text-sm text-gray-600 uppercase">{themeColor}</span>
            </div>
          </div>

          <div className="pt-4 flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition flex justify-center items-center"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Bot'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
