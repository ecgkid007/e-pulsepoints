# Simple PowerShell deployment script for ICU Procedure Video Upload System
param(
    [string]$AdminKey = ""
)

Write-Host "🚀 ICU Procedure Video Upload System Deployment" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""

# Step 1: Check prerequisites
Write-Host "Step 1: Checking prerequisites..." -ForegroundColor Yellow
try {
    $wranglerVersion = wrangler --version
    Write-Host "✅ Wrangler CLI found: $wranglerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Wrangler CLI not found. Install with: npm install -g wrangler" -ForegroundColor Red
    exit 1
}

# Step 2: Check authentication
Write-Host "Step 2: Checking Cloudflare authentication..." -ForegroundColor Yellow
try {
    $whoami = wrangler whoami
    Write-Host "✅ Authenticated with Cloudflare: $whoami" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Not authenticated with Cloudflare" -ForegroundColor Yellow
    Write-Host "Please run: wrangler auth login" -ForegroundColor Cyan
    exit 1
}

# Step 3: Create R2 bucket
Write-Host "Step 3: Creating R2 bucket..." -ForegroundColor Yellow
try {
    $bucketResult = wrangler r2 bucket create ecgkid-procedure-videos 2>$null
    Write-Host "✅ R2 bucket ready: ecgkid-procedure-videos" -ForegroundColor Green
} catch {
    Write-Host "ℹ️ R2 bucket may already exist (this is OK)" -ForegroundColor Cyan
}

# Step 4: Generate admin key if not provided
Write-Host "Step 4: Setting up admin API key..." -ForegroundColor Yellow
if ([string]::IsNullOrEmpty($AdminKey)) {
    $AdminKey = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | ForEach-Object {[char]$_})
    Write-Host "🔑 Generated admin key: $AdminKey" -ForegroundColor Cyan
    Write-Host "⚠️ SAVE THIS KEY! You'll need it for uploads." -ForegroundColor Yellow
} else {
    Write-Host "✅ Using provided admin key" -ForegroundColor Green
}

# Step 5: Set admin key secret
Write-Host "Step 5: Setting admin key in Cloudflare..." -ForegroundColor Yellow
try {
    $AdminKey | wrangler secret put ADMIN_API_KEY -c cloudflare-workers\wrangler-procedure.toml
    Write-Host "✅ Admin key configured in Cloudflare" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to set admin key. Check wrangler-procedure.toml exists." -ForegroundColor Red
    exit 1
}

# Step 6: Deploy worker
Write-Host "Step 6: Deploying Cloudflare Worker..." -ForegroundColor Yellow
try {
    Push-Location cloudflare-workers
    $deployResult = wrangler deploy -c wrangler-procedure.toml
    Write-Host "✅ Worker deployed successfully" -ForegroundColor Green
    Pop-Location
} catch {
    Write-Host "❌ Worker deployment failed" -ForegroundColor Red
    Pop-Location
    exit 1
}

# Step 7: Build application
Write-Host "Step 7: Building React application..." -ForegroundColor Yellow
try {
    $buildResult = npm run build
    Write-Host "✅ Application built successfully" -ForegroundColor Green
} catch {
    Write-Host "❌ Application build failed" -ForegroundColor Red
    exit 1
}

# Success message
Write-Host ""
Write-Host "🎉 Deployment Complete!" -ForegroundColor Green
Write-Host "======================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Run: npm run dev" -ForegroundColor White
Write-Host "2. Open: http://localhost:8080/admin/procedure-videos" -ForegroundColor White
Write-Host "3. Use admin key: $AdminKey" -ForegroundColor White
Write-Host "4. Upload videos for ICU procedures" -ForegroundColor White
Write-Host ""
Write-Host "📖 See STEP_BY_STEP_DEPLOYMENT.md for detailed instructions" -ForegroundColor Blue