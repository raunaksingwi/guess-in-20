# Guess in 20 - React Native Web

A 20 Questions game built with React Native Web, providing cross-platform compatibility for web and mobile.

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open your browser and navigate to `http://localhost:3000`

### Available Scripts

#### Development
- `npm start` - Start the development server
- `npm run dev` - Start development server and open browser
- `npm run type-check` - Run TypeScript type checking
- `npm run type-check:watch` - Run TypeScript type checking in watch mode
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Run ESLint and fix issues automatically

#### Building
- `npm run build` - Build for production with optimizations
- `npm run build:analyze` - Build and analyze bundle size
- `npm run build:stats` - Generate webpack stats file
- `npm run clean` - Clean the build directory

#### Testing & Deployment
- `npm run serve` - Serve the production build locally
- `npm run deploy:prepare` - Build and prepare for deployment
- `npm run deploy:local` - Build and serve locally for testing

### Project Structure

```
src/
├── components/     # React Native components
├── screens/        # Screen components
├── hooks/          # Custom hooks
├── services/       # API services
├── types/          # TypeScript definitions
├── utils/          # Utility functions
└── App.tsx         # Main app component
```

### Technology Stack

- React Native Web
- TypeScript
- Webpack
- Babel
- ESLint

## Development

This project uses React Native Web to provide cross-platform compatibility. Components are written using React Native APIs and compiled to web-compatible code.

## Building for Production

### Standard Build
```bash
npm run build
```

### Build with Bundle Analysis
```bash
npm run build:analyze
```

### Build Process
The build process includes:
- TypeScript compilation and type checking
- Code minification and optimization
- Asset optimization and hashing
- Source map generation
- Bundle splitting for optimal loading
- Static asset handling

Build artifacts are stored in the `dist/` directory.

### Testing Production Build
```bash
npm run serve
```

This serves the production build locally at `http://localhost:3000`.

## Deployment

### Preparation
```bash
npm run deploy:prepare
```

This command:
1. Cleans the build directory
2. Runs type checking
3. Runs linting
4. Creates an optimized production build
5. Provides deployment instructions

### Deployment Options

#### Static Hosting Services
- **Netlify**: Drag and drop the `dist` folder or connect your Git repository
- **Vercel**: Run `vercel --prod` in the project root
- **GitHub Pages**: Copy contents of `dist` to gh-pages branch
- **AWS S3**: Upload `dist` contents to S3 bucket with static website hosting

#### Server Deployment
The built files are static and can be served by any web server. Ensure:
- All files in `dist/` are served
- Fallback to `index.html` for client-side routing
- Proper MIME types for assets

### Environment Variables
Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

Available environment variables:
- `PORT` - Development server port (default: 3000)
- `NODE_ENV` - Build environment
- `ANALYZE` - Enable bundle analyzer

## Performance Optimization

The build process includes several optimizations:
- **Code Splitting**: Separates vendor, React, and application code
- **Tree Shaking**: Removes unused code
- **Asset Optimization**: Compresses images and fonts
- **Caching**: Uses content hashing for long-term caching
- **Minification**: Minifies JavaScript, CSS, and HTML

### Bundle Analysis
Use `npm run build:analyze` to open an interactive bundle analyzer that shows:
- Bundle size breakdown
- Module dependencies
- Optimization opportunities