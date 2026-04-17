import * as React from 'react';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { ShieldCheck, Lock, ChevronLeft, Mail, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Logo } from '../components/Navbar';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Helper to verify admin status
  const checkAdminClearance = async (user: any) => {
    const adminEmails = ['henleo@hjistudio.co.za', 'jyflopkaw@gmail.com'];
    const isHardcodedAdmin = adminEmails.includes(user.email?.toLowerCase());

    const userDoc = await getDoc(doc(db, 'users', user.uid));
    const role = userDoc.data()?.role;

    if (role === 'admin' || isHardcodedAdmin) {
      toast.success('Admin access verified', {
        description: 'Welcome to the HJI Dashboard.'
      });
      navigate('/henleo-admin-portal-secure-9921');
    } else {
      await auth.signOut();
      toast.error('Access Denied', {
        description: 'You do not have administrative permissions.'
      });
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      await checkAdminClearance(user);
    } catch (error: any) {
      toast.error('Login Failed', {
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content flex items-center justify-center p-6 bg-black relative overflow-hidden">
      <div className="studio-glow" />
      
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-96 h-96 bg-primary rounded-full blur-[160px]" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent rounded-full blur-[160px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-lg z-20"
      >
        <div className="glass rounded-[2rem] p-12 md:p-16 border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
          <div className="text-center mb-16">
            <div className="flex justify-center mb-10">
               <Logo />
            </div>
            <div className="inline-flex items-center gap-3 text-primary font-bold text-[10px] uppercase tracking-[0.5em] mb-4 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
               <ShieldCheck className="w-4 h-4" />
               SECURE ACCESS
            </div>
            <h1 className="text-4xl font-display font-bold text-white tracking-tighter uppercase italic">Admin Portal</h1>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-8">
            <div className="space-y-3">
              <Label className="text-slate-500 font-bold uppercase text-[10px] tracking-widest px-1">Admin Email</Label>
              <div className="relative">
                 <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                 <Input
                   type="email"
                   placeholder="admin@hjistudio.com"
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   required
                   className="h-14 pl-12 rounded-2xl border-white/5 bg-white/5 text-white placeholder:text-slate-800 transition-all focus:border-primary/50 focus:bg-white/[0.08]"
                 />
              </div>
            </div>
            <div className="space-y-3">
              <Label className="text-slate-500 font-bold uppercase text-[10px] tracking-widest px-1">Password</Label>
              <div className="relative">
                 <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                 <Input
                   type="password"
                   placeholder="••••••••"
                   value={password}
                   onChange={(e) => setPassword(e.target.value)}
                   required
                   className="h-14 pl-12 rounded-2xl border-white/5 bg-white/5 text-white placeholder:text-slate-800 transition-all focus:border-primary/50 focus:bg-white/[0.08]"
                 />
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full h-18 bg-primary text-white hover:bg-primary/95 font-black uppercase text-xs tracking-[0.4em] rounded-full transition-all shadow-2xl shadow-primary/20 active:scale-95 group"
              disabled={loading}
            >
              {loading ? 'Authenticating...' : (
                <span className="flex items-center gap-3">
                  Enter Dashboard
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </Button>
          </form>

          <div className="mt-16 text-center space-y-8 border-t border-white/5 pt-12">
            <Link to="/" className="inline-flex items-center gap-2 text-slate-700 font-bold text-[10px] uppercase tracking-widest hover:text-white transition-colors group">
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Return Home
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
