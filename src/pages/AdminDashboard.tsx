import * as React from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, auth } from '../firebase';
import { useAuth } from '../AuthContext';
import { Button, buttonVariants } from '../components/ui/button';
import { cn } from '../lib/utils';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { Upload, Trash2, Edit2, ExternalLink, ShieldCheck, LogOut, Database, Layout, FilePlus, Terminal, Activity, Globe, Monitor, Settings, Search, SortAsc, Plus, ShieldAlert, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { ContentItem, Category, PriceType } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Logo } from '../components/Navbar';

export default function AdminDashboard() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('list');
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/admin');
  };

  // Form state
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('game');
  const [price, setPrice] = useState<PriceType>('free');
  const [priceAmount, setPriceAmount] = useState<string>('');
  const [contentUrl, setContentUrl] = useState('');
  const [thumbnailSource, setThumbnailSource] = useState<'file' | 'url'>('file');
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailUrlInput, setThumbnailUrlInput] = useState('');

  useEffect(() => {
    if (!isAdmin && !authLoading) return;

    const q = query(collection(db, 'content'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ContentItem[];
      setItems(docs);
      setFetchLoading(false);
    }, (error) => {
      console.error("Error fetching admin content:", error);
      setFetchLoading(false);
    });
    return () => unsubscribe();
  }, [isAdmin, authLoading]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    let finalThumbnailUrl = editingItem?.thumbnailUrl || '';

    setLoading(true);
    try {
      if (thumbnailSource === 'file' && thumbnailFile) {
        const thumbRef = ref(storage, `thumbnails/${Date.now()}_${thumbnailFile.name}`);
        await uploadBytes(thumbRef, thumbnailFile);
        finalThumbnailUrl = await getDownloadURL(thumbRef);
      } else if (thumbnailSource === 'url') {
        if (!thumbnailUrlInput && !editingItem) {
          setLoading(false);
          return toast.error('Please provide an image URL.');
        }
        if (thumbnailUrlInput) {
          finalThumbnailUrl = thumbnailUrlInput;
        }
      }

      if (editingItem) {
        await updateDoc(doc(db, 'content', editingItem.id!), {
          title,
          description,
          category,
          price,
          priceAmount: price === 'paid' ? parseFloat(priceAmount) || 0 : 0,
          contentUrl,
          thumbnailUrl: finalThumbnailUrl,
          updatedAt: serverTimestamp()
        });
        toast.success('Asset updated successfully');
      } else {
        await addDoc(collection(db, 'content'), {
          title,
          description,
          category,
          price,
          priceAmount: price === 'paid' ? parseFloat(priceAmount) || 0 : 0,
          contentUrl,
          thumbnailUrl: finalThumbnailUrl,
          authorUid: user?.uid,
          createdAt: serverTimestamp()
        });
        toast.success('Asset synced successfully');
      }

      resetForm();
      setActiveTab('list');
    } catch (error: any) {
      toast.error(editingItem ? 'Update failed' : 'Synchronization failed', {
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingItem(null);
    setTitle('');
    setDescription('');
    setCategory('game');
    setPrice('free');
    setPriceAmount('');
    setContentUrl('');
    setThumbnailFile(null);
    setThumbnailUrlInput('');
    setThumbnailSource('file');
  };

  const onEdit = (item: ContentItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setDescription(item.description);
    setCategory(item.category);
    setPrice(item.price || 'free');
    setPriceAmount(item.priceAmount?.toString() || '');
    setContentUrl(item.contentUrl);
    setThumbnailSource('url');
    setThumbnailUrlInput(item.thumbnailUrl);
    setActiveTab('upload');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanent deletion requested. Confirm?')) return;
    try {
      await deleteDoc(doc(db, 'content', id));
      toast.success('Asset removed from repository');
    } catch (error: any) {
      toast.error('Deletion failed');
    }
  };

  if (authLoading) return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-[9999]">
      <div className="relative">
        <div className="w-16 h-16 rounded-full border-t-2 border-primary animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full bg-primary/20" />
        </div>
      </div>
      <span className="mt-6 text-[10px] font-black uppercase tracking-[0.5em] text-white/40">Verifying Clearance...</span>
    </div>
  );
  if (!isAdmin) return (
    <div className="main-content flex items-center justify-center p-6 bg-black relative">
      <div className="studio-glow" />
      <div className="text-center max-w-lg studio-card p-20 z-10 relative">
        <div className="absolute top-0 inset-x-0 h-1 bg-red-500/50" />
        <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-10 border border-red-500/20">
          <ShieldAlert className="w-12 h-12 text-red-500" />
        </div>
        <h1 className="text-3xl font-display font-bold text-white italic tracking-tighter uppercase mb-4">Unauthorized</h1>
        <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.4em] mb-12">No administrative clearance detected.</p>
        <Button onClick={handleLogout} className="w-full bg-red-600 text-white rounded-full h-16 hover:bg-red-500 font-black uppercase text-[11px] tracking-widest">
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="main-content flex flex-col bg-black">
      <div className="studio-glow" />
      
      <header className="bg-black/80 backdrop-blur-3xl border-b border-white/5 py-8 px-10 sticky top-0 z-[100]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex items-center gap-12 justify-center md:justify-start">
            <Logo />
            <div className="h-8 w-[1px] bg-white/10 hidden md:block" />
            <div className="flex items-center gap-4 text-emerald-500">
               <ShieldCheck className="w-5 h-5" />
               <h1 className="text-lg font-display font-bold text-white uppercase tracking-[0.4em] italic leading-none">Console</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4 bg-white/5 p-1.5 rounded-full border border-white/5 justify-center">
            <Button 
              variant="ghost" 
              onClick={() => {
                resetForm();
                setActiveTab('list');
              }}
              className={cn(
                "h-11 px-8 font-bold uppercase text-[10px] tracking-widest rounded-full transition-all",
                activeTab === 'list' ? "bg-white text-black" : "text-slate-500 hover:text-white"
              )}
            >
              <Database className="w-4 h-4 mr-3" />
              Repository
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => {
                if (activeTab !== 'upload') resetForm();
                setActiveTab('upload');
              }}
              className={cn(
                "h-11 px-8 font-bold uppercase text-[10px] tracking-widest rounded-full transition-all",
                activeTab === 'upload' ? "bg-white text-black" : "text-slate-500 hover:text-white"
              )}
            >
              <Plus className="w-4 h-4 mr-3" />
              {editingItem ? 'Edit Asset' : 'New Asset'}
            </Button>
            <div className="w-[1px] h-8 bg-white/10 mx-2" />
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleLogout}
              className="h-11 w-11 text-slate-700 hover:text-red-500 hover:bg-red-500/10 rounded-full"
            >
              <LogOut className="w-4.5 h-4.5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full px-10 pt-20 pb-40">
        <AnimatePresence mode="wait">
          {activeTab === 'upload' ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-4xl mx-auto"
            >
              <div className="studio-card p-12 md:p-20 shadow-2xl space-y-16">
                <div className="flex items-center justify-between gap-4">
                   <div>
                      <h2 className="text-5xl font-display font-bold text-white italic mb-4 uppercase tracking-tighter">
                        {editingItem ? 'Edit Asset' : 'Add Asset'}
                      </h2>
                      <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.4em]">
                        {editingItem ? `Updating record: ${editingItem.title}` : 'Initialize a new digital asset in the studio registry.'}
                      </p>
                   </div>
                   {editingItem && (
                     <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={resetForm}
                        className="h-12 w-12 rounded-full border border-white/5 hover:bg-white/10"
                     >
                        <X className="w-5 h-5 text-slate-500" />
                     </Button>
                   )}
                </div>

                <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <Label className="text-slate-500 font-bold uppercase text-[10px] tracking-widest px-1">Title</Label>
                    <Input 
                      value={title} 
                      onChange={e => setTitle(e.target.value)} 
                      className="h-14 bg-white/5 border-white/10 rounded-2xl text-white font-bold"
                      placeholder="Enter asset title"
                      required 
                    />
                  </div>
                  <div className="space-y-4">
                    <Label className="text-slate-500 font-bold uppercase text-[10px] tracking-widest px-1">Category</Label>
                    <Select value={category} onValueChange={(v: Category) => setCategory(v)}>
                      <SelectTrigger className="h-14 bg-white/5 border-white/10 rounded-2xl text-white font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-white/10 text-white rounded-2xl overflow-hidden">
                         <SelectItem value="game">Gaming Module</SelectItem>
                         <SelectItem value="app">Production App</SelectItem>
                         <SelectItem value="tool">Advanced Tool</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="md:col-span-2 space-y-4">
                    <Label className="text-slate-500 font-bold uppercase text-[10px] tracking-widest px-1">Description</Label>
                    <Textarea 
                      value={description} 
                      onChange={e => setDescription(e.target.value)} 
                      className="bg-white/5 border-white/10 rounded-[2rem] min-h-[160px] text-white p-8 leading-relaxed font-medium"
                      placeholder="Technical overview and project details..."
                      required 
                    />
                  </div>

                  <div className="space-y-4">
                    <Label className="text-slate-500 font-bold uppercase text-[10px] tracking-widest px-1">Content Link</Label>
                    <Input 
                      value={contentUrl} 
                      onChange={e => setContentUrl(e.target.value)} 
                      className="h-14 bg-white/5 border-white/10 rounded-2xl text-white"
                      placeholder="https://studio.prod/link"
                      required 
                    />
                  </div>
                  <div className="space-y-4">
                    <Label className="text-slate-500 font-bold uppercase text-[10px] tracking-widest px-1">Pricing Model</Label>
                    <Select value={price} onValueChange={(v: PriceType) => setPrice(v)}>
                      <SelectTrigger className="h-14 bg-white/5 border-white/10 rounded-2xl text-white font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-white/10 text-white rounded-2xl overflow-hidden">
                         <SelectItem value="free">Complementary</SelectItem>
                         <SelectItem value="paid">Premium Tier</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {price === 'paid' && (
                    <div className="space-y-4">
                      <Label className="text-slate-500 font-bold uppercase text-[10px] tracking-widest px-1">Price (USD)</Label>
                      <Input 
                        type="number"
                        step="0.01"
                        value={priceAmount} 
                        onChange={e => setPriceAmount(e.target.value)} 
                        className="h-14 bg-white/5 border-white/10 rounded-2xl text-white font-bold"
                        placeholder="e.g. 29.99"
                        required 
                      />
                    </div>
                  )}

                  <div className="md:col-span-2 space-y-8">
                     <Label className="text-slate-500 font-bold uppercase text-[10px] tracking-widest px-1">Thumbnail Preview</Label>
                     <Tabs value={thumbnailSource} onValueChange={(v: any) => setThumbnailSource(v)} className="w-full">
                        <TabsList className="bg-white/5 p-1 rounded-full mb-8 border border-white/5">
                           <TabsTrigger value="file" className="rounded-full data-[state=active]:bg-white data-[state=active]:text-black text-slate-500 flex-1 font-bold text-[10px] uppercase tracking-widest h-10 transition-all">Local File</TabsTrigger>
                           <TabsTrigger value="url" className="rounded-full data-[state=active]:bg-white data-[state=active]:text-black text-slate-500 flex-1 font-bold text-[10px] uppercase tracking-widest h-10 transition-all">Direct URL</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="file">
                           <div className="border-2 border-dashed border-white/10 rounded-[2.5rem] p-24 text-center hover:bg-white/[0.02] cursor-pointer group transition-all relative">
                              <input 
                                 type="file" 
                                 accept="image/*" 
                                 onChange={e => setThumbnailFile(e.target.files?.[0] || null)}
                                 className="absolute opacity-0 inset-0 w-full h-full cursor-pointer"
                                 id="file-upload"
                              />
                              <label htmlFor="file-upload" className="cursor-pointer block">
                                 <Upload className="w-16 h-16 mx-auto mb-8 text-slate-800 group-hover:text-primary transition-colors" />
                                 <p className="text-[10px] font-bold uppercase text-slate-600 tracking-[0.4em]">
                                    {thumbnailFile ? thumbnailFile.name : "Select Visual Fragment"}
                                 </p>
                              </label>
                           </div>
                        </TabsContent>
                        
                        <TabsContent value="url">
                           <Input 
                              type="url"
                              value={thumbnailUrlInput}
                              onChange={(e) => setThumbnailUrlInput(e.target.value)}
                              placeholder="https://cdn.studio/img.jpg"
                              className="h-16 bg-white/5 border-white/10 rounded-2xl text-white mb-8"
                           />
                           {thumbnailUrlInput && (
                              <div className="rounded-[2.5rem] overflow-hidden border border-white/10 aspect-video max-w-sm mx-auto shadow-2xl">
                                 <img src={thumbnailUrlInput} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              </div>
                           )}
                        </TabsContent>
                     </Tabs>
                  </div>

                  <div className="md:col-span-2 pt-12">
                    <Button 
                      type="submit" 
                      disabled={loading} 
                      className="w-full h-20 bg-primary text-white hover:bg-primary/95 font-black uppercase text-xs tracking-[0.5em] rounded-full shadow-2xl shadow-primary/20 transition-all active:scale-95"
                    >
                      {loading ? 'Processing...' : (editingItem ? 'Update Asset' : 'Confirm Synchronization')}
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-16"
            >
              <div className="flex flex-col md:flex-row items-end justify-between gap-8 mb-4 px-4 text-center md:text-left">
                 <div className="space-y-4">
                    <h2 className="text-6xl md:text-8xl font-display font-bold text-white tracking-tighter uppercase italic leading-none">Registry.</h2>
                    <div className="flex items-center justify-center md:justify-start gap-4">
                       <div className="w-12 h-[2px] bg-emerald-500" />
                       <span className="text-slate-600 font-bold uppercase text-[10px] tracking-[0.5em]">{items.length} Active Records</span>
                    </div>
                 </div>
                 
                 <div className="flex items-center gap-4 bg-white/5 p-2 rounded-full border border-white/5 mx-auto md:mx-0">
                    <div className="flex items-center gap-3 px-6 text-slate-600">
                       <Search className="w-4 h-4" />
                       <span className="text-[10px] font-bold uppercase tracking-widest">Global Search</span>
                    </div>
                 </div>
              </div>

              {fetchLoading ? (
                 <div className="grid gap-10 grid-cols-1 md:grid-cols-2">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-44 studio-card animate-pulse" />)}
                 </div>
              ) : items.length === 0 ? (
                 <div className="py-48 text-center studio-card border-dashed">
                    <Database className="w-16 h-16 text-slate-900 mx-auto mb-10" />
                    <h3 className="text-2xl font-display font-bold text-slate-700 mb-4 italic uppercase tracking-widest">No Active Records</h3>
                    <p className="text-slate-800 font-black text-[10px] uppercase tracking-[0.4em]">Initialize a new asset to begin population.</p>
                 </div>
              ) : (
                <div className="grid gap-8 grid-cols-1 md:grid-cols-2">
                  {items.map((item) => (
                    <motion.div 
                      key={item.id} 
                      layout
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="studio-card p-10 flex flex-col sm:flex-row items-center gap-10 group"
                    >
                      <div className="w-24 h-24 bg-zinc-900 rounded-2xl overflow-hidden flex-none border border-white/5 grayscale group-hover:grayscale-0 transition-all duration-700">
                        <img 
                          src={item.thumbnailUrl} 
                          alt="" 
                          className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 text-center sm:text-left min-w-0 space-y-3">
                         <div className="flex items-center justify-center sm:justify-start gap-4">
                            <Badge className="bg-white/5 text-slate-600 border-white/5 rounded-full text-[8px] tracking-[0.3em] font-black uppercase font-mono">{item.category}</Badge>
                            <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">{item.price === 'free' ? 'Complementary' : item.price}</span>
                         </div>
                         <h3 className="text-2xl font-display font-bold text-white group-hover:text-primary transition-all truncate uppercase italic tracking-tighter">{item.title}</h3>
                         <p className="text-[11px] text-slate-500 font-medium truncate max-w-[280px]">{item.description}</p>
                      </div>
                      <div className="flex flex-row sm:flex-col gap-3">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => onEdit(item)}
                          className="rounded-full h-12 w-12 hover:bg-white/10 text-slate-700 hover:text-white border border-white/5"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <a 
                          href={item.contentUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-full h-12 w-12 hover:bg-white/10 text-slate-700 hover:text-white border border-white/5")}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleDelete(item.id!)}
                          className="rounded-full h-12 w-12 hover:bg-red-500/10 text-slate-700 hover:text-red-500 border border-white/5"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      <footer className="mt-auto bg-black py-16 px-10 border-t border-white/5 opacity-40">
         <div className="max-w-7xl mx-auto flex items-center justify-between text-[10px] font-black text-slate-800 uppercase tracking-[0.5em]">
            <div className="flex items-center gap-12">
               <span className="flex items-center gap-3 text-emerald-500"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> SYSTEM ACTIVE</span>
               <span className="hidden md:block">ADMIN_OPS: {user?.email}</span>
            </div>
            <div className="flex items-center gap-6">
               <ShieldCheck className="w-4 h-4" />
               <span>CLEARANCE_APPROVED</span>
            </div>
         </div>
      </footer>
    </div>
  );
}
