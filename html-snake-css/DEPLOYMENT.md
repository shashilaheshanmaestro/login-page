# Deployment Guide

This Snake game is a static website and can be deployed to various platforms. Here are several options:

## Option 1: GitHub Pages (Recommended)

1. **Push your code to GitHub** (already done)
   
2. **Enable GitHub Pages:**
   - Go to your repository on GitHub: https://github.com/shashilaheshanmaestro/login-page
   - Navigate to Settings > Pages
   - Under "Source", select your branch (feature/opencode-cid_22bbf87e or merge to main)
   - Select the root folder (`/`)
   - Click "Save"
   - Your site will be live at: `https://shashilaheshanmaestro.github.io/login-page/`

3. **Alternative: Use a custom branch for deployment**
   ```bash
   # Create and switch to gh-pages branch
   git checkout -b gh-pages
   
   # Copy only the necessary files
   git add index.html styles.css game.js README.md
   git commit -m "Deploy to GitHub Pages"
   git push -u origin gh-pages
   ```

## Option 2: Netlify

### Method A: Drag and Drop
1. Go to https://app.netlify.com/drop
2. Drag and drop the project folder
3. Your site will be live instantly with a random URL
4. You can customize the URL or add a custom domain

### Method B: Git Integration
1. Go to https://app.netlify.com
2. Click "Add new site" > "Import an existing project"
3. Connect your GitHub account
4. Select your repository
5. Configure build settings (leave empty for static site)
6. Click "Deploy site"

**Netlify CLI:**
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
cd html-snake-css
netlify deploy --prod
```

## Option 3: Vercel

1. Go to https://vercel.com
2. Click "Add New" > "Project"
3. Import your GitHub repository
4. Configure project (auto-detected as static)
5. Click "Deploy"

**Vercel CLI:**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd html-snake-css
vercel --prod
```

## Option 4: Surge

```bash
# Install Surge
npm install -g surge

# Deploy
cd html-snake-css
surge

# Follow the prompts to choose a domain
# Example: snake-game-awesome.surge.sh
```

## Option 5: Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize
firebase init hosting

# Deploy
firebase deploy
```

## Option 6: Cloudflare Pages

1. Go to https://pages.cloudflare.com
2. Click "Create a project"
3. Connect your GitHub account
4. Select your repository
5. Configure build settings:
   - Build command: (leave empty)
   - Build output directory: `/`
6. Click "Save and Deploy"

## Local Testing

Before deploying, test locally:

```bash
# Using Python
python3 -m http.server 8000

# Using Node.js
npx http-server -p 8000

# Using npm script
npm start
```

Then open http://localhost:8000 in your browser.

## Post-Deployment

After deployment, you should:
1. Test all game functionality
2. Check responsive design on different devices
3. Verify high score persistence
4. Test all difficulty levels
5. Share your game URL!

## Custom Domain (Optional)

Most platforms support custom domains:
- **GitHub Pages**: Settings > Pages > Custom domain
- **Netlify**: Site settings > Domain management
- **Vercel**: Project settings > Domains
- **Surge**: Use `surge --domain yourdomain.com`

## SSL/HTTPS

All recommended platforms provide free SSL certificates automatically.

## Performance Tips

1. The game is lightweight and requires no optimization
2. All platforms offer global CDN distribution
3. Browser caching is handled automatically
4. No build process required

## Troubleshooting

If the game doesn't load:
1. Check browser console for errors
2. Verify all files (index.html, styles.css, game.js) are deployed
3. Check if the platform supports static file serving
4. Clear browser cache and reload

## Need Help?

- GitHub Pages: https://docs.github.com/pages
- Netlify: https://docs.netlify.com
- Vercel: https://vercel.com/docs
- Surge: https://surge.sh/help
