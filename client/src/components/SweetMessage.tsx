import { motion, AnimatePresence } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";

interface SweetMessageProps {
  show: boolean;
  type: "hug" | "kiss";
  message: string;
}

export default function SweetMessage({ show, type, message }: SweetMessageProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: -50 }}
          exit={{ opacity: 0, scale: 0.5, y: -100 }}
          className="fixed left-1/2 top-1/2 z-[100] -translate-x-1/2 -translate-y-1/2"
        >
          <div className="flex flex-col items-center gap-4">
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: type === "hug" ? [0, 5, -5, 0] : [0, 10, -10, 0],
              }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="rounded-full bg-primary/20 p-6 backdrop-blur-xl ring-4 ring-primary/30"
            >
              {type === "hug" ? (
                <Heart className="h-16 w-16 fill-primary text-primary" />
              ) : (
                <Sparkles className="h-16 w-16 text-accent" />
              )}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-primary/20 bg-card/90 px-6 py-3 shadow-premium backdrop-blur-md"
            >
              <p className="font-display text-xl font-medium text-primary">{message}</p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
