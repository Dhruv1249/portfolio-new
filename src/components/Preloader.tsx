"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PROFILE } from "@/data/portfolio";

let hasPlayedBoot = false;

export function Preloader({ onComplete }: { onComplete?: () => void }) {
  const [phase, setPhase] = useState<"slit" | "portal" | "expand" | "done">(() =>
    hasPlayedBoot ? "done" : "slit"
  );
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (hasPlayedBoot) {
      onCompleteRef.current?.();
      return;
    }

    const t1 = setTimeout(() => setPhase("portal"), 280);
    const t2 = setTimeout(() => setPhase("expand"), 820);
    const t3 = setTimeout(() => {
      hasPlayedBoot = true;
      setPhase("done");
      onCompleteRef.current?.();
    }, 1420);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <AnimatePresence>
      <motion.div
        key="metalab-preloader"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-white text-black"
        aria-hidden="true"
      >
        {/* Flanking Editorial Text (left & right of the center portal slit) */}
        <motion.div
          animate={{
            opacity: phase === "expand" ? 0 : 1,
            x: phase === "portal" ? -12 : 0,
          }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-between px-6 md:px-14"
        >
          <span className="font-editorial text-2xl md:text-4xl font-light tracking-tight">
            {PROFILE.brand}
          </span>
          <span className="font-mono-tech text-[11px] uppercase tracking-widest text-neutral-500">
            Systems · AI · Craft
          </span>
        </motion.div>

        {/* Center Dark Portal Cutout expanding from 2px vertical slit -> 33.33vw rounded frame -> 100vw x 100vh */}
        <motion.div
          initial={{
            width: "2px",
            height: "77.8vh",
            borderRadius: "16px",
          }}
          animate={
            phase === "slit"
              ? {
                  width: "2px",
                  height: "77.8vh",
                  borderRadius: "16px",
                }
              : phase === "portal"
                ? {
                    width: "33.333vw",
                    height: "77.8vh",
                    borderRadius: "16px",
                  }
                : {
                    width: "100vw",
                    height: "100vh",
                    borderRadius: "0px",
                  }
          }
          transition={{
            duration: phase === "portal" ? 0.52 : 0.58,
            ease: [0.76, 0, 0.24, 1],
          }}
          className="relative overflow-hidden bg-black shadow-2xl"
        >
          {/* Inner glowing dark-indigo pulse visible inside the expanding slit */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(88,77,255,0.45),rgba(16,0,55,0.65)_45%,rgba(0,0,0,1)_85%)]" />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
