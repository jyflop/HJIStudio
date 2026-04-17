import * as React from 'react';
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { auth, db } from '../firebase';
import { signOut } from 'firebase/auth';
import { useAuth } from '../AuthContext';
import { Button } from './ui/button';
import { 
  CircleUser, 
  Menu, 
  X, 
  LogOut, 
  LayoutDashboard, 
  User, 
  ChevronDown, 
  ShieldCheck, 
  Globe, 
  Terminal, 
  Activity,
  CreditCard,
  Settings,
  HelpCircle,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export function Logo() {
  return (
    <Link to="/" className="flex items-center group transition-all duration-500 hover:scale-105">
      <div className="flex items-center -space-x-1">
        <span className="logo-h text-white">H</span>
        <span className="logo-j">J</span>
      </div>
      <div className="logo-circle">
        <div className="logo-i" />
      </div>
      <div className="ml-4 flex flex-col -space-y-1">
        <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white/90">STUDIO</span>
      </div>
    </Link>
  );
}

export default function Navbar() {
  const { user, profile, isAdmin } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const navLinks = [
    { name: 'Projects', path: '/' },
    { name: 'Studio', path: '/about' },
  ];

  return (
    <nav className={cn(
      "fixed top-0 w-full z-[100] transition-all duration-700 border-b",
      scrolled 
        ? "bg-black/90 backdrop-blur-2xl py-4 border-white/5 shadow-2xl" 
        : "bg-transparent py-8 border-transparent"
    )}>
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
        <Logo />

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-12">
          <div className="flex items-center gap-10">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path}
                className={cn(
                  "text-[11px] font-bold uppercase tracking-[0.3em] transition-all hover:text-primary",
                  location.pathname === link.path ? "text-white" : "text-slate-500"
                )}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="w-[1px] h-8 bg-white/10" />

          {user ? (
            <div className="relative">
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-4 group px-4 py-2 rounded-full border border-white/5 bg-white/[0.02] hover:bg-white/5 transition-all"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/30 group-hover:border-primary transition-colors">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-primary/20 flex items-center justify-center">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                  )}
                </div>
                <div className="hidden xl:flex flex-col items-start -space-y-1">
                  <span className="text-[9px] font-black text-white uppercase tracking-widest">{user.displayName || 'Operator'}</span>
                  <span className="text-[8px] font-bold text-slate-600 uppercase tracking-tighter">{isAdmin ? 'Admin' : 'Member'}</span>
                </div>
                <ChevronDown className={cn("w-3.5 h-3.5 text-slate-700 transition-transform", showProfileMenu && "rotate-180")} />
              </button>

              <AnimatePresence>
                {showProfileMenu && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-4 w-72 glass rounded-2xl p-4 shadow-2xl border-white/5 overflow-hidden z-[200]"
                  >
                    <div className="flex items-center gap-4 p-4 border-b border-white/5 mb-2">
                       <div className="w-12 h-12 rounded-full border-2 border-primary/20 p-0.5">
                          <img src={user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${user.displayName}`} className="w-full h-full rounded-full object-cover" alt="" />
                       </div>
                       <div className="flex flex-col">
                          <span className="text-sm font-bold text-white mb-1 uppercase tracking-tighter italic">{user.displayName}</span>
                          <span className="text-[10px] text-slate-500 font-medium truncate max-w-[140px]">{user.email}</span>
                       </div>
                    </div>

                    <div className="space-y-1">
                      {!isAdmin && (
                        <Link to="/profile" className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all text-xs font-bold uppercase tracking-widest group">
                          <User className="w-4 h-4 text-slate-700 group-hover:text-primary" />
                          Management
                        </Link>
                      )}
                      {isAdmin && (
                        <Link to="/admin" className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all text-xs font-bold uppercase tracking-widest group">
                          <LayoutDashboard className="w-4 h-4 text-slate-700 group-hover:text-accent" />
                          Command Hub
                        </Link>
                      )}
                      <button onClick={handleLogout} className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-all text-xs font-bold uppercase tracking-widest group">
                        <LogOut className="w-4 h-4 text-slate-700 group-hover:text-red-500" />
                        Disconnect
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-6">
              <Link to="/login" className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 hover:text-white transition-colors">Sign In</Link>
              <Button asChild className="btn-studio-primary h-12 px-8">
                <Link to="/register">Join the Studio</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button className="lg:hidden text-white" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
        </button>
      </div>

      {/* Mobile Navigation Mesh */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 bg-black z-[150] lg:hidden p-10 pt-40"
          >
             <div className="studio-glow" />
             <div className="space-y-12">
                {navLinks.map((link) => (
                   <Link 
                     key={link.name} 
                     to={link.path} 
                     className="block text-6xl font-display text-white uppercase italic tracking-tighter"
                   >
                     {link.name}
                   </Link>
                ))}
                
                <div className="h-[1px] bg-white/10 w-full" />
                
                {user ? (
                   <div className="space-y-8">
                      {!isAdmin && <Link to="/profile" className="block text-2xl font-bold text-slate-500 uppercase tracking-widest">Management</Link>}
                      {isAdmin && <Link to="/admin" className="block text-2xl font-bold text-primary uppercase tracking-widest">Command Hub</Link>}
                      <button onClick={handleLogout} className="block text-2xl font-bold text-red-500 uppercase tracking-widest">Disconnect</button>
                   </div>
                ) : (
                   <div className="space-y-8">
                      <Link to="/login" className="block text-4xl font-bold text-white uppercase italic tracking-tighter">Login</Link>
                      <Link to="/register" className="block text-4xl font-bold text-primary uppercase italic tracking-tighter">Sign Up</Link>
                   </div>
                )}
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
