import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, where } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';
import { ContentItem, Category } from '../types';
import { Badge } from '../components/ui/badge';
import { Button, buttonVariants } from '../components/ui/button';
import { cn } from '../lib/utils';
import { ExternalLink, Lock, CheckCircle2, Zap, Shield, Globe, Terminal, Activity, ChevronRight, Monitor, Cpu, Sparkles, Box, LayoutGrid, ArrowRight, Play, Gamepad2, Laptop, Wrench, Menu, X, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { Logo } from '../components/Navbar';

export default function Home() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  const [showFallback, setShowFallback] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [ownedIds, setOwnedIds] = useState<Set<string>>(new Set());
  const { user, profile, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Handle returning from Payfast
    const params = new URLSearchParams(location.search);
    const status = params.get('payment_status');
    const itemId = params.get('item_id');

    if (status === 'success' && itemId && user) {
      toast.success('Synchronization Complete', {
        description: 'Your premium clearance has been verified.'
      });
      
      // Auto-open content after success
      const item = items.find(i => i.id === itemId);
      
      // Record purchase in Firestore if not already owned
      if (!ownedIds.has(itemId)) {
        addDoc(collection(db, 'purchases'), {
           userId: user.uid,
           contentId: itemId,
           amount: item?.priceAmount || 0,
           purchasedAt: serverTimestamp()
        }).catch(err => console.error("Error saving purchase record:", err));
      }

      if (item) {
        window.open(item.contentUrl, '_blank');
      }
      
      // Clear URL params
      navigate('/', { replace: true });
    } else if (status === 'cancel') {
      toast.error('Synchronization Aborted', {
        description: 'Payment session was terminated.'
      });
      navigate('/', { replace: true });
    }
  }, [location, items, navigate]);

  const filteredItems = filter === 'all' ? items : items.filter(item => item.category === filter);

  useEffect(() => {
    const q = query(collection(db, 'content'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ContentItem[];
      setItems(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Listen for user purchases
  useEffect(() => {
    if (!user) {
      setOwnedIds(new Set());
      return;
    }

    const q = query(collection(db, 'purchases'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ids = new Set(snapshot.docs.map(doc => doc.data().contentId));
      setOwnedIds(ids);
    });
    return () => unsubscribe();
  }, [user]);

  const handleAccess = (item: ContentItem) => {
    if (!user) {
      toast.error('Authentication Required', {
        description: 'Please sign in to access HJI Studio products.'
      });
      navigate('/login');
      return;
    }

    // Check for lifetime ownership or free status
    if (item.price === 'paid' && !ownedIds.has(item.id || '')) {
      setSelectedItem(item);
      return;
    }
    
    window.open(item.contentUrl, '_blank');
  };

  const handlePurchase = async () => {
    if (!selectedItem) return;
    
    setPaymentStatus('processing');
    
    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemId: selectedItem.id,
          title: selectedItem.title,
          amount: selectedItem.priceAmount,
          imageUrl: selectedItem.thumbnailUrl,
        }),
      });

      const data = await response.json();

      if (response.ok && data.url) {
        setPaymentUrl(data.url);
        // Redirect to Payfast in a NEW window to avoid iframe restrictions
        const paymentWindow = window.open(data.url, '_blank');
        
        if (!paymentWindow) {
          toast.error('Browser Blocked Popup', {
            description: 'Please allow popups and click the launch button to continue.'
          });
          setShowFallback(true);
        }
      } else {
        throw new Error(data.error || 'The merchant node returned an invalid response.');
      }
    } catch (error: any) {
      console.error('Payment Error:', error);
      toast.error('Secure Gateway Error', {
        description: error.message || 'Could not connect to merchant node. Please check your network or server logs.'
      });
      setPaymentStatus('idle');
    }
  };

  return (
    <div className="main-content flex flex-col bg-black">
      {/* Cinematic Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-20 px-6 overflow-hidden">
        {/* Graphical Animation Background */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0],
              x: [-100, 100, -100],
              y: [-50, 50, -50]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/20 blur-[120px] rounded-full" 
          />
          <motion.div 
            animate={{ 
              scale: [1.2, 1, 1.2],
              rotate: [0, -90, 0],
              x: [100, -100, 100],
              y: [50, -50, 50]
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/20 blur-[100px] rounded-full" 
          />
          <div className="absolute inset-0 opacity-[0.05]" 
            style={{ backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`, backgroundSize: '60px 60px' }} />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black" />
        </div>

        <div className="max-w-7xl mx-auto w-full relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="text-[12vw] sm:text-[10vw] md:text-[8vw] lg:text-[7vw] font-display font-black leading-[0.8] mb-8 uppercase italic tracking-tighter">
              <span className="block text-white">Digital</span>
              <span className="block text-primary">Mastery.</span>
            </h1>
            
            <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-400 font-medium mb-12 leading-relaxed">
              Award-winning digital studio focused on developing high-end games, 
              innovative applications, and essential creative tools.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Button variant="ghost" className="btn-studio-outline w-full sm:w-auto h-16 px-12" onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}>
                Browse Catalog
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Floating UI Decorative Elements */}
        <motion.div 
          animate={{ y: [-10, 10, -10] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-10 bottom-20 hidden lg:block"
        >
          <div className="glass p-6 rounded-2xl border-white/10 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Cpu className="text-primary w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="h-2 w-20 bg-white/10 rounded" />
                <div className="h-2 w-12 bg-white/5 rounded" />
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Trust Bar */}
      <div className="border-y border-white/[0.05] bg-white/[0.01]">
        <div className="max-w-7xl mx-auto px-10 py-12 flex flex-wrap justify-center md:justify-between items-center gap-12 text-slate-600 font-bold text-[10px] uppercase tracking-[0.5em]">
          <span className="flex items-center gap-3"><Monitor className="w-4 h-4" /> Gaming Modules</span>
          <span className="flex items-center gap-3"><Box className="w-4 h-4" /> Production Tools</span>
          <span className="flex items-center gap-3"><LayoutGrid className="w-4 h-4" /> Scalable Apps</span>
          <span className="flex items-center gap-3"><Zap className="w-4 h-4" /> Fast Performance</span>
        </div>
      </div>

      <main id="catalog" className="max-w-7xl mx-auto w-full px-6 py-32 space-y-32">
        {/* Filtering Options */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-12">
          <div className="space-y-4">
             <h2 className="text-5xl md:text-7xl font-display text-white tracking-tighter italic">Studio Catalog</h2>
             <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.5em]">Selected digital works / v1.0.4</p>
          </div>
          
          <div className="flex flex-wrap gap-2 p-1.5 bg-white/5 rounded-full border border-white/10">
            {[
              { id: 'all', label: 'All Projects', icon: Box },
              { id: 'game', label: 'Games', icon: Gamepad2 },
              { id: 'app', label: 'Apps', icon: Laptop },
              { id: 'tool', label: 'Tools', icon: Wrench },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilter(cat.id as any)}
                className={cn(
                  "flex items-center gap-3 px-6 h-12 rounded-full font-bold uppercase text-[10px] tracking-widest transition-all",
                  filter === cat.id ? "bg-white text-black shadow-xl" : "text-slate-500 hover:text-white"
                )}
              >
                <cat.icon className="w-4 h-4" />
                {cat.label}
              </button>
            ))}
          </div>
        </section>

        {/* Catalog Grid */}
        {loading ? (
          <div className="grid gap-10 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="aspect-[4/5] studio-card animate-pulse" />
            ))}
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="grid gap-10 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
             <AnimatePresence mode="popLayout">
              {filteredItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                  className="group studio-card"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-slate-900 mb-8 rounded-xl relative">
                    <img 
                      src={item.thumbnailUrl} 
                      alt="" 
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-1000"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 right-4 z-20">
                      <Badge className={cn(
                        "backdrop-blur-md text-white border-white/20 rounded-full px-4 h-8 font-bold uppercase text-[9px] tracking-widest",
                        ownedIds.has(item.id || '') ? "bg-emerald-500/80" : "bg-black/80"
                      )}>
                        {ownedIds.has(item.id || '') ? (
                          <span className="flex items-center gap-2 italic"><CheckCircle2 className="w-3 h-3" /> Lifetime Access</span>
                        ) : (
                          item.price === 'free' ? 'Complementary' : `$${item.priceAmount || 0}`
                        )}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="space-y-2">
                       <span className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-2 block">{item.category}</span>
                       <h3 className="text-3xl font-display font-medium text-white italic group-hover:text-accent transition-colors">{item.title}</h3>
                    </div>
                    
                    <p className="text-slate-500 font-medium leading-relaxed line-clamp-2 min-h-[3rem]">
                      {item.description}
                    </p>

                    <div className="h-[1px] bg-white/5 w-full" />

                    <div className="flex items-center justify-between gap-4 pt-2">
                      <Button 
                        onClick={() => handleAccess(item)}
                        className={cn(
                          "btn-studio-primary flex-grow h-14 group",
                          item.price === 'paid' && !ownedIds.has(item.id || '') && "bg-primary text-white hover:bg-primary/90"
                        )}
                      >
                        {ownedIds.has(item.id || '') ? (
                          <span className="flex items-center gap-3">
                            <Zap className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                            Open {item.category}
                          </span>
                        ) : item.price === 'paid' ? (
                          <span className="flex items-center gap-3">
                            <Shield className="w-4 h-4" />
                            Secure Access
                          </span>
                        ) : item.category === 'game' ? (
                          <span className="flex items-center gap-3">
                            <Play className="w-4 h-4 fill-current" />
                            Launch Play
                          </span>
                        ) : (
                          <span className="flex items-center gap-3">
                            <ArrowRight className="w-4 h-4" />
                            Launch Access
                          </span>
                        )}
                      </Button>
                      <a 
                        href={item.contentUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="h-14 w-14 rounded-full border border-white/10 flex items-center justify-center text-slate-500 hover:text-white hover:border-white/30 transition-all"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="py-40 text-center studio-card border-dashed">
             <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-8 border border-white/10">
               <Monitor className="text-slate-700 w-8 h-8" />
             </div>
             <h3 className="text-2xl font-display text-slate-500 uppercase tracking-widest italic">Inventory Depleted</h3>
             <p className="text-slate-700 font-bold text-[10px] mt-4 uppercase tracking-[0.5em]">No synchronization detected for this category.</p>
          </div>
        )}
      </main>

      {/* Payment Processing Overlay */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] flex items-center justify-center p-6"
          >
            <div className="absolute inset-0 bg-black/90 backdrop-blur-3xl" onClick={() => {
              if (paymentStatus === 'idle' || paymentUrl) {
                setSelectedItem(null);
                setPaymentStatus('idle');
                setPaymentUrl(null);
                setShowFallback(false);
              }
            }} />
            
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="studio-card max-w-lg w-full p-12 relative overflow-hidden text-center z-10"
            >
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
              
              {paymentStatus === 'idle' ? (
                 <div className="space-y-12">
                    <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto border border-primary/20">
                      <Shield className="w-10 h-10 text-primary" />
                    </div>
                    
                    <div className="space-y-4">
                       <h3 className="text-4xl font-display font-medium text-white italic tracking-tight uppercase">Secure Transmission</h3>
                       <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.4em]">Ready to synchronize with: {selectedItem.title}</p>
                    </div>

                    <div className="bg-white/5 rounded-2xl p-8 border border-white/5">
                       <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest block mb-4">Final Premium Access Rate</span>
                       <span className="text-6xl font-display font-black text-white italic tracking-tighter">${selectedItem.priceAmount}</span>
                    </div>

                    <div className="space-y-4">
                       <Button 
                         onClick={handlePurchase}
                         className="w-full h-20 bg-white text-black hover:bg-primary hover:text-white rounded-full font-black uppercase text-xs tracking-[0.4em] transition-all"
                       >
                         Initialize Payment
                       </Button>
                       <Button 
                         variant="ghost"
                         onClick={() => setSelectedItem(null)}
                         className="w-full h-14 text-slate-500 hover:text-white font-bold uppercase text-[10px] tracking-widest"
                       >
                         Cancel Request
                       </Button>
                    </div>
                 </div>
              ) : (
                <div className="space-y-16 py-10">
                   <div className="relative">
                      {paymentStatus === 'processing' ? (
                        <div className="flex flex-col items-center gap-10">
                           <div className="relative w-32 h-32">
                              <motion.div 
                                animate={{ rotate: 360 }}
                                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                className="absolute inset-0 border-4 border-primary/20 border-t-primary rounded-full shadow-[0_0_40px_rgba(192,38,211,0.4)]"
                              />
                           </div>
                           <div className="space-y-6">
                              <h3 className="text-2xl font-display font-bold text-white uppercase italic tracking-widest animate-pulse">Processing...</h3>
                              <p className="text-slate-500 font-bold text-[9px] uppercase tracking-[0.5em] leading-relaxed">
                                 Verifying merchant node connections <br/> 
                                 Encrypting digital clearance channel
                              </p>

                              {paymentUrl && (
                                <motion.div 
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className="pt-6"
                                >
                                  <Button 
                                    className="bg-primary text-white font-black uppercase text-[10px] tracking-widest h-12 px-8 rounded-full shadow-[0_0_20px_rgba(192,38,211,0.3)] hover:scale-105 transition-transform"
                                    onClick={() => window.open(paymentUrl, '_blank')}
                                  >
                                    Initialize Secure Gateway
                                  </Button>
                                  <p className="text-slate-600 text-[8px] uppercase tracking-widest mt-4 font-bold">
                                    Required for Firefox and Safari security compliance.
                                  </p>
                                </motion.div>
                              )}
                           </div>
                        </div>
                      ) : (
                        <motion.div 
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="flex flex-col items-center gap-10"
                        >
                           <div className="w-32 h-32 bg-emerald-500/20 rounded-full flex items-center justify-center border border-emerald-500/30">
                              <CheckCircle2 className="w-16 h-16 text-emerald-500" />
                           </div>
                           <div className="space-y-4">
                              <h3 className="text-3xl font-display font-bold text-white uppercase italic tracking-widest">Cleared.</h3>
                              <p className="text-slate-500 font-bold text-[9px] uppercase tracking-[0.5em]">Synchronizing with repository...</p>
                           </div>
                        </motion.div>
                      )}
                   </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Large Featured Section */}
      <section className="bg-zinc-950 py-40 border-t border-white/5">
         <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-20 items-center">
            <div className="space-y-12">
               <h2 className="text-6xl md:text-8xl font-display text-white italic tracking-tighter uppercase leading-[0.85]">
                Engineering <br/> The <span className="text-primary italic">Creative.</span>
               </h2>
               <p className="text-slate-400 text-lg leading-relaxed max-w-md">
                 Our studio combines bleeding-edge technology with high-end aesthetic design to deliver tools 
                 that power the next generation of digital experiences.
               </p>
               <Button asChild className="btn-studio-outline group">
                  <Link to="/about">
                    About the Studio
                    <ArrowRight className="ml-3 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
               </Button>
            </div>
            
            <div className="relative aspect-square">
               <div className="absolute inset-0 bg-primary/20 blur-[140px] rounded-full animate-float" />
               <div className="relative glass h-full w-full rounded-[3rem] p-1 shadow-2xl overflow-hidden group">
                  <img src="https://picsum.photos/seed/studio/1000/1000" alt="Studio" className="w-full h-full object-cover rounded-[2.8rem] transition-all duration-1000" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none" />
               </div>
            </div>
         </div>
      </section>

      {/* Premium Footer */}
      <footer className="bg-black py-40 px-10 border-t border-white/[0.05]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-20 mb-32">
            <div className="md:col-span-2 space-y-12">
               <div className="flex items-center gap-4">
                 <Logo />
               </div>
               <p className="max-w-md text-slate-500 text-lg leading-loose font-medium">
                 A global collective of designers, creators, and engineers pushing the boundaries 
                 of what's possible in the digital realm.
               </p>
               <div className="flex gap-6">
                 {['Twitter', 'Discord', 'Github', 'Instagram'].map((social) => (
                   <a key={social} href="#" className="text-xs uppercase font-black tracking-widest text-slate-700 hover:text-primary transition-colors">{social}</a>
                 ))}
               </div>
            </div>

            <div className="space-y-10">
               <h4 className="text-[10px] uppercase font-black tracking-[0.5em] text-white">Directives</h4>
               <ul className="space-y-6">
                 {['Catalog', 'Studio Node', 'Case Studies', 'Archives'].map(item => (
                   <li key={item}><Link to="#" className="text-slate-600 hover:text-white transition-colors text-sm font-medium">{item}</Link></li>
                 ))}
               </ul>
            </div>

            <div className="space-y-10">
               <h4 className="text-[10px] uppercase font-black tracking-[0.5em] text-white">Identity</h4>
               <ul className="space-y-6">
                 {['User Space', 'Admin Gateway', 'Clearance', 'Registration'].map(item => (
                   <li key={item}><Link to={item === 'Admin Gateway' ? '/admin' : '/register'} className="text-slate-600 hover:text-white transition-colors text-sm font-medium">{item}</Link></li>
                 ))}
               </ul>
            </div>
          </div>

          <div className="pt-20 border-t border-white/[0.05] flex flex-col md:flex-row items-center justify-between gap-12 text-[9px] font-black uppercase tracking-[0.6em] text-slate-800">
             <div className="flex items-center gap-12">
                <span>© 2026 HJI STUDIO CORP.</span>
                <span className="hidden md:block">ALL METADATA RESERVED</span>
             </div>
             <div className="flex items-center gap-8">
                <span className="flex items-center gap-3 text-primary"><Sparkles className="w-3 h-3" /> HQ_ESTABLISHED (2024)</span>
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
