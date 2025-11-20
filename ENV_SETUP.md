# Environment Setup

## Groq API Key Configuration

After cloning the repository, you need to add your Groq API key to enable the AI Assistant feature.

### Steps:

1. Get your free API key from [Groq Console](https://console.groq.com/)

2. Open `src/environments/environment.ts`

3. Add your API key:
   ```typescript
   export const environment = {
     production: false,
     groqApiKey: 'your-groq-api-key-here'
   };
   ```

4. For production builds, also update `src/environments/environment.prod.ts`:
   ```typescript
   export const environment = {
     production: true,
     groqApiKey: 'your-production-api-key-here'
   };
   ```

### Note:
- The repository is configured to use environment variables for API keys
- Never commit API keys to public repositories
- For private repositories, you can include the key directly in the environment file

