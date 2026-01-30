# 🍛 Aahar Scanner - Indian Food Nutrition Analyzer

A beautiful web application that uses AI to identify Indian dishes from photos and provides detailed nutritional information. Built with Hugging Face AI, JavaScript, HTML, and CSS, designed to be hosted on Netlify.

## ✨ Features

- 📸 Upload or drag-and-drop food images
- 🤖 AI-powered food recognition using Hugging Face models
- 🍽️ Detailed nutrition information (calories, protein, carbs, fats, fiber, sodium)
- 🥗 Ingredient lists for common Indian dishes
- 💡 Health insights and recommendations
- 📱 Fully responsive design
- 🎨 Beautiful UI inspired by Indian aesthetics

## 🚀 Why This Solution Solves CORS Issues

The main challenge with using Hugging Face API directly from the browser is **CORS (Cross-Origin Resource Sharing)** restrictions. Hugging Face API doesn't allow direct browser requests.

### The Solution: Netlify Functions

This project uses **Netlify Functions** as a backend proxy:

```
Browser → Netlify Function → Hugging Face API
                ↓
            (No CORS!)
```

**How it works:**
1. Your frontend JavaScript sends the image to your Netlify Function (same domain = no CORS)
2. The Netlify Function (running on the server) calls Hugging Face API
3. Server-to-server communication = no CORS restrictions
4. The function returns the data back to your frontend

## 📁 Project Structure

```
aahar-scanner/
├── index.html              # Main HTML file
├── style.css               # Styling with Indian-inspired design
├── script.js               # Frontend JavaScript
├── netlify/
│   └── functions/
│       └── analyze-food.js # Netlify Function (solves CORS!)
├── netlify.toml            # Netlify configuration
├── package.json            # Dependencies
└── README.md              # This file
```

## 🛠️ Setup Instructions

### Prerequisites

- A [Netlify](https://www.netlify.com/) account (free)
- A [Hugging Face](https://huggingface.co/) account (free)

### Step 1: Get Your Hugging Face API Key

1. Go to [Hugging Face](https://huggingface.co/)
2. Sign up or log in
3. Go to Settings → Access Tokens
4. Click "New token"
5. Give it a name and select "Read" permission
6. Copy your API key (starts with `hf_...`)

### Step 2: Deploy to Netlify

#### Option A: Deploy via Netlify UI (Easiest)

1. Push your code to GitHub
2. Log in to [Netlify](https://app.netlify.com/)
3. Click "Add new site" → "Import an existing project"
4. Connect to your GitHub repository
5. Netlify will auto-detect the settings
6. **IMPORTANT**: Add environment variable:
   - Go to Site settings → Environment variables
   - Add variable: `HUGGING_FACE_API_KEY`
   - Paste your Hugging Face API key
7. Click "Deploy site"

#### Option B: Deploy via Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Initialize and deploy
netlify init
netlify deploy --prod

# Add environment variable
netlify env:set HUGGING_FACE_API_KEY "your-api-key-here"
```

### Step 3: Test Your Site

1. Visit your Netlify URL (e.g., `https://your-site.netlify.app`)
2. Upload an image of Indian food
3. Click "Analyze Nutrition"
4. View the results!

## 🔧 Local Development

To test locally with Netlify Functions:

```bash
# Install dependencies
npm install

# Install Netlify CLI globally
npm install -g netlify-cli

# Create .env file
echo "HUGGING_FACE_API_KEY=your_api_key_here" > .env

# Start local dev server
netlify dev
```

This will start a local server at `http://localhost:8888` with working Netlify Functions.

## 🎯 How the CORS Fix Works

### The Problem

```javascript
// ❌ This DOESN'T work (CORS error)
fetch('https://api-inference.huggingface.co/models/...', {
    headers: { 'Authorization': 'Bearer YOUR_KEY' }
})
```

### The Solution

```javascript
// ✅ This WORKS (no CORS)
fetch('/.netlify/functions/analyze-food', {
    method: 'POST',
    body: JSON.stringify({ image: base64Image })
})
```

The Netlify Function handles the API call server-side, where CORS doesn't apply!

## 🔑 Environment Variables

Add these in Netlify Dashboard (Site settings → Environment variables):

| Variable | Description | Required |
|----------|-------------|----------|
| `HUGGING_FACE_API_KEY` | Your Hugging Face API token | Yes |

## 🍛 Supported Indian Foods

The app includes nutrition data for:
- Biryani
- Dal (Lentils)
- Paneer dishes
- Roti/Chapati
- Samosa
- Dosa
- Various curries

Additional foods are recognized and matched to similar dishes.

## 🎨 Customization

### Change the Color Scheme

Edit `style.css` CSS variables:

```css
:root {
    --saffron: #FF9933;
    --deep-orange: #E65100;
    --turmeric: #FFB300;
    /* ... customize colors ... */
}
```

### Add More Food Data

Edit the `indianFoodNutrition` object in `netlify/functions/analyze-food.js`:

```javascript
const indianFoodNutrition = {
    'your-dish': {
        calories: '250 kcal',
        protein: '12g',
        // ... add nutrition data
    }
};
```

### Use Different AI Model

In `analyze-food.js`, change the Hugging Face model:

```javascript
const response = await fetch(
    'https://api-inference.huggingface.co/models/YOUR-MODEL-HERE',
    // ...
);
```

Popular food classification models:
- `nateraw/food` (default)
- `Kaludi/food-category-classification-v2.0`
- `julien-c/hotdog-not-hotdog` (fun!)

## 🐛 Troubleshooting

### "Analysis failed" error

1. Check if your Hugging Face API key is correctly set in Netlify environment variables
2. Wait 20-30 seconds after deploying (model needs to load)
3. Check Netlify Function logs: Site → Functions → analyze-food

### CORS errors still appearing

- Make sure you're using the Netlify Function endpoint (`/.netlify/functions/analyze-food`)
- Don't call Hugging Face API directly from frontend JavaScript
- Verify `netlify.toml` is in root directory

### Function timeout

- First request may take 20-30 seconds (model loading)
- Subsequent requests are faster
- Consider upgrading Netlify plan for faster cold starts

## 📝 License

MIT License - feel free to use this project for learning or commercial purposes!

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Add more Indian dishes to the database
- Improve the UI/UX
- Add new features (ingredient detection, recipe suggestions, etc.)

## 🙏 Credits

- AI powered by [Hugging Face](https://huggingface.co/)
- Hosted on [Netlify](https://www.netlify.com/)
- Fonts: Playfair Display & DM Sans from Google Fonts

---

Made with ❤️ for Indian food lovers everywhere!
