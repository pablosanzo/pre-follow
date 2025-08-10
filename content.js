class TwitterPrefollow {
  constructor() {
    this.prefollowData = {};
    this.recentlyFollowed = new Set();
    this.overlayButtons = new Map();
    this.loadStoredData();
    this.init();
  }

  async loadStoredData() {
    try {
      const result = await chrome.storage.local.get(['prefollowData']);
      if (result.prefollowData) {
        this.prefollowData = result.prefollowData;
      }
    } catch (error) {
      // Silent fail
    }
  }

  async saveData() {
    try {
      await chrome.storage.local.set({ prefollowData: this.prefollowData });
    } catch (error) {
      // Silent fail
    }
  }

  init() {
    this.processButtons();
    
    const observer = new MutationObserver(() => {
      setTimeout(() => this.processButtons(), 100);
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    setInterval(() => {
      this.maintainOverlays();
      this.detectNewFollowButtons();
    }, 1000);
  }

  maintainOverlays() {
    const userId = this.getUserId();
    let hasVisibleOverlay = false;
    
    document.querySelectorAll('button').forEach(button => {
      const text = button.textContent?.trim();
      if (text && text.includes('Prefollow') && button.dataset.prefollowOverlay === 'true') {
        hasVisibleOverlay = true;
      }
    });
    
    if ((this.prefollowData[userId] !== undefined || this.recentlyFollowed.has(userId)) && !hasVisibleOverlay) {
      const currentCount = this.prefollowData[userId] || 0;
      if (currentCount >= 0 && currentCount < 3) {
        this.processButtons();
      }
    }
  }

  detectNewFollowButtons() {
    let foundNewFollowButtons = false;
    
    document.querySelectorAll('button').forEach(button => {
      const text = button.textContent?.trim();
      if (text === 'Follow' && !button.dataset.prefollowProcessed && !button.dataset.prefollowOverlay) {
        const buttonUserId = this.getUserIdFromButton(button);
        if (this.recentlyFollowed.has(buttonUserId)) {
          foundNewFollowButtons = true;
        }
      }
    });
    
    if (foundNewFollowButtons) {
      this.processButtons();
    }
  }

  processButtons() {
    const allButtons = document.querySelectorAll('button');
    const userId = this.getUserId();
    let unfollowDetected = false;
    
    allButtons.forEach((button) => {
      const text = button.textContent?.trim();
      
      if (button.dataset.prefollowOverlay === 'true' || 
          button.dataset.prefollowProcessed || 
          this.overlayButtons.has(button)) {
        return;
      }
      
      if (text === 'Follow') {
        const buttonUserId = this.getUserIdFromButton(button);
        const ariaLabel = button.getAttribute('aria-label') || '';
        
        if (ariaLabel.toLowerCase().includes('unfollow') || 
            ariaLabel.toLowerCase().includes('following')) {
          return;
        }
        
        if (this.recentlyFollowed.has(buttonUserId) && !unfollowDetected) {
          this.recentlyFollowed.delete(buttonUserId);
          delete this.prefollowData[buttonUserId];
          this.saveData();
          unfollowDetected = true;
          this.cleanupExistingOverlays();
        }
        
        this.setupOverlayButton(button, buttonUserId);
      }
    });
  }

  cleanupExistingOverlays() {
    document.querySelectorAll('button[data-prefollow-overlay="true"]').forEach(overlay => {
      if (overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
    });
    
    this.overlayButtons.clear();
    
    document.querySelectorAll('button').forEach(button => {
      if (button.dataset.prefollowProcessed) {
        button.dataset.prefollowProcessed = '';
        button.style.display = '';
      }
    });
  }

  getUserId() {
    const pathname = window.location.pathname;
    
    if (pathname.startsWith('/') && pathname.length > 1) {
      const parts = pathname.split('/');
      const username = parts[1];
      
      if (username && 
          !['home', 'explore', 'notifications', 'messages', 'i', 'settings'].includes(username)) {
        return username;
      }
    }
    
    return 'unknown_user';
  }

  getUserIdFromButton(button) {
    const ariaLabel = button.getAttribute('aria-label') || '';
    const followMatch = ariaLabel.match(/Follow @(\w+)/);
    if (followMatch) {
      return followMatch[1];
    }
    
    return this.getUserId();
  }

  setupOverlayButton(originalButton, userId = null) {
    const buttonUserId = userId || this.getUserIdFromButton(originalButton);
    const currentCount = this.prefollowData[buttonUserId] || 0;
    
    if (this.overlayButtons.has(originalButton)) {
      return;
    }
    
    originalButton.dataset.prefollowProcessed = 'true';
    originalButton.style.display = 'none';
    
    const overlayButton = originalButton.cloneNode(true);
    overlayButton.dataset.prefollowProcessed = '';
    overlayButton.style.display = '';
    overlayButton.dataset.prefollowOverlay = 'true';
    
    originalButton.parentNode.insertBefore(overlayButton, originalButton.nextSibling);
    this.overlayButtons.set(originalButton, overlayButton);
    
    setTimeout(() => {
      this.updateOverlayButtonText(overlayButton, currentCount);
    }, 10);
    
    const clickHandler = async (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      
      const count = this.prefollowData[buttonUserId] || 0;
      
      if (count < 2) {
        const newCount = count + 1;
        this.prefollowData[buttonUserId] = newCount;
        await this.saveData();
        this.updateOverlayButtonText(overlayButton, newCount);
      } else {
        delete this.prefollowData[buttonUserId];
        this.recentlyFollowed.add(buttonUserId);
        
        setTimeout(() => {
          this.recentlyFollowed.delete(buttonUserId);
        }, 10000);
        
        await this.saveData();
        this.removeOverlay(originalButton);
        originalButton.click();
      }
    };
    
    overlayButton.addEventListener('click', clickHandler, { capture: true });
  }

  updateOverlayButtonText(overlayButton, count) {
    const spans = overlayButton.querySelectorAll('span');
    let textSpan = null;
    
    spans.forEach((span) => {
      const text = span.textContent?.trim();
      if (text === 'Follow' || text.includes('Prefollow')) {
        textSpan = span;
      }
    });
    
    if (textSpan) {
      let newText;
      if (count === 0) {
        newText = 'Prefollow (1 of 2)';
      } else if (count === 1) {
        newText = 'Prefollow (2 of 2)';
      } else {
        newText = 'Follow';
      }
      
      textSpan.textContent = newText;
      overlayButton.style.display = '';
      overlayButton.style.visibility = 'visible';
      overlayButton.style.opacity = '1';
    }
  }

  removeOverlay(originalButton) {
    const overlayButton = this.overlayButtons.get(originalButton);
    if (overlayButton && overlayButton.parentNode) {
      overlayButton.parentNode.removeChild(overlayButton);
      this.overlayButtons.delete(originalButton);
    }
    
    originalButton.style.display = '';
    originalButton.dataset.prefollowProcessed = '';
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new TwitterPrefollow();
  });
} else {
  new TwitterPrefollow();
}