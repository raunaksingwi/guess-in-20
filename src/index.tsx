import React from 'react';
import { AppRegistry } from 'react-native';
import App from './App';

// Import accessibility styles
import './styles/accessibility.css';

// Register the app
AppRegistry.registerComponent('GuessIn20', () => App);

// Run the app
AppRegistry.runApplication('GuessIn20', {
  rootTag: document.getElementById('root'),
});

// Register service worker for PWA functionality
if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
        
        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New content is available, prompt user to refresh
                console.log('New content is available; please refresh.');
                // Future: Show update notification to user
              }
            });
          }
        });
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}