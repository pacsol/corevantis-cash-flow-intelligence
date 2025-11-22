# Corevantis Cash Flow Intelligence

A comprehensive React-based construction cash flow forecasting application for professional project cost management and analysis.

## Quick Links

- **Blog** - Technical articles and resources about cash flow forecasting (link in header)
- **Support** - Get help and contact our team (link in header)

## Features

### Cash Flow Forecasting Models

The application supports **four industry-standard forecasting models**:

#### 1. DHSS Model (Default)
- **Formula**: `y = x + Cx² - Cx - (6x³ - 9x² + 3x)/K`
- **Standard**: Hudson's Formula (Industry Standard)
- **Parameters**:
  - `C Parameter`: Curve skew (-1 to 1)
  - `K Parameter`: Steepness adjustment (typically 10)
- **Best for**: Industry-standard forecasts with customizable curve shapes

#### 2. Bromilow's Polynomial Model
- **Formula**: `y = 3x² - 2x³`
- **Type**: Standard cubic S-curve
- **Parameters**: None (fixed curve)
- **Best for**: Quick estimates with standard S-curve progression

#### 3. Kenley's Logistic (Logit) Model
- **Formula**: `y = 1 / (1 + e^(-(α + βx)))`
- **Parameters**:
  - `Alpha (α)`: Position parameter (typical: 0)
  - `Beta (β)`: Steepness parameter (typical: 1.6)
- **Performance**: Median fit of 2.5% standard deviation
- **Best for**: Statistical analysis with high accuracy using minimal parameters

#### 4. Kaka & Price Model (Simplified)
- **Type**: Risk-adjusted polynomial with stochastic elements
- **Parameters**:
  - `Risk Factor`: 0-1 (0.5 = balanced, <0.5 = conservative, >0.5 = aggressive)
- **Best for**: Projects requiring risk-adjusted forecasting

### Manual Cash Flow Data Import

Import your own cash flow data from Excel or CSV files:

- **Template Download**: Pre-formatted Excel template with correct column headers
- **Flexible Import**: Upload Excel (.xlsx, .xls) or CSV (.csv) files
- **Automatic Validation**: Ensures data integrity and correct format
- **Preserve Structure**: Maintains all required fields (Month, Gross Val, Net Payment, etc.)
- **Instant Visualization**: Imported data displays immediately in charts and tables

**How to use**:
1. Click "Download Excel Template" to get the formatted template
2. Fill in your monthly cash flow data
3. Upload the completed file using "Upload Cash Flow Data"
4. Your data replaces the calculated forecast and displays in all views

### Primavera P6 Integration

Upload cost-loaded Primavera P6 schedules directly:

- **Supported Format**: XER (Oracle eXchange ERport) files
- **Automatic Population**: Contract value, duration, project name, and dates
- **Activity-Based**: Distributes costs across planned activity durations
- **Schedule Summary**: View activity counts, progress, and cost breakdown

**How to use**:
1. Export your P6 project as `.xer` file
2. Click "Select XER File" in the Import section
3. Review the schedule summary
4. Parameters are automatically populated from the schedule data

### Financial Features

- **Multi-Currency Support**: GBP, USD, EUR, GCC currencies (SAR, AED, QAR, KWD, OMR, BHD)
- **Retention Management**: Configurable retention percentage with automatic release schedule
- **Advance Payments**: GCC-specific advance payment handling with pro-rata recovery
- **Rectification Period**: Defects Liability Period (DLP) with final retention release

### Risk Analysis

- **Monte Carlo Simulation**: User-configurable iterations (5,000 / 10,000 / 50,000)
- **Confidence Intervals**: P10/P50/P90 probabilistic outcomes
- **Probability Distributions**: Risk-adjusted cash flow ranges
- **Export Integration**: Monte Carlo results included in PDF and Excel exports automatically

### AI-Powered Insights

- **Multi-Provider Support**: Choose from Gemini, OpenAI, Claude, or OpenRouter
- **Expert QS Persona**: Powered by advanced language models
- **Context-Aware**: Analyzes your specific project parameters
- **Industry Standards**: Provides construction industry best practices and guidance
- **Interactive Chat**: Ask questions about S-curves, retention, funding, and risks
- **Settings Management**: Configure API keys directly in the Settings tab

