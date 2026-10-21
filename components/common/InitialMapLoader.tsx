"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function InitialMapLoader() {
  const [isVanishing, setIsVanishing] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    // 1. Show the area details intact, then trigger circular vanish at 2.0s
    const vanishTimer = setTimeout(() => {
      setIsVanishing(true);
    }, 2000);

    // 2. Fully vanish and unmount at ~2.85s
    const doneTimer = setTimeout(() => {
      setIsDone(true);
    }, 2850);

    return () => {
      clearTimeout(vanishTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (isDone) return null;

  return (
    <motion.div
      initial={{ opacity: 1, clipPath: "circle(150% at 50% 50%)" }}
      animate={
        isVanishing
          ? {
              opacity: 0,
              clipPath: "circle(0% at 50% 50%)",
            }
          : {
              opacity: 1,
              clipPath: "circle(150% at 50% 50%)",
            }
      }
      transition={{
        duration: 0.85,
        ease: [0.4, 0, 0.2, 1],
      }}
      className="fixed inset-0 z-[99999] pointer-events-none overflow-hidden select-none bg-[#060A15] flex items-center justify-center"
    >
      {/* ── Rotating Circular Orbit Rings (Active during loading) ── */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* Outer dashed circular orbit */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute w-[280px] h-[280px] sm:w-[460px] sm:h-[460px] md:w-[660px] md:h-[660px] rounded-full border border-dashed border-[#FF6500]/25 pointer-events-none"
        />

        {/* Inner thin circular guide ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
          className="absolute w-[210px] h-[210px] sm:w-[340px] sm:h-[340px] md:w-[500px] md:h-[500px] rounded-full border border-[#FFAE00]/20 pointer-events-none"
        >
          {/* Accent orbit node */}
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#FF6500] shadow-[0_0_8px_#FF6500]" />
        </motion.div>
      </div>

      {/* ── Circular Expanding Wave Rings on Vanish (2.0s) ── */}
      <AnimatePresence>
        {isVanishing && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            {/* Wave 1: Fast Primary Orange Ring */}
            <motion.div
              initial={{ scale: 0.6, opacity: 1 }}
              animate={{ scale: 3.2, opacity: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="absolute w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] rounded-full border-2 border-[#FF6500]"
              style={{ boxShadow: "0 0 20px rgba(255, 101, 0, 0.6)" }}
            />

            {/* Wave 2: Staggered Amber Ring */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0.9 }}
              animate={{ scale: 2.6, opacity: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="absolute w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] rounded-full border border-[#FFAE00]"
              style={{ boxShadow: "0 0 15px rgba(255, 174, 0, 0.5)" }}
            />

            {/* Wave 3: Fine Stardust Gold Ring */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0.8 }}
              animate={{ scale: 2.0, opacity: 0 }}
              transition={{ duration: 0.8, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="absolute w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] rounded-full border border-[#FFD56B]/70"
            />
          </div>
        )}
      </AnimatePresence>

      {/* ── Unified Centerpiece Graphic (Crisp Details, Circular Vanish Scaling) ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={
          isVanishing
            ? {
                opacity: 0,
                scale: 0.88,
              }
            : {
                opacity: 1,
                scale: 1,
              }
        }
        transition={
          isVanishing
            ? { duration: 0.7, ease: [0.4, 0, 0.2, 1] }
            : { duration: 0.6, ease: "easeOut" }
        }
        className="relative z-10 flex flex-col items-center justify-center text-center select-none pointer-events-none px-4"
      >
        {/* ── Top Eyebrow: Welcome to Sri Lanka ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-2 sm:mb-3"
        >
          <span className="text-xs sm:text-sm md:text-base font-extrabold uppercase tracking-[0.4em] text-[#FF6500] block">
            Welcome to Sri Lanka
          </span>
        </motion.div>

        {/* ── Centerpiece: Majestic Elephant & Sri Lanka Map Silhouette ── */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative flex items-center justify-center my-1 max-w-[90vw] sm:max-w-[620px] md:max-w-[700px] lg:max-w-[780px]"
        >
          <img
            src="/sri-lanka-elephant-hero-feathered.png"
            alt="Welcome to Sri Lanka - Ominiyet Villa"
            className="w-full h-auto object-contain relative z-10"
          />
        </motion.div>

        {/* ── Bottom Brand Label ── */}
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="relative z-10 mt-1 sm:mt-2"
        >
          <span className="text-2xl sm:text-3xl md:text-4xl font-black tracking-[0.25em] text-white leading-none block">
            OMINIYET<span className="text-[#FF6500]">.</span>
          </span>
          <span className="text-[10px] sm:text-xs font-semibold tracking-[0.45em] uppercase text-emerald-400 mt-2 block">
            Luxury Villa & Island Expeditions
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
