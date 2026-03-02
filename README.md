# Registration Loader

This program registers player into the CRM holiday programs. If the Players don't exist in CRM the loader will create them.

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18.0.0 or higher recommended)
- **npm** (comes with Node.js) or **yarn** or **pnpm**

## Installation

1. **Clone the repository**
```bash
   git clone https://github.com/UnitedSportsGroup/holiday-camps-crm.git
   cd YOUR_REPO
```

2. **Install dependencies**
```bash
   npm install
```

   This will install:
   - Next.js 16
   - Puppeteer
   - [Any other key dependencies]

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
```bash
   cp .env.example .env.local
```

   Add the following environment variables:
```env
   # API Security
   API_TOKEN=[PLACEHOLDER]

   # Target Web Application
   TARGET_URL=[PLACEHOLDER]
   TARGET_USERNAME=[PLACEHOLDER]
   TARGET_PASSWORD=[PLACEHOLDER]

   # Puppeteer Settings
   HEADLESS=true
   SCREENSHOT_ON_ERROR=false
   SLOW_MO=0

   MAX_CONCURRENT_BROWSERS=3
```

## Running the Application

**Development mode:**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

**Production build:**
```bash
npm run build
npm start
```

## Key Dependencies

- **Next.js 16** - React framework
- **Puppeteer** - Headless browser automation
- **React** - UI library
- [Add other important dependencies]

## Project Structure
```
├── app/              # Next.js app directory
├── components/       # React components
├── public/           # Static files
├── api/             # API routes
└── ...
```

## API Endpoints

- `GET /api/loadProgram` - [Description]
- [Add other endpoints]

## Troubleshooting

**Puppeteer Issues:**
- If Puppeteer fails to launch, you may need to install additional dependencies on Linux:
```bash
  sudo apt-get install -y chromium-browser
```

## Contributing

[Add contribution guidelines if applicable]

## License

[Your license]