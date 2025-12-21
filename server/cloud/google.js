const { google } = require('googleapis');
require('dotenv').config(); // Load environment variables from .env file

// Load OAuth2 credentials from environment variables
const ClientId = process.env.GOOGLE_CLIENT_ID || "";
const ClientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
const RedirectionUrl = process.env.GOOGLE_REDIRECT_URI || "http://localhost:3000/oauthCallback";

// Optional: Load client secret from file if environment variables not set
let CLIENT_SECRET_FILE = null;
if (!ClientId || !ClientSecret) {
  try {
    CLIENT_SECRET_FILE = require('../client_secret.json');
    console.log('Loading credentials from client_secret.json file');
  } catch (error) {
    console.warn('Warning: No environment variables or client_secret.json found');
  }
}

exports.getAuthUrl = getAuthUrl;
exports.authorize = authorize;

/**
 * Create and return OAuth2 client
 */
function getOAuthClient() {
  // Prefer environment variables over file-based config
  let clientId = ClientId;
  let clientSecret = ClientSecret;
  let redirectUri = RedirectionUrl;

  // Fallback to client_secret.json if env vars not set
  if ((!clientId || !clientSecret) && CLIENT_SECRET_FILE) {
    clientId = CLIENT_SECRET_FILE.web.client_id;
    clientSecret = CLIENT_SECRET_FILE.web.client_secret;
    redirectUri = CLIENT_SECRET_FILE.web.redirect_uris[0];
  }

  if (!clientId || !clientSecret) {
    throw new Error('Google OAuth2 credentials not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables.');
  }

  return new google.auth.OAuth2(
      clientId,
      clientSecret,
      redirectUri
  );
}

/**
 * Generate authentication URL
 */
function getAuthUrl() {
  const oauth2Client = getOAuthClient();

  // Define OAuth2 scopes from environment or use defaults
  const scopesEnv = process.env.GOOGLE_OAUTH_SCOPES;
  const scopes = scopesEnv ? scopesEnv.split(',') : [
    'profile',
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/userinfo.profile',
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/drive.photos.readonly',
    'https://www.googleapis.com/auth/contacts.readonly',
    'https://mail.google.com/'
  ];

  // Generate authentication URL
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent', // Forces refresh_token to be returned
    scope: scopes
  });

  return url;
}

/**
 * Authorize user with authorization code
 * @param {string} code - Authorization code from OAuth callback
 * @param {Function} callback - Callback function(error, result)
 */
async function authorize(code, callback) {
  const oauth2Client = getOAuthClient();

  try {
    // Exchange authorization code for tokens
    const { tokens } = await oauth2Client.getToken(code);
    console.log('authorize: tokens received');

    // Set credentials
    oauth2Client.setCredentials(tokens);

    // Get user information using Google People API (replaces deprecated Google+ API)
    const oauth2 = google.oauth2({
      version: 'v2',
      auth: oauth2Client
    });

    const userInfo = await oauth2.userinfo.get();
    console.log('User info retrieved for:', userInfo.data.email);

    // Return user data
    const result = {
      id: userInfo.data.id,
      accessdata: tokens,
      details: userInfo.data
    };

    if (callback) callback(null, result);
    return result;

  } catch (error) {
    console.error('authorize: error:', error.message);
    if (callback) callback(error);
    throw error;
  }
}

/**
 * Alternative authorize function using client_secret.json file
 * @param {string} code - Authorization code from OAuth callback
 * @param {Function} callback - Callback function(error, result)
 */
async function authorizeWithClientSecret(code, callback) {
  try {
    const client_secret = CLIENT_SECRET_FILE || require('../client_secret.json');
    console.log('Client secret loaded');

    const clientSecret = client_secret.web.client_secret;
    const clientId = client_secret.web.client_id;
    const redirectUri = client_secret.web.redirect_uris[0];

    const oauth2Client = new google.auth.OAuth2(
        clientId,
        clientSecret,
        redirectUri
    );

    // Exchange authorization code for tokens
    const { tokens } = await oauth2Client.getToken(code);
    console.log('authorizeWithClientSecret: tokens received');

    // Set credentials
    oauth2Client.setCredentials(tokens);

    // Get user information using OAuth2 API
    const oauth2 = google.oauth2({
      version: 'v2',
      auth: oauth2Client
    });

    const userInfo = await oauth2.userinfo.get();
    console.log('User info retrieved for:', userInfo.data.email);

    // Return user data
    const result = {
      id: userInfo.data.id,
      accessdata: tokens,
      details: userInfo.data
    };

    if (callback) callback(null, result);
    return result;

  } catch (error) {
    console.error('authorizeWithClientSecret: error:', error.message);
    if (callback) callback(error);
    throw error;
  }
}

/**
 * Refresh access token using refresh token
 * @param {string} refreshToken - The refresh token
 * @param {Function} callback - Callback function(error, tokens)
 */
async function refreshAccessToken(refreshToken, callback) {
  const oauth2Client = getOAuthClient();

  try {
    oauth2Client.setCredentials({
      refresh_token: refreshToken
    });

    // Refresh the access token
    const { credentials } = await oauth2Client.refreshAccessToken();
    console.log('Tokens refreshed successfully');

    if (callback) callback(null, credentials);
    return credentials;

  } catch (error) {
    console.error('refreshAccessToken: error:', error.message);
    if (callback) callback(error);
    throw error;
  }
}

/**
 * Get authenticated client for making API calls
 * @param {Object} tokens - The stored tokens object
 * @returns {OAuth2Client} Authenticated OAuth2 client
 */
function getAuthenticatedClient(tokens) {
  const oauth2Client = getOAuthClient();
  oauth2Client.setCredentials(tokens);
  return oauth2Client;
}

/**
 * Validate that OAuth2 credentials are configured
 * @returns {boolean} True if credentials are available
 */
function validateCredentials() {
  try {
    getOAuthClient();
    return true;
  } catch (error) {
    console.error('Credentials validation failed:', error.message);
    return false;
  }
}

// Export additional helper functions
exports.authorizeWithClientSecret = authorizeWithClientSecret;
exports.refreshAccessToken = refreshAccessToken;
exports.getAuthenticatedClient = getAuthenticatedClient;
exports.getOAuthClient = getOAuthClient;
exports.validateCredentials = validateCredentials;