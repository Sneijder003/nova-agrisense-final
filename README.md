# Nova AgriSense
Nova AgriSense is an AI-powered agricultural assistant for Rwanda.
It helps farmers with crop diagnosis, disease detection from images, voice guidance, and practical farming advice in Kinyarwanda + English.

## Key features
- Modern agriculture dashboard (yield trends, disease distribution, weather, regional performance)
- AI chat assistant powered by Amazon Nova (Bedrock)
- Crop image analysis endpoint
- Voice endpoint scaffold for speech workflow
- Mobile-friendly, attractive UI for broad farmer usability

## Tech stack
- Next.js 16 (App Router) + TypeScript
- Tailwind CSS
- Recharts + Framer Motion
- AWS Bedrock (Amazon Nova model integration)

## Who needs an AWS account?
Only the app owner/deployer needs AWS credentials.
Farmers and end users do NOT need AWS accounts.
They only open the website and use the assistant normally.

## Local setup
1. Install dependencies:
```bash
npm install
```
2. Create env file from example:
```bash
copy .env.local.example .env.local
```
3. Fill in AWS values in `.env.local`:
```env
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
AWS_REGION=us-east-1
```
4. Run development server:
```bash
npm run dev
```
5. Open `http://localhost:3000`

## Production build check
```bash
npm run build
```

## API routes
- `POST /api/chat` -> text chat with Nova
- `POST /api/image` -> image analysis with Nova
- `POST /api/voice` -> voice workflow endpoint (currently text-focused response)
- `POST /api/ask` -> compatibility text ask endpoint

## Deploy for all Rwandan farmers (public access)
Deploy this app to a public host (recommended: Vercel).

1. Push project to GitHub
2. Import repository into Vercel
3. Add environment variables in Vercel project settings:
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `AWS_REGION`
4. Deploy
5. Share the public URL with farmers

After deployment, any farmer with internet can use it without logging into AWS.

## Security notes
- Never commit real AWS keys to GitHub
- Keep secrets only in `.env.local` (local) and platform secret settings (production)
