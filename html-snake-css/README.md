# Snake Game

A classic Snake game built with HTML5, CSS3, and vanilla JavaScript.

## Features

- Classic snake gameplay
- Responsive design
- Score tracking with local storage
- Multiple difficulty levels (Easy, Medium, Hard, Extreme)
- Smooth animations and modern UI
- Keyboard controls (Arrow keys or WASD)
- Pause/Resume functionality
- Game Over screen with score display

## How to Play

1. Press "Start Game" to begin
2. Use Arrow Keys or WASD to control the snake
3. Eat the red food to grow and earn points
4. Avoid hitting the walls or yourself
5. Press Space to pause/resume the game

## Controls

- **Arrow Up / W**: Move Up
- **Arrow Down / S**: Move Down
- **Arrow Left / A**: Move Left
- **Arrow Right / D**: Move Right
- **Space**: Pause/Resume

## Difficulty Levels

- **Easy**: Slower speed, perfect for beginners
- **Medium**: Standard speed, balanced gameplay
- **Hard**: Fast-paced, challenging
- **Extreme**: Very fast, for expert players

## Local Development

Simply open `index.html` in a modern web browser to play the game.

Alternatively, you can use a local server:

```bash
# Using Python 3
python3 -m http.server 8000

# Using Node.js (http-server)
npx http-server

# Using PHP
php -S localhost:8000
```

Then navigate to `http://localhost:8000` in your browser.

## Deployment

This game can be deployed to any static hosting service:

- **GitHub Pages**: Push to GitHub and enable GitHub Pages
- **Netlify**: Drag and drop the folder or connect your Git repository
- **Vercel**: Deploy with a single command or connect your repository
- **Surge**: Run `surge` in the project directory

## Technologies Used

- HTML5 Canvas for game rendering
- CSS3 for styling and animations
- Vanilla JavaScript (ES6+)
- LocalStorage for high score persistence

## Browser Compatibility

Works on all modern browsers:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Opera (latest)

## License

MIT License - Feel free to use and modify as you wish!
