import * as React from 'react';
import { motion } from 'motion/react';
import { Globe, Cpu, Shield, Zap, Terminal, Layers, Box, Info, Target, Sparkles, CheckCircle2, ArrowRight, Monitor, Laptop, Wrench, Gamepad2, Users, Flame } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Link } from 'react-router-dom';
import { Logo } from '../components/Navbar';

export default function About() {
  return (
    <div className="main-content bg-black flex flex-col pt-32 pb-40 px-6">
      <div className="studio-glow" />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto w-full mb-40 text-center md:text-left">
        <div className="grid md:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
            className="space-y-10"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 text-primary text-[10px] font-black uppercase tracking-[0.4em]">
              <Flame className="w-3 h-3" />
              Established 2024
            </div>
            <h1 className="text-7xl md:text-9xl font-display text-white italic tracking-tighter uppercase leading-[0.85]">
              Built for <br/><span className="text-primary italic">Creators.</span>
            </h1>
            <p className="text-slate-400 text-lg md:text-xl leading-relaxed max-w-lg font-medium">
              HJI Studio is an independent digital laboratory dedicated to the creation 
              of high-fidelity games, scalable production applications, and high-performance digital tools.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-6">
               <Button asChild className="btn-studio-primary h-16 px-12 group">
                  <Link to="/register">
                    Join Our Collective
                    <ArrowRight className="ml-3 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
               </Button>
            </div>
          </motion.div>

          <div className="relative aspect-square hidden md:block">
             <div className="absolute inset-0 bg-primary/20 blur-[140px] rounded-full animate-float" />
             <div className="relative glass h-full w-full rounded-[4rem] p-1 border border-white/5 overflow-hidden">
                <img src="https://picsum.photos/seed/engine/800/800" alt="Studio Tech" className="w-full h-full object-cover rounded-[3.8rem] grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-1000" referrerPolicy="no-referrer" />
             </div>
          </div>
        </div>
      </section>

      {/* Expertise Section */}
      <section className="max-w-7xl mx-auto w-full mb-60">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              icon: Gamepad2, 
              title: 'Game Design', 
              desc: 'Immersive worlds built with performance-first architectures and cutting-edge visual fidelity.',
              accent: 'text-primary'
            },
            { 
              icon: Laptop, 
              title: 'Scalable Apps', 
              desc: 'Production-ready software designed to handle enterprise workloads with ease.',
              accent: 'text-accent'
            },
            { 
              icon: Wrench, 
              title: 'High-End Tools', 
              desc: 'Precision utilities that empower developers and artists to reach their full potential.',
              accent: 'text-white'
            }
          ].map((item, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="studio-card p-12 space-y-8"
            >
              <div className={`w-16 h-16 rounded-2xl bg-white/[0.03] flex items-center justify-center border border-white/5 ${item.accent}`}>
                <item.icon className="w-8 h-8" />
              </div>
              <h3 className="text-3xl font-display text-white italic">{item.title}</h3>
              <p className="text-slate-500 font-medium leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Vision Section */}
      <section className="bg-zinc-950 py-40 my-20 -mx-6 px-6 border-y border-white/5">
         <div className="max-w-4xl mx-auto text-center space-y-16">
            <h2 className="text-5xl md:text-7xl font-display text-white tracking-tighter uppercase italic leading-[0.9]">
              We don't just build, <br/> we <span className="text-primary">engineer.</span>
            </h2>
            <p className="text-slate-400 text-lg leading-loose font-medium px-4">
              Our philosophy is simple: technology should be invisible. We focus on low-latency, 
              high-impact solutions that allow users to focus on what matters most—their craft. 
              By combining engineering rigor with design-led thinking, we bridge the gap 
              between complex systems and effortless user experiences.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
               {[
                 { label: 'Latency', value: '14ms' },
                 { label: 'Uptime', value: '99.9%' },
                 { label: 'Nodes', value: '42K+' },
                 { label: 'Safety', value: 'E2EE' },
               ].map((stat) => (
                 <div key={stat.label} className="space-y-2">
                    <div className="text-3xl font-mono text-white font-bold">{stat.value}</div>
                    <div className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{stat.label}</div>
                 </div>
               ))}
            </div>
         </div>
      </section>

      {/* Footer-like CTA */}
      <section className="max-w-7xl mx-auto w-full pt-40 text-center">
         <div className="space-y-12">
            <h2 className="text-4xl md:text-6xl font-display text-white italic uppercase tracking-tighter">Ready to start?</h2>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
               <Button asChild className="btn-studio-primary h-16 px-16">
                  <Link to="/register">Create Account</Link>
               </Button>
               <Button asChild variant="ghost" className="btn-studio-outline h-16 px-16">
                  <Link to="/">Back to Catalog</Link>
               </Button>
            </div>
         </div>
      </section>
    </div>
  );
}
