import * as React from 'react';
import { useAuth } from '../AuthContext';
import { motion } from 'motion/react';
import { User, Mail, ShieldCheck, Calendar, LogOut, Settings, CreditCard, Box, Activity, ChevronRight, ArrowUpRight, Bell, Lock } from 'lucide-react';
import { Button } from '../components/ui/button';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../components/Navbar';

export default function Profile() {
  const { user, profile, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="main-content bg-black pt-32 pb-40 px-6">
      <div className="studio-glow" />
      
      <div className="max-w-7xl mx-auto w-full">
        {/* Profile Header */}
        <section className="grid md:grid-cols-3 gap-12 mb-20">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="md:col-span-1"
          >
            <div className="studio-card p-12 text-center space-y-8 h-full flex flex-col items-center justify-center">
              <div className="relative group">
                <div className="absolute -inset-4 bg-gradient-to-tr from-primary to-accent rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
                <div className="w-40 h-40 rounded-full overflow-hidden border-2 border-primary/20 p-1 relative z-10">
                   <img 
                    src={user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${user.displayName}`} 
                    alt="" 
                    className="w-full h-full rounded-full object-cover"
                   />
                </div>
              </div>

              <div className="space-y-3">
                <h1 className="text-4xl font-display font-bold text-white uppercase italic tracking-tighter">{user.displayName || 'Operator'}</h1>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-[9px] font-black uppercase tracking-widest">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isAdmin ? 'System Admin' : 'Studio Member'}
                </div>
              </div>

              <div className="pt-8 w-full border-t border-white/5 space-y-4">
                 <div className="flex items-center justify-between text-[10px] uppercase font-black tracking-widest text-slate-700">
                    <span>Account Active</span>
                    <span className="text-emerald-500">True</span>
                 </div>
                 <div className="flex items-center justify-between text-[10px] uppercase font-black tracking-widest text-slate-700">
                    <span>Security Tier</span>
                    <span className="text-white">Encrypted</span>
                 </div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="md:col-span-2 space-y-8"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
               <div className="studio-card p-8 group flex items-start justify-between">
                  <div className="space-y-4">
                    <h3 className="text-[10px] uppercase font-black text-slate-600 tracking-[0.4em]">Email Address</h3>
                    <p className="text-white font-bold text-lg">{user.email}</p>
                  </div>
                  <Mail className="w-5 h-5 text-slate-800" />
               </div>
               <div className="studio-card p-8 group flex items-start justify-between">
                  <div className="space-y-4">
                    <h3 className="text-[10px] uppercase font-black text-slate-600 tracking-[0.4em]">Membership Date</h3>
                    <p className="text-white font-bold text-lg">{user.metadata.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : 'N/A'}</p>
                  </div>
                  <Calendar className="w-5 h-5 text-slate-800" />
               </div>
            </div>

            <div className="studio-card p-10 space-y-10">
               <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-display text-white uppercase italic tracking-tighter">Account Management</h3>
               </div>
               
               <div className="grid gap-4">
                  {[
                    { icon: Bell, title: 'Notifications', desc: 'Manage your studio alerts and product updates.' },
                    { icon: Lock, title: 'Security', desc: 'Secure your account with multi-factor authentication.' },
                    { icon: CreditCard, title: 'Billing', desc: 'Manage your direct access purchases and billing history.' },
                  ].map((item, idx) => (
                    <button key={idx} className="w-full flex items-center justify-between p-6 rounded-2xl hover:bg-white/[0.03] border border-transparent hover:border-white/5 transition-all text-left">
                       <div className="flex items-center gap-6">
                          <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-slate-700 group-hover:text-primary transition-colors">
                             <item.icon className="w-5 h-5" />
                          </div>
                          <div className="space-y-1">
                             <h4 className="text-sm font-bold text-white uppercase tracking-widest">{item.title}</h4>
                             <p className="text-xs text-slate-500">{item.desc}</p>
                          </div>
                       </div>
                       <ChevronRight className="w-4 h-4 text-slate-700" />
                    </button>
                  ))}
               </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 pt-4">
               <Button onClick={handleLogout} className="btn-studio-outline flex-grow h-16 text-red-500 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20">
                  <LogOut className="w-4 h-4 mr-3" />
                  Disconnect Session
               </Button>
               {isAdmin && (
                 <Button onClick={() => navigate('/admin')} className="btn-studio-primary flex-grow h-16">
                    <LayoutDashboard className="w-4 h-4 mr-3" />
                    Access Dashboard
                 </Button>
               )}
            </div>
          </motion.div>
        </section>

        {/* Activity Feed Header */}
        <section className="space-y-12">
           <div className="flex items-center justify-between border-b border-white/5 pb-8">
              <h2 className="text-4xl font-display text-white uppercase italic tracking-tighter">Recent Access</h2>
              <span className="text-[10px] font-black text-slate-700 uppercase tracking-[0.4em]">Audit Trail Active</span>
           </div>
           
           <div className="py-20 text-center studio-card border-dashed">
             <Activity className="w-12 h-12 text-slate-800 mx-auto mb-8" />
             <p className="text-slate-600 font-bold text-[10px] uppercase tracking-[0.4em]">No recent studio activity recorded under this identity.</p>
           </div>
        </section>
      </div>
    </div>
  );
}

function LayoutDashboard({ className, ...props }: any) {
  return <Activity className={className} {...props} />;
}
