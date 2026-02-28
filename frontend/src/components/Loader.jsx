import { motion } from "framer-motion";
import { Play } from "lucide-react";

export default function Loader() {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#0a0a1a] to-black gap-5">
      {/* Branded spinner */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
        className="relative"
      >
        {/* Outer ring */}
        <div className="w-14 h-14 rounded-full border-2 border-white/5" />
        {/* Spinning arc */}
        <div
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary border-r-primary/40"
          style={{ borderWidth: "2px" }}
        />
      </motion.div>

      {/* Branding */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex items-center gap-2"
      >
        <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
          <Play size={10} className="text-white ml-0.5" fill="white" />
        </div>
        <span className="text-white/40 text-sm font-medium tracking-wide">
          Skillcase Shorts
        </span>
      </motion.div>
    </div>
  );
}
