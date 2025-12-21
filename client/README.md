# HSAppl Client

Modern React 18 web application for the Home Server Application (HSAppl) project.

## Tech Stack

- **React 18.3.1** - Modern React with concurrent features
- **Redux 5.0.1** - State management
- **React Redux 9.1.2** - React bindings for Redux
- **React Router v6.28.0** - Client-side routing
- **Semantic UI React 2.1.5** - UI component library
- **Fomantic UI 2.9.4** - CSS framework (Semantic UI community fork)
- **Webpack 5** - Module bundler
- **Babel** - JavaScript transpiler

## Prerequisites

- Node.js v22 or higher
- npm (comes with Node.js)

## Installation

```bash
# Install dependencies
npm install
```

## Available Scripts

### Development

```bash
# Start development server on port 3010
npm start

# Alternative dev server with custom environment
npm run start1
```

The application will be available at `http://localhost:3010`

### Production

```bash
# Build production bundle
npm run prod
```

Production build will be created in the `dist/` directory.

## Project Structure

```
client/
├── src/
│   ├── js/
│   │   ├── actions/          # Redux action creators
│   │   │   ├── indexactions.js
│   │   │   ├── itemactions.js
│   │   │   ├── documentsactions.js
│   │   │   ├── settingsaction.js
│   │   │   └── accounts.js
│   │   ├── components/       # React components
│   │   │   ├── Main.js       # Main layout component
│   │   │   ├── browse.js     # Browse/home page
│   │   │   ├── cards.js      # Directory cards
│   │   │   ├── photos/       # Photo management
│   │   │   ├── contacts/     # Contact management
│   │   │   ├── documents/    # Document viewer
│   │   │   ├── financials/   # Financial records
│   │   │   ├── digitallibrary/ # Digital library
│   │   │   ├── messages/     # Messages/activity
│   │   │   ├── settings/     # Application settings
│   │   │   └── hsfileupload/ # File upload component
│   │   ├── reducers/         # Redux reducers
│   │   │   ├── indexreducers.js
│   │   │   ├── itemreducers.js
│   │   │   ├── documentsreducers.js
│   │   │   └── accountsreducers.js
│   │   ├── config/
│   │   │   └── routes.js     # Application routes
│   │   ├── index.js          # Application entry point
│   │   ├── store.js          # Redux store configuration
│   │   ├── Api.js            # API utilities
│   │   └── RouteHistory.js   # Browser history instance
│   ├── index.html            # HTML template
│   └── scss/                 # SASS styles (if applicable)
├── dist/                     # Production build output
├── webpack.config.js         # Webpack configuration
├── .babelrc                  # Babel configuration
├── package.json              # Dependencies and scripts
└── README.md                 # This file
```

## Key Features

### Application Categories

The application manages various types of content organized into categories:

- **Contacts** - Contact management
- **Photos** - Photo library with metadata
- **Audios & Music** - Audio file management
- **Videos & Movies** - Video library
- **Digital Library** - Books and documents
- **Financials** - Financial records and statements
- **Medical Records** - Health information management
- **Travel** - Travel documents and itineraries
- **Assets** - Asset tracking
- **Settings** - Application configuration

### Browse Component

The home page displays category cards in a data-driven layout. Each card navigates to its respective category view.

### File Upload

Custom file upload component (`HSFileUpload`) with:
- Multiple file support
- Progress tracking
- Success/error callbacks
- Integration with backend upload API

### Search

Global search functionality across all categories.

## React 18 Migration Notes

This application was recently upgraded to React 18. Key changes include:

### 1. Rendering API
```javascript
// Old (React 17)
ReactDOM.render(<App />, document.getElementById('app'));

// New (React 18)
const root = createRoot(document.getElementById('app'));
root.render(<App />);
```

### 2. React Router v6
- Routes use `element` prop instead of `component`
- Custom history integration via `unstable_HistoryRouter`
- Nested routes render with `<Outlet />` component

### 3. Component Updates
- Removed deprecated `contextTypes`
- Replaced `componentWillReceiveProps` with `componentDidUpdate`
- Converted `getDefaultProps` to `static defaultProps`
- Converted `getInitialState` to constructor initialization
- Replaced string refs with `React.createRef()`

### 4. Redux Updates
- Redux Thunk now uses named import: `import { thunk } from 'redux-thunk'`
- React-Redux 9 is fully compatible with React 18

### 5. History API
```javascript
// Old (history v4)
history.pushState(null, path);

// New (history v5)
history.push(path);
```

## Webpack Configuration

The webpack configuration includes:

- **Babel Loader** - Transpiles modern JavaScript/JSX
- **CSS Loader** - Imports CSS files
- **Style Loader** - Injects CSS into DOM
- **Asset Loader** - Handles fonts, images, SVGs
- **Hot Module Replacement** - Fast refresh during development

## Development Notes

### Styling

The application uses Fomantic UI (Semantic UI community fork) for styling:
- CSS is imported in `src/js/index.js`
- Components use Semantic UI class names
- Custom styles can be added to SCSS files

### State Management

Redux manages application state with the following structure:
- `index` - Main content and navigation state
- `documents` - Document-specific state
- `accounts` - Financial account state
- `defReducer` - Default/fallback reducer

### Routing

React Router v6 handles client-side routing:
- Main layout in `<Main />` component
- Nested routes render via `<Outlet />`
- Custom history object for programmatic navigation
- Route definitions in `src/js/config/routes.js`

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES6+ JavaScript support required
- CSS Grid and Flexbox support required

## Known Issues

### Bundle Size
The production bundle is currently ~2.5MB. Consider implementing:
- Code splitting with dynamic imports
- Lazy loading for routes
- Tree shaking optimization

### DevTools
Redux DevTools extension integration is available:
- Install Redux DevTools browser extension
- DevTools will automatically connect in development mode

## Troubleshooting

### Port Already in Use
If port 3010 is already in use, you can change it in `package.json`:
```json
"start": "webpack-dev-server --mode=development --host 0.0.0.0 --port YOUR_PORT"
```

### Module Not Found Errors
Clear node_modules and reinstall:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Build Errors
Ensure you're using Node.js v22 or higher:
```bash
node --version
```

## Contributing

When making changes:
1. Follow existing code style and patterns
2. Test in development mode before building for production
3. Ensure React 18 compatibility for any new components
4. Use ES6 class syntax for React components
5. Add PropTypes for component props

## License

ISC

## Author

Govind Avireddi

---

*Last updated: December 2024 - React 18 migration complete*
