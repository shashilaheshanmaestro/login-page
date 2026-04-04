# Snake Game

A modern, responsive implementation of the classic Snake game built with vanilla JavaScript, HTML5 Canvas, and CSS3.

## Features

- **Classic Gameplay**: Control the snake, eat food, grow longer, and avoid collisions
- **Progressive Difficulty**: Speed increases every 5 points (level system)
- **Score Tracking**: Local storage saves your high score
- **Responsive Design**: Fully playable on desktop, tablet, and mobile devices
- **Multiple Control Options**:
  - Desktop: Arrow keys or WASD
  - Mobile: Swipe gestures or on-screen D-pad
  - Keyboard: Spacebar to pause/resume
- **Smooth Animations**: Pulsing food, gradient snake body, and smooth transitions
- **Modern UI**: Dark theme with clean, professional design

## Game Controls

### Desktop
- **Arrow Keys** or **WASD**: Move the snake (Up, Down, Left, Right)
- **Spacebar**: Pause/Resume game
- **Buttons**: Click Start, Pause, or Play Again buttons

### Mobile
- **Swipe**: Swipe in any direction to control the snake
- **D-pad**: Use on-screen directional buttons
- **Tap**: Tap buttons to start, pause, or restart

## Game Rules

1. Use the controls to guide the snake around the board
2. Eat the red food to grow longer and score points
3. Each food item = 1 point
4. Every 5 points increases the difficulty level (snake moves faster)
5. Avoid hitting the walls or yourself
6. Try to beat your high score!

## Installation & Setup

### Option 1: Open Locally

1. Clone or download this repository
2. Open `index.html` in any modern web browser
3. Start playing!

```bash
# Clone the repository
git clone <your-repo-url>
cd small-snake

# Open in browser (macOS)
open index.html

# Or simply double-click index.html
```

### Option 2: Deploy to GitHub Pages

1. **Create a GitHub repository** for your game

2. **Initialize git and push your code**:
```bash
cd small-snake
git init
git add .
git commit -m "Initial commit: Snake game implementation"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/snake-game.git
git push -u origin main
```

3. **Enable GitHub Pages**:
   - Go to your repository on GitHub
   - Click on **Settings**
   - Scroll down to **Pages** section (left sidebar)
   - Under "Source", select **main** branch
   - Click **Save**
   - Your game will be live at: `https://YOUR-USERNAME.github.io/snake-game/`

### Option 3: Deploy to Netlify

1. **Using Netlify CLI**:
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
cd small-snake
netlify deploy --prod
```

2. **Using Netlify Web Interface**:
   - Go to [netlify.com](https://netlify.com)
   - Drag and drop the `small-snake` folder
   - Your site is live!

### Option 4: Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd small-snake
vercel --prod
```

## File Structure

```
small-snake/
├── index.html      # Main HTML structure
├── styles.css      # Styling and responsive design
├── game.js         # Game logic and mechanics
└── README.md       # Documentation
```

## Technical Details

### Technologies Used
- **HTML5 Canvas**: For rendering the game graphics
- **CSS3**: Modern styling with flexbox, animations, and responsive design
- **Vanilla JavaScript**: Pure JS with ES6+ features, no frameworks needed
- **LocalStorage API**: For persisting high scores

### Browser Compatibility
- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

### Performance
- Optimized canvas rendering
- Efficient collision detection
- Smooth 60 FPS gameplay
- Minimal memory footprint

## Code Highlights

### Game Configuration
The game uses a centralized configuration object for easy customization:

```javascript
const CONFIG = {
    GRID_SIZE: 20,              // Size of each grid cell
    INITIAL_SPEED: 150,         // Starting game speed (ms)
    SPEED_INCREMENT: 10,        // Speed increase per level
    POINTS_PER_FOOD: 1,         // Points earned per food
    LEVEL_UP_INTERVAL: 5,       // Points needed to level up
    CANVAS_SIZE: 400            // Canvas dimensions
};
```

### Key Features Implementation

- **Collision Detection**: Efficient wall and self-collision checks (game.js:246-256)
- **Level System**: Progressive difficulty with speed increases (game.js:280-291)
- **Touch Controls**: Swipe gesture recognition for mobile (game.js:119-147)
- **High Score**: Persistent storage using localStorage (game.js:476-483)
- **Responsive Canvas**: Adapts to different screen sizes (styles.css:150-153)

## Customization

### Change Game Speed
Edit the `CONFIG` object in `game.js`:
```javascript
INITIAL_SPEED: 150,        // Lower = faster
SPEED_INCREMENT: 10,       // Increase for faster level progression
```

### Change Colors
Edit CSS variables in `styles.css`:
```css
:root {
    --primary-color: #4CAF50;      /* Snake color */
    --danger-color: #f44336;       /* Food color */
    --bg-color: #1a1a2e;          /* Background */
}
```

### Change Grid Size
Edit in `game.js`:
```javascript
GRID_SIZE: 20,             // Larger = bigger cells
CANVAS_SIZE: 400,          // Overall canvas size
```

## Development

### Running Locally
No build process required! Simply open `index.html` in a browser.

For a local server (optional):
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (with http-server)
npx http-server

# Then open http://localhost:8000
```

### Testing Checklist
- [ ] Game starts correctly
- [ ] Snake moves in all directions
- [ ] Food spawns in valid positions
- [ ] Collision detection works (walls and self)
- [ ] Score increases when eating food
- [ ] Level increases every 5 points
- [ ] High score persists after refresh
- [ ] Pause/resume works
- [ ] Game over screen displays
- [ ] Restart game works
- [ ] Mobile controls work (swipe and D-pad)
- [ ] Responsive on different screen sizes

## Future Enhancements

Potential features to add:
- [ ] Sound effects and music
- [ ] Multiple difficulty modes
- [ ] Power-ups (speed boost, invincibility)
- [ ] Obstacles and barriers
- [ ] Multiplayer mode
- [ ] Leaderboard (online)
- [ ] Different snake skins/themes
- [ ] Special food types with different effects

## License

This project is open source and available under the MIT License.

## Credits

Built with ❤️ using vanilla JavaScript.

## Support

If you encounter any issues or have suggestions:
1. Check that you're using a modern browser
2. Clear your browser cache
3. Try opening in an incognito/private window
4. Ensure JavaScript is enabled

---

**Enjoy playing Snake!** 🐍

Try to beat your high score and challenge your friends!
