# 🎃 Evil Kiro: Kiro vs Maths 👻

> *Survive the mathematical nightmare. Solve problems before time runs out.*

A haunting, cyberpunk survival math game built for the Kiroween Hackathon. Face Evil Kiro in three deadly game modes where your mathematical skills are the only thing standing between you and game over.

![Evil Kiro Banner](public/assets/kiro_icon.png)

## 🎮 Game Modes

### ⚡ Rapid Fire - Survival Arithmetic
Solve arithmetic problems as fast as you can. Each correct answer adds precious seconds to your countdown timer, while mistakes cost you lives. The difficulty scales as your score increases:
- **Level 1** (0-10 pts): Simple addition/subtraction
- **Level 2** (11-20 pts): Multiplication introduced
- **Level 3** (21+ pts): All operators, negative results

### 🔲 Grid Lock - Spatial Logic Puzzles
Crossword-style mathematical grids where you must place numbers to satisfy both horizontal and vertical equations. Complete the entire grid correctly to earn 50 points and advance to the next puzzle.

### 🔢 Essentials - Number Theory Challenges
Test your knowledge of fundamental number theory:
- **LCM** (Least Common Multiple)
- **GCD** (Greatest Common Divisor)
- **Prime Factorization**

## ✨ Features

- 🎯 **Three Unique Game Modes** - Each with distinct mechanics and challenges
- ❤️ **Lives System** - Three chances represented by animated Kiro icons
- 📊 **PPM Scoring** - Performance measured in Problems Per Minute
- ⏱️ **Configurable Time Limits** - Choose 15s, 30s, 1m, or 2m per mode
- 🏆 **High Score Tracking** - Persistent high scores for each game mode
- 🎨 **Atmospheric Design** - Dark cyberpunk aesthetic with haunting visuals
- 🎵 **Background Audio** - Horror ambience to set the mood
- ♿ **Accessibility** - Toggle visual effects, keyboard navigation support
- 💾 **Persistent Progress** - LocalStorage saves your settings and high scores

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/reharsh/kirovsmath
cd kiro-vs-maths

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:5173` to play!

### Build for Production

```bash
# Build optimized production bundle
npm run build

# Preview production build
npm run preview
```

## 🛠️ Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Zustand** - State management
- **Framer Motion** - Smooth animations
- **Tailwind CSS 4** - Styling
- **Vite** - Build tool
- **Vitest** - Testing framework

## 🎯 How to Play

1. **Select a Game Mode** - Choose from Rapid Fire, Grid Lock, or Essentials
2. **Set Your Time Limit** - Pick your challenge duration (15s to 2m)
3. **Solve Problems** - Answer correctly to gain time and points
4. **Survive** - Don't let the timer hit zero or lose all three lives
5. **Beat Your High Score** - Track your PPM and improve over time

### Controls

- **Mouse/Touch** - Click to select and interact
- **Keyboard** - Type answers and press Enter to submit
- **Escape** - Pause game or return to menu
- **Tab** - Navigate between elements

## 📁 Project Structure

```
kiro-vs-maths/
├── .kiro/
│   └── specs/                    # Kiro spec-driven development files
│       ├── death-vs-math/        # Initial game spec
│       └── game-functionality-improvements/  # Enhancement spec
├── public/
│   └── assets/                   # Images, audio, cursors
├── src/
│   ├── components/               # React components
│   │   ├── Menu.tsx             # Main menu
│   │   ├── GameLayout.tsx       # Game container
│   │   ├── RapidFire.tsx        # Rapid Fire mode
│   │   ├── GridPuzzle.tsx       # Grid Lock mode
│   │   ├── Essentials.tsx       # Essentials mode
│   │   ├── LivesDisplay.tsx     # Lives system
│   │   └── ...
│   ├── store/
│   │   └── gameStore.ts         # Zustand state management
│   ├── hooks/
│   │   └── useTimer.ts          # Timer hook
│   ├── utils/                   # Utility functions
│   ├── data/                    # Game data (puzzles, etc.)
│   ├── App.tsx                  # Main app component
│   └── main.tsx                 # Entry point
├── package.json
└── vite.config.ts
```

## 🧪 Testing

```bash
# Run tests once
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui
```

The project uses:
- **Unit tests** for component rendering and utility functions
- **Property-based testing** design with `fast-check` for mathematical validation

## 🎨 Customization

### Adding New Puzzles

Edit `src/data/gridPuzzles.ts` to add new Grid Lock puzzles:

```typescript
{
  id: "puzzle-001",
  size: 4,
  layout: [
    ["8", "×", "X", "=", "56"],
    // ... more rows
  ],
  tiles: [7, 2, 7],
  solution: { "0-2": 7, "2-0": 7, "4-2": 2 }
}
```

### Adjusting Difficulty

Modify difficulty scaling in `src/components/RapidFire.tsx`:

```typescript
const getDifficultyParams = (score: number) => {
  if (score < 11) return { max: 20, operators: ['+', '-'] };
  if (score < 21) return { max: 50, operators: ['+', '-', '*'] };
  return { max: 50, operators: ['+', '-', '*', '/'], allowNegative: true };
};
```

## 🏗️ Built with Kiro

This project showcases **Kiro's spec-driven development** workflow:

- **2 comprehensive specs** with 18 requirements
- **48 correctness properties** for formal verification
- **Detailed design documents** with architecture diagrams
- **Hybrid approach** combining specs with vibe coding

See `.kiro/specs/` for the complete specifications.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🎃 Kiroween Hackathon

Built for the Kiroween Hackathon 2024 - **Costume Contest** category.

**Theme:** Haunting user interface that's polished and unforgettable  
**Category:** Costume Contest  
**Built with:** Kiro AI-powered IDE

## 🙏 Acknowledgments

- Kiro team for the amazing AI-powered development experience
- Kiroween hackathon for the inspiration
- The open-source community for the incredible tools

## 📧 Contact

Have questions or feedback? Open an issue or reach out!

---

**Built with 🎃 for Kiroween 2024**  
*Math meets horror. Survive if you can.* 👻
