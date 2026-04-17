import * as React from 'react';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { ShieldCheck, Mail, Lock, ChevronLeft, Key, Monitor, Terminal, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Logo } from '../components/Navbar';
import { cn } from '../lib/utils';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success('Welcome back', {
        description: 'Successfully signed in with Google.'
      });
      navigate('/');
    } catch (error: any) {
      toast.error('Sign In Failed', {
        description: error.message
      });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success('Login Successful', {
        description: 'Welcome back to HJI Studio.'
      });
      navigate('/');
    } catch (error: any) {
      toast.error('Authentication Error', {
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content flex items-center justify-center p-6 bg-black relative overflow-hidden">
      <div className="studio-glow" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg z-10"
      >
        <div className="glass shadow-2xl rounded-[2.5rem] p-12 md:p-16 border-white/5 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
          
          <div className="text-center mb-12">
            <div className="flex justify-center mb-10">
              <Logo />
            </div>
            <h1 className="text-4xl font-display font-bold text-white tracking-tighter mb-4 uppercase italic">Sign In</h1>
            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.4em]">Access your HJI Studio account</p>
          </div>

          <div className="space-y-4 mb-10">
            <button 
              onClick={handleGoogleSignIn}
              className="w-full h-14 bg-white text-black hover:bg-slate-100 rounded-full font-bold flex items-center justify-center gap-4 transition-all shadow-xl shadow-white/5 active:scale-95"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="" />
              Continue with Google
            </button>
            
            <div className="flex items-center gap-6 py-6 overflow-hidden">
               <div className="h-[1px] bg-white/5 flex-grow" />
               <span className="text-[10px] uppercase font-black tracking-widest text-slate-700">OR WITH EMAIL</span>
               <div className="h-[1px] bg-white/5 flex-grow" />
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2.5">
              <Label className="text-slate-500 font-bold uppercase text-[10px] tracking-widest px-1">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                <Input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-14 pl-12 rounded-2xl border-white/10 bg-white/5 text-white placeholder:text-slate-800 focus:border-primary/50"
                />
              </div>
            </div>
            <div className="space-y-2.5">
              <Label className="text-slate-500 font-bold uppercase text-[10px] tracking-widest px-1">Password</Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-14 pl-12 rounded-2xl border-white/10 bg-white/5 text-white placeholder:text-slate-800 focus:border-primary/50"
                />
              </div>
            </div>
            
            <Button 
              type="submit" 
              className="w-full h-16 bg-primary text-white hover:bg-primary/95 font-bold uppercase text-xs tracking-[0.2em] rounded-full shadow-[0_0_30px_rgba(192,38,211,0.2)] transition-all mt-6 active:scale-95"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In Now'}
            </Button>
          </form>

          <div className="mt-12 text-center space-y-6 border-t border-white/5 pt-10">
            <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">
              No account? <Link to="/register" className="text-primary hover:underline ml-2 font-black">Create one</Link>
            </p>
            <Link to="/" className="inline-flex items-center gap-2 text-slate-700 font-bold text-xs hover:text-white transition-colors group">
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Return Home
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
