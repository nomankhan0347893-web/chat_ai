import { Link } from 'react-router-dom';
import { Bot, Zap, Shield, BarChart, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LandingPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100, damping: 20 } }
  };

  return (
    <div className="min-h-screen animated-gradient-bg overflow-hidden relative">
      {/* Decorative Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/20 rounded-full blur-[120px] mix-blend-multiply dark:mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/20 rounded-full blur-[120px] mix-blend-multiply dark:mix-blend-screen pointer-events-none" />

      {/* Navigation */}
      <nav className="relative z-10 container mx-auto px-6 py-6 flex justify-between items-center">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center space-x-2 text-2xl font-bold dark:text-white">
          <Bot className="w-10 h-10 text-blue-600 dark:text-blue-400" />
          <span>Support<span className="gradient-text">Genie</span></span>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-x-6 flex items-center">
          <Link to="/login" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-bold transition">Log in</Link>
          <Link to="/register" className="glass-panel px-6 py-3 rounded-full font-bold hover:shadow-[0_8px_32px_0_rgba(31,38,135,0.2)] transition text-gray-900 dark:text-white hover:-translate-y-1 inline-flex items-center">
            Get Started <ChevronRight className="w-4 h-4 ml-1" />
          </Link>
        </motion.div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 container mx-auto px-6 pt-24 pb-32 text-center flex flex-col items-center">
        <motion.div 
          variants={containerVariants} initial="hidden" animate="visible"
          className="max-w-4xl mx-auto"
        >
          <motion.div variants={itemVariants} className="inline-block mb-6 px-4 py-1.5 rounded-full glass-panel text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
            The Next Generation of AI Support
          </motion.div>
          <motion.h1 variants={itemVariants} className="text-6xl md:text-7xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight mb-8">
            Build a <span className="gradient-text">luxury AI chatbot</span><br className="hidden md:block"/> for your brand in minutes.
          </motion.h1>
          <motion.p variants={itemVariants} className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            Upload your documents. Train a custom AI. Embed it beautifully on your site. Capture leads automatically with Gemini 2.0.
          </motion.p>
          <motion.div variants={itemVariants} className="flex justify-center space-x-6">
            <Link to="/register" className="bg-blue-600 text-white px-10 py-4 rounded-full text-lg font-bold hover:bg-blue-700 transition shadow-[0_10px_40px_-10px_rgba(37,99,235,0.7)] hover:-translate-y-1">
              Start Building Free
            </Link>
          </motion.div>
        </motion.div>

        {/* Floating UI Mockup */}
        <motion.div 
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 50, delay: 0.6 }}
          className="mt-20 w-full max-w-5xl animate-float relative z-20"
        >
          <div className="glass-panel p-4 rounded-[2.5rem] border-[8px] border-white/20 dark:border-white/10 shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-purple-500/10 mix-blend-overlay"></div>
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-3xl rounded-[2rem] p-8 aspect-video flex items-center justify-center relative z-10 border border-white/40 dark:border-white/10">
               <div className="flex flex-col items-center justify-center space-y-6">
                 <Bot className="w-24 h-24 text-blue-500 drop-shadow-2xl" />
                 <h2 className="text-3xl font-bold dark:text-white">Experience Premium AI</h2>
                 <div className="flex gap-4">
                   <div className="h-4 w-32 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse"></div>
                   <div className="h-4 w-48 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse delay-75"></div>
                 </div>
               </div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Features */}
      <section className="relative z-10 py-32">
        <div className="container mx-auto px-6">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="grid md:grid-cols-3 gap-8"
          >
            {[
              { icon: Zap, title: "Instant Setup", desc: "Upload PDFs or paste URLs. We magically train a custom AI specifically for your data." },
              { icon: Shield, title: "Human Handoff", desc: "Jump into any conversation seamlessly when your premium clients require human touch." },
              { icon: BarChart, title: "Rich Analytics", desc: "Gain deep insights into user queries to refine your knowledge base continuously." }
            ].map((feat, i) => (
              <motion.div 
                key={i}
                variants={itemVariants}
                whileHover={{ scale: 1.05, rotateY: 5, rotateX: 5 }}
                style={{ perspective: 1000 }}
                className="glass-panel p-10 cursor-pointer"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mb-6 border border-white/20 dark:border-white/10">
                  <feat.icon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-2xl font-bold mb-4 dark:text-white">{feat.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">{feat.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
