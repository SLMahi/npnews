import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { ROLE } from './api.js';
import './styles.css';

document.title = ROLE === 'admin' ? 'NP News · Admin' : 'NP News · Writer';
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
