/**
 * Created by govind on 7/23/16.
 * Updated for environment variable support and modern Node.js practices
 */

<<<<<<< HEAD
const express = require("express");
const restlayer = require('./RESTLayer');
const homeServer = require('./homeserver/homeserver');
const esclient = require('./elasticsearch/esclient');
const bodyParser = require('body-parser');
const child_process = require("./childprocess/childprocess");
const directories = require('./categories/directories');
const photos = require('./categories/photos');
const digitallibrary = require('./categories/digitallibrary');
const documents = require('./categories/documents');
const google = require('./cloud/google');
const messages = require('./categories/messages');
const financials = require('./categories/financials');
const contacts = require('./categories/contacts');

const hssettings = require("./settings/settings");

const app = express();
=======
'use strict';

// Load environment variables first (before any other imports)
require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
>>>>>>> 9f4c0a8 (new revamp)

// Application modules
const restlayer = require('./RESTLayer');
const homeServer = require('./homeserver/homeserver');
const esclient = require('./elasticsearch/esclient');
const child_process = require('./childprocess/childprocess');
const hssettings = require('./settings/settings');

// Category modules
const directories = require('./categories/directories');
const photos = require('./categories/photos');
const digitallibrary = require('./categories/digitallibrary');
const documents = require('./categories/documents');
const financials = require('./categories/financials');
const messages = require('./categories/messages');
const contacts = require('./categories/contacts');

// Cloud services
const google = require('./cloud/google');

// Configuration from environment variables
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS || '*';

const app = express();

// Middleware: CORS configuration
app.use(function(req, res, next) {
  res.header('Access-Control-Allow-Origin', ALLOWED_ORIGINS);
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  next();
});

// Middleware: Parse application/json
// Required to parse body in POST requests
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