### Data Export

- **PDF Reports**: Professional formatted reports with charts, schedules, and Monte Carlo analysis
- **Excel Workbooks**: Detailed monthly breakdowns with formulas and Monte Carlo data
- **Stakeholder Ready**: Publication-quality outputs

### Google Drive Integration

- **Cloud Storage**: Save and load projects directly to/from Google Drive
- **File Import**: Import XER files or saved projects from Google Drive
- **Auto-Sync**: Seamlessly upload cash flow forecasts and Monte Carlo results
- **Cross-Device Access**: Access your projects from anywhere

### Pinecone Vector Database Integration

- **Project Embeddings**: Store project data in Pinecone for similarity search
- **Similar Projects**: Find comparable projects based on parameters
- **Cloud Vector Storage**: Leverage Pinecone's managed vector database
- **Settings Configuration**: Configure API key and environment in Settings tab

### Project Management

- **Save Projects**: Store unlimited projects in browser localStorage
- **Load Projects**: Quickly switch between saved forecasts
- **Export to Computer**: Download projects as JSON files for backup
- **Import Projects**: Upload previously saved JSON files
- **Google Drive Sync**: Upload/download projects to Google Drive
- **Delete Projects**: Remove unwanted saved projects with confirmation
- **Project Metadata**: Track save date, update date, contract value, duration, and model type
- **One-Click Load**: Instantly load any saved project with full context including Monte Carlo results

## Run Locally

### Prerequisites

