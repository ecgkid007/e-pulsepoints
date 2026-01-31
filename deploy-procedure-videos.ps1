# Deploy ICU Procedure Video Upload System (PowerShell)
# Usage: .\deploy-procedure-videos.ps1

param(
    [string]$AdminKey = ""
)

Write-Host "🚀 Deploying ICU Procedure Video Upload System..." -ForegroundColor Green

# Check if wrangler is installed
if (-not (Get-Command wrangler -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Error: wrangler CLI not found. Install with: npm install -g wrangler" -ForegroundColor Red
    exit 1
}

# Check if wrangler is authenticated
try {
    wrangler whoami | Out-Null
}
catch {
    Write-Host "🔑 Please authenticate with Cloudflare:" -ForegroundColor Yellow
    wrangler auth login
}

Write-Host "📁 Creating Cloudflare R2 bucket..." -ForegroundColor Blue
# Create R2 bucket (will skip if exists)
try {
    wrangler r2 bucket create ecgkid-procedure-videos
    Write-Host "✅ Created R2 bucket: ecgkid-procedure-videos" -ForegroundColor Green
}
catch {
    Write-Host "ℹ️  Bucket may already exist" -ForegroundColor Yellow
}

Write-Host "🗃️ Creating KV namespace..." -ForegroundColor Blue
# Create KV namespace (will skip if exists)
try {
    $kvOutput = wrangler kv:namespace create "UPLOAD_KV" --preview=false
    $kvIdMatch = $kvOutput | Select-String 'id = "([^"]*)".'
    if ($kvIdMatch) {
        $kvId = $kvIdMatch.Matches[0].Groups[1].Value
        Write-Host "Created KV namespace with ID: $kvId" -ForegroundColor Green
        Write-Host "Please update wrangler-procedure.toml with this ID" -ForegroundColor Yellow
    }
}
catch {
    Write-Host "ℹ️  KV namespace may already exist" -ForegroundColor Yellow
}

Write-Host "🔐 Setting up admin API key..." -ForegroundColor Blue
if (-not $AdminKey) {
    $userInput = Read-Host "Enter a secure admin API key (or press Enter to generate one)"
    if ([string]::IsNullOrEmpty($userInput)) {
        # Generate random admin key using built-in .NET method
        $AdminKey = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | ForEach-Object {[char]$_})
        Write-Host "Generated admin key: $AdminKey" -ForegroundColor Cyan
        Write-Host "⚠️  Save this key securely - you'll need it for uploads!" -ForegroundColor Yellow
    } else {
        $AdminKey = $userInput
    }
}

# Set the secret
Write-Host "Setting admin key in Cloudflare..." -ForegroundColor Blue
echo $AdminKey | wrangler secret put ADMIN_API_KEY -c cloudflare-workers\wrangler-procedure.toml

Write-Host "☁️  Deploying Cloudflare Worker..." -ForegroundColor Blue
Set-Location cloudflare-workers
wrangler deploy -c wrangler-procedure.toml
Set-Location ..

Write-Host "🔥 Deploying Firebase rules..." -ForegroundColor Blue
if (Test-Path "firestore.rules") {
    firebase deploy --only firestore:rules
} else {
    Write-Host "⚠️  firestore.rules not found - please update rules manually" -ForegroundColor Yellow
}

Write-Host "📱 Building React app..." -ForegroundColor Blue
npm run build

Write-Host ""
Write-Host "✅ Deployment Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor Cyan
Write-Host "1. Access admin panel at: /admin/procedure-videos"
Write-Host "2. Use admin key: $AdminKey"
Write-Host "3. Upload videos for ICU procedures"
Write-Host "4. Test video playback in ICU Procedure Viewer"
Write-Host ""
Write-Host "📖 See PROCEDURE_VIDEO_UPLOAD_SYSTEM.md for detailed setup instructions" -ForegroundColor Blue