// Request logging middleware (development only)
if (NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

/************************ GET ROUTES *************************************/

// Legacy photos endpoint - TODO: refactor to use generic endpoint
app.get('/rest/photos', function(req, res) {
  console.log('GET /rest/photos: params:', req.params);
  console.log('GET /rest/photos: query:', req.query);

<<<<<<< HEAD
  const query = {"sort": [
    {"import_date" : "desc"},
    {"file_date" : "desc"}
  ]};
=======
  const query = {
    sort: [
      { import_date: 'desc' },
      { file_date: 'desc' }
    ]
  };
>>>>>>> 9f4c0a8 (new revamp)

  esclient.getItems('photos', query, function(err, items) {
    if (err) {
      res.status(500).json({ error: err.message || err });
    } else {
      console.log('server: /rest/photos items count:', items.length);
      res.json({ items: items });
    }
  });
});

// TODO: To be deleted 4/21/2018
app.get('/rest/photo', function(req, res) {
  console.log('GET /rest/photo: params:', req.params);
  console.log('GET /rest/photo: query:', req.query);
  res.json({ photo: {} });
});

// TODO: To be deleted 4/21/2018
app.get('/rest/system', function(req, res) {
  console.log('GET /rest/system: params:', req.params);
  console.log('GET /rest/system: query:', req.query);
  res.json({ settings: {} });
});

<<<<<<< HEAD
app.get('/rest/googleauthcallback', function(req, resp){

  const code = req.query.code;
  console.log("/rest/googleauthcallback: code: ", code);
  // google.authorize2(code);


=======
// Google OAuth callback endpoint
app.get('/rest/googleauthcallback', function(req, res) {
  const code = req.query.code;
  console.log('/rest/googleauthcallback: code received');
  res.json({ status: 'callback received' });
>>>>>>> 9f4c0a8 (new revamp)
});

// OAuth callback handler
app.get('/oauthCallback', function(req, res) {
  console.log('app.get /oauthCallback - code received');

  google.authorize(req.query.code, function(err, profiledata) {
    if (err) {
      console.error('/oauthCallback error:', err);
      return res.status(500).json({ error: 'Authorization failed', details: err.message });
    }

    console.log('profiledata received for user:', profiledata.id);

    esclient.addItem(
        'accounts',
        {
          network: 'google',
          access_data: profiledata.accessdata,
          contact_data: profiledata.details,
          scopes: ['email', 'drive', 'photos', 'videos']
        },
        profiledata.id,
        function(err, result) {
          if (err) {
            console.error('/oauthCallback addItem error:', err);
            return res.status(500).json({ error: 'Failed to save account', details: err.message });
          }
          console.log('/oauthCallback result:', result);
          res.json({ status: 'added', result: result });
        }
    );
  });
});

/************************ POST ROUTES *************************************/

// File upload handler
app.post('/rest/hsfileupload', function(req, res) {
  console.log('POST /rest/hsfileupload - files:', req.files);

  restlayer.fileUploadHandler(req, res, function(err, req, res) {
    if (err) {
      console.error('File upload error:', err);
      return res.status(500).json({ error: 'File upload failed', details: err.message });
    }
    console.log('File uploaded successfully:', req.files);
    res.json({ status: 'success', message: 'File uploaded.' });
  });
});

// Get collection of items from any specified index
app.post('/rest/index/items', function(req, res) {
  console.log('POST /rest/index/items: category:', req.body.category);
  console.log('POST /rest/index/items: query:', req.body.query);

  const index = esclient.getIndexForCategory(req.body.category);
  const fields = esclient.getListFieldsForCategory(req.body.category);

  // Route to appropriate category handler
  switch (req.body.category) {
    case 'directories':
      directories.getitems(req.body.params, req.body.query, fields, function(err, result) {
        if (err) {
          return res.status(500).json({ error: err, result: { items: [] } });
        }
        console.log('server: /rest/index/items: directories count:', result.items?.length || 0);
        res.json({ result: result });
      });
      break;

    case 'photos':
      photos.getitems(req.body.params, req.body.query, fields, function(err, result) {
        if (err) {
          return res.status(500).json({ error: err, result: { items: [] } });
        }
        console.log('server: /rest/index/items: photos count:', result.items?.length || 0);
        res.json({ result: result });
      });
      break;

    case 'digitallibrary':
      digitallibrary.getitems(req.body.params, req.body.query, fields, function(err, result) {
        if (err) {
          return res.status(500).json({ error: err, result: { itemsData: [] } });
        }
        console.log('server: /rest/index/items: digitallibrary count:', result.items?.length || 0);
        res.json({ result: result });
      });
      break;

    case 'settings':
      hssettings.getSettings(index, req.body.params, req.body.query, fields, function(err, result) {
        if (err) {
          return res.status(500).json({ error: err });
        }
        console.log('server: settings returned');
        res.json({ result: result });
      });
      break;

    case 'financials':
      financials.getAccounts(req.body.params, req.body.query, fields, function(err, result) {
        if (err) {
          return res.status(500).json({ error: err });
        }
        console.log('server: financials returned');
        res.json({ result: result });
      });
      break;

    case 'contacts':
      contacts.getContacts(req.body.params, req.body.query, fields, function(err, result) {
        if (err) {
          return res.status(500).json({ error: err });
        }
        console.log('server: contacts returned');
        res.json({ result: result });
      });
      break;

    default:
      res.status(400).json({ error: 'Unknown category: ' + req.body.category });
  }
});

// Get documents/items
app.post('/rest/documents/items', function(req, res) {
  console.log('POST /rest/documents/items: category:', req.body.category);
  console.log('POST /rest/documents/items: query:', req.body.query);

  const fields = esclient.getListFieldsForCategory(req.body.category);

  if (req.body.category === 'photos') {
    photos.getitems(req.body.params, req.body.query, fields, function(err, result) {
      if (err) {
        return res.status(500).json({ error: err, result: { items: [] } });
      }
      console.log('server: /rest/documents/items: photos returned');
      res.json({ result: result });
    });
  } else {
    documents.getitems(req.body.params, req.body.query, fields, function(err, result) {
      if (err) {
        return res.status(500).json({ error: err, result: { items: [] } });
      }
      console.log('server: /rest/documents/items: documents returned');
      res.json({ result: result });
    });
  }
});

// Get item by category and ID
app.post('/rest/category/:category', function(req, res) {
  console.log('POST /rest/category/:category:', req.params.category);
  console.log('POST /rest/category/:category: body:', req.body);

  const index = esclient.getIndexForCategory(req.params.category);

  esclient.getItem(index, req.body.id, function(err, result) {
    if (err) {
      return res.status(500).json({ error: err.message || err });
    }
    console.log('result returned for ID:', req.body.id);
    res.json({ result: result });
  });
});

// Add item with Google OAuth
app.post('/rest/add', function(req, res) {
  console.log('/rest/add req:', req.body);

  google.authorize(req.body.item, function(err, profiledata) {
    if (err) {
      return res.status(500).json({ error: 'Authorization failed', details: err.message });
    }

    console.log('profiledata received');

    esclient.addItem(
        req.body.category,
        {
          network: 'google',
          access_data: profiledata.accessdata,
          contact_data: profiledata.details,
          scopes: ['email', 'drive', 'photos', 'videos']
        },
        profiledata.id,
        function(err, result) {
          if (err) {
            return res.status(500).json({ error: 'Failed to add item', details: err.message });
          }
          console.log('/rest/add result:', result);
          res.json({ status: 'added', result: result });
        }
    );
  });
});

// Add item (non-OAuth)
app.post('/rest/add_1', function(req, res) {
  console.log('/rest/add_1 req:', req.body);

  const { category, data } = req.body;

  console.log('/rest/add_1 category:', category);

  switch (category) {
    case 'directories':
      directories.addItem(data, function(err, result) {
        if (err) {
          return res.status(500).json({ error: err.message || err });
        }
        res.json({ status: 'added', result: result });
      });
      break;

    case 'financials':
      financials.addAccount(data, function(err, result) {
        if (err) {
          return res.status(500).json({ error: err.message || err });
        }
        res.json({ status: 'added', result: result });
      });
      break;

    case 'contacts':
      contacts.addContact(data, function(err, result) {
        if (err) {
          return res.status(500).json({ error: err.message || err });
        }
        res.json({ status: 'added', result: result });
      });
      break;

    default:
      res.status(400).json({ error: 'Unknown category: ' + category });
  }
});

// Update item
app.post('/rest/updateitem', function(req, res) {
  console.log('/rest/updateitem req:', req.body);

  const { category, id, data } = req.body;

  console.log('/rest/updateitem data:', JSON.stringify(data));

  // TODO: Implement update logic
  res.json({ status: 'not_implemented', message: 'Update functionality pending' });
});

// Process item (perform action)
app.post('/rest/processitem', function(req, res) {
  console.log('/rest/processitem req:', req.body);

  const { category, id, action } = req.body;

  console.log('/rest/processitem action:', JSON.stringify(action));

  if (category === 'messages') {
    messages.processMessage(id, action, function(err, result) {
      if (err) {
        console.error('/rest/processitem error:', err);
        return res.status(500).json({ error: err.message || err });
      }
      console.log('/rest/processitem messages.processMessage returned result');
      res.json({ status: 'processed', result: result });
    });
  } else {
    res.status(400).json({ error: 'Category not supported for processing' });
  }
});

// Delete item
app.post('/rest/deleteitem', function(req, res) {
  console.log('/rest/deleteitem req:', req.body);

  const { category, id } = req.body;

  esclient.deleteItem(category, id, function(err, result) {
    if (err) {
      return res.status(500).json({ error: err.message || err });
    }
    res.json({ id: id, status: 'deleted', result: result });
  });
});

// Financial accounts list
app.post('/rest/accounts/list', function(req, res) {
  console.log('POST /rest/accounts/list: req:', req.body);

  const fields = esclient.getListFieldsForCategory('financials');

  financials.getAccounts(req.body.params, req.body.query, fields, function(err, result) {
    if (err) {
      return res.status(500).json({ error: err, result: { items: [] } });
    }
    console.log('server: /rest/accounts/list: accounts returned');
    res.json(result);
  });
});

/************************ ERROR HANDLING *************************************/

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', path: req.path });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: NODE_ENV === 'development' ? err.message : 'An error occurred'
  });
});

