"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import Snowfall from "react-snowfall";

export default function Home() {
  const [code, setCode] = useState("");
  const [opened, setOpened] = useState(false);
  const [loading, setLoading] = useState(false);
  const [secretSanta, setSecretSanta] = useState("Vansh");

  const unlockGift = async () => {
    if (!code.trim()) {
      alert('Please enter a code 🎄');
      return;
    }

    console.log('Sending code:', `"${code}"`);
    setLoading(true);
    
    try {
      const response = await fetch('/api/unlock', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      const responseText = await response.text();
      console.log('Raw response:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
        console.log('Parsed data:', data);
      } catch (parseError) {
        console.error('Failed to parse JSON:', parseError);
        alert('Server returned invalid response');
        return;
      }

      if (data.success) {
        console.log('Success! Setting secret santa:', data.secret);
        setSecretSanta(data.secret);
        setOpened(true);
      } else {
        console.log('Failed with error:', data.error);
        alert(data.error || 'Unknown error');
      }
    } catch (error) {
      console.error('Network error:', error);
      alert('Something went wrong! Please try again 🎅');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden">
      {/* BACKGROUND */}
      <Image
        src="/assets/bg-winter-room.jpg"
        alt="Background"
        fill
        className="object-cover"
        priority
      />

      {/* SNOW */}
      <Snowfall snowflakeCount={120} />

      {/* SLEIGH ANIMATION - UP AND DOWN ACROSS SCREEN */}
      <motion.div
        className="absolute top-16 z-30"
        initial={{ x: -100, y: 0 }}
        animate={{ 
          x: '110vw',
          y: [0, -60, 0, 80, 0, -40, 0, 100, 0, -30, 0, 70, 0, -50, 0]
        }}
        transition={{
          x: { duration: 8, repeat: Infinity, ease: 'linear' },
          y: { duration: 8, repeat: Infinity, ease: 'easeInOut' }
        }}
      >
        <div className="flex items-center">
          <Image
            src="/assets/sleigh2.png"
            alt="Santa in Sleigh"
            width={380}
            height={380}
            className="transform scale-x-[1]"
          />
        </div>
      </motion.div>

     

      {/* CHRISTMAS TREE (LEFT SHIFTED VIA CODE) */}
      <div className="absolute left-1/2 -translate-x-[-450px] -translate-y-[-100px] z-20">
        <Image src="/assets/tree.png" alt="Tree" width={500} height={900} />
      </div>

            {/* CHRISTMAS TREE (LEFT SHIFTED VIA CODE) */}
            <div className="absolute left-1/2 -translate-x-[-450px] -translate-y-[-100px] z-20">
        <Image src="/assets/tree.png" alt="Tree" width={500} height={900} />
      </div>

      {/* ELF 1 - BOTTOM LEFT OF WINDOW */}
      <motion.div
        className="absolute bottom-8 left-8 z-25"
        initial={{ scale: 0.8, rotate: -5 }}
        animate={{ 
          scale: [0.8, 0.9, 0.8],
          rotate: [-5, 5, -5],
          y: [0, -10, 0]
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      >
        <Image
          src="/assets/elf2.png"
          alt="Christmas Elf 1"
          width={150}
          height={150}
        />
      </motion.div>

      {/* ELF 2 - NEAR GIFT BOX */}
      <motion.div
        className="absolute bottom-32 right-150 bottom-20 z-25"
        initial={{ scale: 0.9, rotate: 3 }}
        animate={{ 
          scale: [0.9, 1, 0.9],
          rotate: [3, -3, 3],
          x: [0, 15, 0]
        }}
        transition={{
          duration: 2.5,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 1
        }}
      >
        <Image
          src="/assets/elf1.png"
          alt="Christmas Elf 2"
          width={140}
          height={140}
        />
      </motion.div>


      {/* GIFT BOX CENTER */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center">
        <motion.div
          whileHover={{ scale: 1.1, y: -5 }}
          whileTap={{ scale: 0.95 }}
          initial={{ scale: 0.8, y: 20 }}
          animate={{
            scale: opened ? 1.1 : [1, 1.05, 1],
            y: opened ? -10 : [0, -5, 0],
            rotateZ: opened ? [0, -2, 2, 0] : 0,
          }}
          transition={{
            scale: {
              duration: 0.6,
              repeat: opened ? 0 : Infinity,
              repeatDelay: 2,
            },
            y: { duration: 0.6, repeat: opened ? 0 : Infinity, repeatDelay: 2 },
            rotateZ: { duration: 0.8, repeat: opened ? 1 : 0 },
          }}
        >
          <Image
            src={opened ? "/assets/gift-open.png" : "/assets/gift-closed.png"}
            alt="Gift"
            width={420}
            height={420}
          />
        </motion.div>

        {!opened ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="mt-6 flex flex-col items-center gap-3"
          >
            {/* CODE INPUT */}
            <motion.input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="🎄 ENTER SECRET CODE 🎄"
              whileFocus={{ scale: 1.05 }}
              disabled={loading}
              className="px-8 py-4 text-xl font-bold rounded-2xl text-center outline-none 
                         bg-gradient-to-br from-red-600/90 to-green-600/90 
                         backdrop-blur-md border-2 border-white/30
                         text-white placeholder-white/80
                         shadow-2xl shadow-red-500/30
                         focus:border-yellow-300/60 focus:shadow-yellow-300/40
                         transition-all duration-300
                         disabled:opacity-50"
            />

            <motion.button
              onClick={unlockGift}
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.05, y: loading ? 0 : -2 }}
              whileTap={{ scale: loading ? 1 : 0.95 }}
              className="px-10 py-4 bg-gradient-to-r from-yellow-400 to-yellow-600 
                         text-red-800 font-bold rounded-2xl text-lg
                         shadow-2xl shadow-yellow-500/40
                         border-2 border-yellow-300/50
                         hover:shadow-yellow-400/60 hover:border-yellow-200
                         transition-all duration-300
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "🎁 UNLOCKING... 🎁" : "🎁 UNLOCK GIFT 🎁"}
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
            className="mt-6 bg-gradient-to-br from-white to-green-100 
                       px-8 py-6 rounded-2xl text-xl font-bold text-center
                       shadow-2xl shadow-green-500/30 border-2 border-green-300/50
                       backdrop-blur-md"
          >
            🎉 {secretSanta} is your Secret Santa! 🎅
          </motion.div>
        )}
      </div>
    </main>
  );
}
