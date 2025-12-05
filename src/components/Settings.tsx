import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';

interface SettingsProps {
  onClose: () => void;
}

export const Settings = ({ onClose }: SettingsProps) => {
  const { effectsEnabled, toggleEffects } = useGameStore();

  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-zinc-900 border-2 border-zinc-700 rounded-xl p-8 max-w-md w-full"
        role="dialog"
        aria-labelledby="settings-title"
      >
        <h2 id="settings-title" className="text-2xl font-bold text-white mb-6">
          Settings
        </h2>

        <div className="space-y-6">
          {/* Effects Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <label htmlFor="effects-toggle" className="text-white font-medium block mb-1">
                Visual Effects
              </label>
              <p className="text-sm text-zinc-400">
                Screen shake, flashing, and filters
              </p>
            </div>
            <button
              id="effects-toggle"
              onClick={toggleEffects}
              className={`
                relative w-14 h-8 rounded-full transition-colors
                focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-zinc-900
                ${effectsEnabled ? 'bg-blue-500' : 'bg-zinc-700'}
              `}
              role="switch"
              aria-checked={effectsEnabled}
              aria-label="Toggle visual effects"
            >
              <motion.div
                animate={{ x: effectsEnabled ? 24 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="absolute top-1 w-6 h-6 bg-white rounded-full"
              />
            </button>
          </div>

          {/* Info */}
          <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4">
            <p className="text-sm text-zinc-300">
              {effectsEnabled 
                ? '⚠️ Effects are currently enabled. Disable them if you experience discomfort.'
                : '✓ Effects are disabled. You can enable them anytime for the full experience.'
              }
            </p>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onClose}
          className="
            w-full mt-6 px-6 py-3 rounded-lg font-bold
            bg-zinc-800 text-white border border-zinc-700
            hover:bg-zinc-700
            focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-zinc-900
            transition-colors
          "
        >
          Close
        </motion.button>
      </motion.div>
    </div>
  );
};