/************************ INITIALIZATION *************************************/

// Validate critical environment variables
function validateEnvironment() {
  const requiredVars = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'];
  const missing = requiredVars.filter(varName => !process.env[varName]);

  if (missing.length > 0) {
    console.warn('⚠️  WARNING: Missing environment variables:', missing.join(', '));
    console.warn('⚠️  Some features may not work properly. Please check your .env file.');
  }

  console.log('✓ Environment:', NODE_ENV);
  console.log('✓ Port:', PORT);
  console.log('✓ CORS Origins:', ALLOWED_ORIGINS);
}

// Initialize application
async function initializeApp() {
  try {
    console.log('🚀 Starting HomeServer Application...');

    // Validate environment
    validateEnvironment();

    // Initialize modules
    console.log('📦 Initializing modules...');
    await homeServer.init();
    await restlayer.init();

    // Get network connection URLs
    const urls = hssettings.getNetworkConnectionURLs();
    console.log('🔗 Network URLs:', urls);

    // Start server
    app.listen(PORT, function() {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`🌐 Environment: ${NODE_ENV}`);
      console.log(`📍 API URL: http://localhost:${PORT}/rest`);

      if (NODE_ENV === 'development') {
        console.log('\n📝 Available endpoints:');
        console.log('   GET  /rest/photos');
        console.log('   GET  /oauthCallback');
        console.log('   POST /rest/index/items');
        console.log('   POST /rest/documents/items');
        console.log('   POST /rest/add');
        console.log('   POST /rest/deleteitem');
        console.log('   POST /rest/accounts/list');
      }
    });

  } catch (error) {
    console.error('❌ Failed to initialize application:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully...');
  process.exit(0);
});

// Start the application
initializeApp();