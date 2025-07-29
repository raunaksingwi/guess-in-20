import React from 'react';
import { AppRegistry } from 'react-native';
import App from './App';

// Register the app
AppRegistry.registerComponent('GuessIn20', () => App);

// Run the app
AppRegistry.runApplication('GuessIn20', {
  rootTag: document.getElementById('root'),
});