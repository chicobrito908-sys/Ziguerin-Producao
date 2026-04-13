import { useAuth } from '../contexts/AuthContext';
import { LogIn } from 'lucide-react';
import { motion } from 'motion/react';
import { Logo } from './ui/Logo';

export default function Login() {
  const { signInWithGoogle } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-800 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center"
      >
        <div className="flex justify-center mb-6">
          <div className="p-1 rounded-3xl">
            <Logo className="w-20 h-20" />
          </div>
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Ziguerin</h1>
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-8">Gestor de Plantões</p>
        <p className="text-gray-600 mb-8">
          A solução definitiva para gerenciar seus plantões e serviços extras. 
          Organize múltiplos locais, calcule ganhos automaticamente e gere relatórios profissionais em segundos.
        </p>

        <button
          onClick={signInWithGoogle}
          className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 text-gray-700 font-semibold py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          Entrar com Google
        </button>
      </motion.div>
    </div>
  );
}
