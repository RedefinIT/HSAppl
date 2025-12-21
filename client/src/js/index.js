/**
 * Created by govind on 7/16/16.
 */
// Import Fomantic UI CSS
import 'fomantic-ui-css/semantic.min.css';

import React from 'react';
import { Provider } from 'react-redux';
import routes from './config/routes';

import { createRoot } from 'react-dom/client';
import configureStore from './store'

const store = configureStore({});

console.log("index.js..........");

// React 18: Use createRoot instead of ReactDOM.render
const container = document.getElementById('app');
const root = createRoot(container);

root.render(
  <Provider store={store}>
    {routes}
  </Provider>
);