- Node.js (v16 or higher)
- AI API Key (optional - required only for AI Insights feature)

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure API Keys** (Optional):

   **Option 1: Settings UI (Recommended)**
   - Run the application and navigate to the **Settings** tab
   - Configure your API keys directly in the browser interface:
     - **AI Provider**: Select from Gemini, OpenAI, Claude, or OpenRouter
     - **Google Drive**: Add Client ID and API Key
     - **Pinecone**: Add API Key and Environment
   - All settings are stored locally in your browser (localStorage)

   **Option 2: Environment Variables** (For deployment or pre-configuration)
   - Copy `.env.example` to `.env.local`:
     ```bash
     cp .env.example .env.local
     ```
   - Edit `.env.local` with your credentials:
     ```
     # AI Insights (Optional)
     GEMINI_API_KEY=your_api_key_here

     # Google Drive Integration (Optional)
     GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
     GOOGLE_API_KEY=your_google_api_key

     # Pinecone Vector Database (Optional)
     PINECONE_API_KEY=your_pinecone_api_key
     PINECONE_ENVIRONMENT=your_pinecone_environment
     ```

   **Notes**:
   - All features are optional - the app works fully without any API keys
   - Settings UI takes precedence over environment variables
   - AI Insights supports multiple providers:
     - Gemini ([Get API key](https://aistudio.google.com/app/apikey))
     - OpenAI ([Get API key](https://platform.openai.com/api-keys))
     - Anthropic Claude ([Get API key](https://console.anthropic.com/settings/keys))
     - OpenRouter ([Get API key](https://openrouter.ai/keys))
   - Google Drive requires OAuth credentials ([Set up here](https://console.cloud.google.com/apis/credentials))
     - Create OAuth 2.0 Client ID for Web Application
     - Add `http://localhost:3002` to authorized JavaScript origins
     - Enable Google Drive API in your project

3. **Run the application**:
   ```bash
   npm run dev
   ```

4. **Open in browser**:
   Navigate to `http://localhost:3002`

### Configure External Links (Optional)

To update the Blog and Support links in the header:

1. Open `App.tsx`
2. Find the constants at the top of the file:
   ```typescript
   const BLOG_URL = '#'; // TODO: Add actual blog URL
   const SUPPORT_URL = '#'; // TODO: Add actual support URL
   ```
3. Replace `'#'` with your actual URLs:
   ```typescript
   const BLOG_URL = 'https://yourdomain.com/blog';
   const SUPPORT_URL = 'https://yourdomain.com/support';
   ```
4. Save the file - changes will hot-reload automatically

### Build for Production

```bash
npm run build
npm run preview
```

## Tech Stack

- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **Charts**: Recharts 3.4
- **AI**: Advanced Language Models (optional integration)
- **Export**: jsPDF, XLSX
- **Icons**: Lucide React

## Usage

### Basic Cash Flow Forecast

1. Enter project details (name, value, duration, dates)
2. Select currency and retention percentage
3. Choose a forecasting model (DHSS, Bromilow, Kenley, or Kaka-Price)
4. Adjust model parameters if needed
5. View the S-curve forecast in the Chart tab

### Import Manual Cash Flow Data

1. Navigate to the "Import Manual Cash Flow Data" section in the sidebar
2. Click "Download Excel Template" to get the pre-formatted template
3. Open the template in Excel or Google Sheets
4. Read the instructions in the "Instructions" sheet
5. Fill in your monthly cash flow data in the "Cash Flow Data" sheet
   - Month: Sequential month numbers (1, 2, 3, ...)
   - Label: Month names (e.g., "Jan 2025", "Feb 2025")
   - Gross Valuation: Total work value for each month
   - Retention Deducted: Amount held back as retention
   - Advance Payment: Any advance received (typically month 1)
   - Advance Recovery: Deduction to recover advance
   - Retention Released: Retention released each month
   - Net Payment: Actual cash received
   - Cumulative Net: Running total of net payments
6. Save your file as Excel (.xlsx) or CSV (.csv)
7. Click "Upload Cash Flow Data" and select your file
8. Your data will be validated and imported
9. View your imported data in the Chart and Schedule tabs

**Template columns must match exactly**. The template includes sample data to guide you.

### Import from Primavera P6

1. Export your P6 project as `.xer` file (ensure costs are loaded)
2. Click "Select XER File" in the Import from Primavera P6 section
3. Review the schedule summary
4. Parameters auto-populate from the schedule
5. Adjust retention/advance payment as needed
6. Generate forecast

### Run Monte Carlo Simulation

1. Complete project parameters
2. Navigate to "Monte Carlo" tab
3. Select iteration count (5,000 / 10,000 / 50,000)
4. Click "Run Simulation"
5. Wait for simulation to complete (progress bar shows status)
6. View P10/P50/P90 confidence intervals
7. Monte Carlo results automatically included in exports

### Use Google Drive Integration

**To Save to Google Drive:**
1. Click "Connect Google Drive" in the header
2. Authenticate with your Google account
3. Complete your forecast (including Monte Carlo if desired)
4. Click "Google Drive" → "Upload to Drive"
5. Project data saved as JSON with timestamp

**To Load from Google Drive:**
1. Click "Google Drive" → "Open from Drive"
2. Select a file from your Google Drive
3. Supports `.xer` (Primavera) or `.json` (saved projects)
4. Project loads automatically

### Get AI Insights

1. Complete project setup
2. Navigate to "AI Insights" tab
3. Ask questions about your forecast
4. Get expert construction industry guidance

### Configure Settings

**To configure API keys and integrations:**
1. Navigate to the "Settings" tab
2. **AI Provider Configuration:**
   - Select your preferred AI provider (Gemini, OpenAI, Claude, or OpenRouter)
   - Enter your API key (masked for security)
   - Click "Get API Key" link to obtain credentials
3. **Google Drive Integration:**
   - Enter your Google Client ID
   - Enter your Google API Key
   - Follow the setup instructions displayed
4. **Pinecone Configuration:**
   - Enter your Pinecone API Key
   - Enter your Pinecone Environment (e.g., us-east-1-aws)
   - Get credentials from [Pinecone Console](https://app.pinecone.io/)
5. Click "Save Settings" to persist configuration
6. All settings are stored locally in browser localStorage

**Privacy:**
- All API keys are stored locally in your browser
- Settings never leave your device
- You can clear all settings anytime

### Access Resources and Support

**Blog** - Click the "Blog" link in the header to access:
- Technical articles about cash flow forecasting
- Best practices and industry insights
- Tips for using the application effectively

**Support** - Click the "Support" link in the header to:
- Get help with the application
- Report issues or bugs
- Contact the Corevantis team
- Access documentation and guides

Both links open in a new tab and are accessible from any page in the application.

### Manage Saved Projects

**To save your current project:**
1. Navigate to the "Projects" tab
2. Click "Save Current Project"
3. Project is stored in browser localStorage with timestamp

**To load a saved project:**
1. Navigate to the "Projects" tab
2. Browse your saved projects
3. Click "Load" on any project to restore it
4. All data including Monte Carlo results are restored

**To export a project to your computer:**
1. Navigate to the "Projects" tab
2. Find the project you want to export
3. Click the download icon (↓)
4. JSON file is downloaded to your computer

**To import a project from your computer:**
1. Navigate to the "Projects" tab
2. Click "Import Project"
3. Select a previously saved JSON file
4. Project is added to your saved projects

**To upload a project to Google Drive:**
1. Navigate to the "Projects" tab
2. Find the project you want to upload
3. Click the cloud icon (☁)
4. Project is uploaded to your Google Drive

**To delete a project:**
1. Navigate to the "Projects" tab
2. Find the project you want to delete
3. Click the delete icon (trash)
4. Confirm deletion

## Project Structure

```
corevantis-cash-flow-intelligence/
├── components/           # React UI components
│   ├── InputSection.tsx
│   ├── ChartSection.tsx
│   ├── TableSection.tsx
│   ├── MonteCarloTab.tsx
│   ├── AiAssistant.tsx
│   ├── FileUploadSection.tsx
│   ├── ManualDataImport.tsx  # Manual data import UI
│   ├── GoogleDriveButton.tsx
│   ├── ProjectManager.tsx    # Project management UI
│   └── SettingsTab.tsx       # Settings UI
├── services/            # Business logic
│   ├── cashflowEngine.ts     # Core calculation engine
│   ├── exportService.ts      # PDF/Excel export
│   ├── geminiService.ts      # AI integration
│   ├── simulationService.ts  # Monte Carlo
│   ├── xerParser.ts          # P6 XER parser
│   ├── p6Mapper.ts           # P6 to CashFlow mapper
│   ├── templateService.ts    # Excel template generation & import
│   ├── googleDriveService.ts # Google Drive API
│   ├── pineconeService.ts    # Pinecone vector DB
│   ├── projectService.ts     # Project management
│   └── settingsService.ts    # Settings management
├── types/               # TypeScript definitions
│   ├── index.ts
│   └── p6Types.ts
├── App.tsx              # Main application
└── index.tsx            # Entry point
```

## Forecasting Models Reference

### When to Use Each Model

| Model | Use Case | Complexity | Accuracy | Parameters |
|-------|----------|------------|----------|------------|
| **DHSS** | Industry standard, general projects | Medium | High | 2 (C, K) |
| **Bromilow** | Quick estimates, simple projects | Low | Medium | 0 |
| **Kenley** | Statistical analysis, high accuracy | Medium | Very High | 2 (α, β) |
| **Kaka-Price** | Risk-adjusted, complex projects | High | High | 1 (Risk) |

### Model Formulas

**DHSS**: `y = x + Cx² - Cx - (6x³ - 9x² + 3x)/K`

**Bromilow**: `y = 3x² - 2x³`

**Kenley**: `y = 1 / (1 + e^(-(α + βx)))`

**Kaka-Price**: Risk-adjusted polynomial with stochastic variation

## Industry Standards

This application implements industry-standard construction cash flow forecasting methodologies:
- DHSS expenditure model (Hudson's Formula)
- Standard retention mechanics
- Practical completion and defects liability periods
- Multi-currency support for international projects

## Support

For issues or questions, please contact Corevantis support or refer to the project documentation.

## License

[Your License Here]

## Credits

Built by Corevantis - Commercial Intelligence for Construction Projects

Forecasting models based on:
- DHSS Model: Hudson's Formula (Industry Standard)
- Bromilow Model: Bromilow, F.J. (1971)
- Kenley Model: Kenley, R. and Wilson, O.D. (1986, 1989)
- Kaka & Price Model: Kaka, A.P. and Price, A.D.F. (1991-1996)
