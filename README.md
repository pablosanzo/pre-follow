# Twitter Prefollow Extension

A Chrome extension that adds a 3-step confirmation process before following users on Twitter/X, helping you avoid accidental follows and encouraging more thoughtful social media interactions.

## 🚀 Features

- **3-Step Follow Process**: Requires 3 clicks to follow someone:
  1. "Prefollow (1 of 2)"
  2. "Prefollow (2 of 2)" 
  3. "Follow" (actual follow action)
- **Per-User Tracking**: Each user has their own independent prefollow progress
- **Persistent Storage**: Your prefollow progress is saved across browser sessions
- **Unfollow Reset**: If you unfollow someone, their prefollow counter resets for next time
- **Native Styling**: Buttons look exactly like Twitter's original buttons
- **Cross-Platform**: Works on both twitter.com and x.com

## 📦 Installation

### Manual Installation (Developer Mode)

1. **Download the Extension**
   - Clone this repository or download as ZIP
   - Extract to a folder on your computer

2. **Enable Developer Mode in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Toggle "Developer mode" in the top right corner

3. **Load the Extension**
   - Click "Load unpacked"
   - Select the folder containing `manifest.json` and `content.js`
   - The extension should now appear in your extensions list

4. **Start Using**
   - Navigate to Twitter/X
   - Try following someone - you'll see the 3-step process in action!

## 🎯 How It Works

### Normal Flow
1. Visit any Twitter/X profile
2. Click the Follow button → shows "Prefollow (1 of 2)"
3. Click again → shows "Prefollow (2 of 2)"
4. Click a third time → actually follows the user

### After Unfollowing
- If you unfollow someone and want to follow them again
- The process resets and you'll go through all 3 steps again

### Multiple Users
- Each user has their own independent prefollow counter
- You can be at different stages with different users simultaneously

## 🛠️ Technical Details

- **Permissions**: Only requires storage and access to Twitter/X domains
- **Privacy**: All data stored locally in your browser - nothing sent to external servers
- **Performance**: Lightweight overlay system that doesn't interfere with Twitter's native functionality
- **Compatibility**: Works with Twitter's dynamic content loading and updates

## 📁 File Structure

```
twitter-prefollow/
├── manifest.json    # Extension configuration
├── content.js      # Main extension logic
└── README.md       # This file
```

## 🔒 Privacy & Security

- **No data collection**: The extension doesn't collect or transmit any personal data
- **Local storage only**: All prefollow progress is stored locally in your browser
- **Minimal permissions**: Only requests necessary permissions for functionality
- **Open source**: Full source code is available for review

## 🤝 Contributing

Feel free to submit issues, feature requests, or pull requests. This extension was built to help create more intentional social media habits.

## 📄 License

This project is open source and available under the MIT License.

## ⚠️ Disclaimer

This extension is not affiliated with Twitter/X. It's an independent tool designed to enhance user experience and promote thoughtful social media engagement.