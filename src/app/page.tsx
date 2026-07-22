"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight, Bot, Target, Zap, ShieldAlert, Users } from "lucide-react";
import { ROUTES } from "@/config/site";
import { SPRING_GENTLE } from "@/animations/springs";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { type: "spring" as const, ...SPRING_GENTLE } },
};

function FeatureCard({ icon: Icon, title, description, delay = 0 }: { icon: any, title: string, description: string, delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px" }}
      transition={{ type: "spring" as const, ...SPRING_GENTLE, delay }}
      className="flex flex-col gap-4 p-8 rounded-3xl bg-surface border border-border hover:border-accent/50 transition-colors group"
    >
      <div className="w-12 h-12 rounded-2xl bg-bg flex items-center justify-center border border-border group-hover:border-accent/30 group-hover:bg-accent/10 transition-all">
        <Icon className="w-6 h-6 text-accent" />
      </div>
      <h3 className="text-xl font-bold text-text-primary">{title}</h3>
      <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
    </motion.div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg selection:bg-accent/30 selection:text-white flex flex-col relative overflow-hidden">
      
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 h-20 border-b border-border/50 bg-bg/80 backdrop-blur-xl z-50 flex items-center justify-between px-6 md:px-12">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-[10px] bg-accent/10 flex items-center justify-center overflow-hidden border border-accent/20 shadow-[0_0_10px_var(--color-accent)] shadow-accent/20">
            <img src="/logo.jpg" alt="Atomic Habits Logo" className="w-full h-full object-cover" />
          </div>
          <span className="font-bold text-lg text-text-primary tracking-tight">Atomic Habits</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href={ROUTES.login} className="text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors">
            Log In
          </Link>
          <Link href={ROUTES.signup} className="px-5 py-2.5 rounded-full bg-white text-black text-sm font-bold shadow-lg hover:scale-105 transition-all border border-transparent hover:border-accent/50">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 md:pt-52 md:pb-32 px-6 md:px-12 flex flex-col lg:flex-row items-center gap-12 max-w-7xl mx-auto w-full">
        
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/20 rounded-full blur-[120px] pointer-events-none opacity-50" />

        {/* Text Content */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex-1 flex flex-col items-start z-10"
        >
          <motion.div variants={itemVariants} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent/30 bg-accent/10 mb-6">
            <Zap className="w-3.5 h-3.5 text-accent" />
            <span className="text-xs font-bold text-accent tracking-widest uppercase">The System Works</span>
          </motion.div>
          
          <motion.div variants={itemVariants} className="text-5xl md:text-7xl font-extrabold text-text-primary tracking-tight leading-[1.1] mb-6">
            Small actions. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-glow">
              Big identity.
            </span>
          </motion.div>

          <motion.p variants={itemVariants} className="text-lg text-text-secondary mb-10 max-w-lg leading-relaxed">
            Stop setting goals. Build a system instead. Atomic Habits helps you architect a daily ecosystem that compounds into the person you want to become.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            <Link 
              href={ROUTES.signup}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-white text-black font-bold text-base shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-2 group border border-transparent hover:border-accent/50"
            >
              Start Your Journey
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              href="#features"
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-surface border border-border text-text-primary font-bold text-base hover:bg-surface-hover transition-colors flex items-center justify-center gap-2"
            >
              Explore Features
            </Link>
          </motion.div>
        </motion.div>

        {/* Hero Image / Graphic */}
        <motion.div 
          initial={{ opacity: 0, x: 100, rotateY: -10 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          transition={{ type: "spring" as const, ...SPRING_GENTLE, delay: 0.3 }}
          className="flex-1 w-full max-w-2xl lg:max-w-none perspective-[1000px] z-10"
        >
          <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-accent/10 bg-surface group flex items-center justify-center min-h-[400px]">
            <img 
              src="/hero-image.jpg"
              alt="Dashboard Preview" 
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out"
            />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative py-24 px-6 md:px-12 bg-surface/50 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col gap-16">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto gap-4">
            <h2 className="text-3xl md:text-5xl font-bold text-text-primary tracking-tight">Everything you need to <br/> build an <span className="text-accent">ecosystem</span>.</h2>
            <p className="text-text-secondary text-base md:text-lg">We stripped away the fluff and focused on the core mechanics of habit formation. No arbitrary to-do lists, just atomic behaviors.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard 
              icon={Bot} 
              title="AI Habit Architect" 
              description="Tell our AI your goals, and it will design a structured ecosystem of habits complete with cues, rewards, and minimum versions, ready to inject into your calendar."
              delay={0.1}
            />
            <FeatureCard 
              icon={ShieldAlert} 
              title="Hardcore Accountability" 
              description="We believe lying to yourself is a bad habit. Our confirmation flow forces you to be brutally honest about whether you actually completed your minimum version."
              delay={0.2}
            />
            <FeatureCard 
              icon={Users} 
              title="Community & Momentum" 
              description="Earn XP, maintain streaks, and rise up the global leaderboard. Discuss strategies and share your ecosystem with other atomic habit builders."
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/50 text-center text-sm text-text-tertiary">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-5 h-5 rounded-[6px] overflow-hidden border border-border opacity-70 grayscale hover:grayscale-0 transition-all">
            <img src="/logo.jpg" alt="Atomic Habits Logo" className="w-full h-full object-cover" />
          </div>
          <span className="font-bold text-text-secondary">Atomic Habits</span>
        </div>
        <p>© 2026 Atomic Habits. All rights reserved.</p>
        <p className="mt-2">Your future self is built daily.</p>
      </footer>
    </div>
  );
}
