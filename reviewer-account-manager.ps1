# PowerShell Script for Reviewer Account Management
# ECGKid PulsePoints - Google Play Store Review Setup
# 
# Usage:
#   .\reviewer-account-manager.ps1 -Action setup     # Full setup
#   .\reviewer-account-manager.ps1 -Action test      # Run tests
#   .\reviewer-account-manager.ps1 -Action verify    # Quick verify
#   .\reviewer-account-manager.ps1 -Action help      # Show help

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet('setup', 'test', 'verify', 'help')]
    [string]$Action = 'help'
)

# Color output functions
function Write-Success { param($Message) Write-Host $Message -ForegroundColor Green }
function Write-Error { param($Message) Write-Host $Message -ForegroundColor Red }
function Write-Info { param($Message) Write-Host $Message -ForegroundColor Cyan }
function Write-Warning { param($Message) Write-Host $Message -ForegroundColor Yellow }

function Show-Help {
    Write-Host "`n🏆 ECGKid PulsePoints - Reviewer Account Manager" -ForegroundColor Magenta
    Write-Host "=================================================" -ForegroundColor Magenta
    Write-Host ""
    Write-Host "Available Actions:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  setup   " -ForegroundColor Green -NoNewline
    Write-Host "- Complete reviewer account setup with unlimited resources"
    Write-Host "  test    " -ForegroundColor Green -NoNewline  
    Write-Host "- Run comprehensive tests to verify all functionality"
    Write-Host "  verify  " -ForegroundColor Green -NoNewline
    Write-Host "- Quick verification of existing reviewer account"
    Write-Host "  help    " -ForegroundColor Green -NoNewline
    Write-Host "- Show this help message"
    Write-Host ""
    Write-Host "Examples:" -ForegroundColor Yellow
    Write-Host "  .\reviewer-account-manager.ps1 -Action setup"
    Write-Host "  .\reviewer-account-manager.ps1 -Action test"
    Write-Host ""
    Write-Host "Reviewer Account Details:" -ForegroundColor Yellow
    Write-Host "  📧 Email: epulsepoints@gmail.com"
    Write-Host "  🔐 Password: ReviewerPass2024!"
    Write-Host "  🎯 Purpose: Google Play Store review process"
    Write-Host ""
}

function Start-ReviewerSetup {
    Write-Info "🚀 Starting reviewer account setup..."
    Write-Host ""
    
    try {
        # Check if Node.js is available
        $nodeVersion = node --version 2>$null
        if (-not $nodeVersion) {
            Write-Error "❌ Node.js not found. Please install Node.js to continue."
            return
        }
        
        Write-Info "📦 Node.js version: $nodeVersion"
        
        # Install dependencies if needed
        if (-not (Test-Path "node_modules")) {
            Write-Info "📥 Installing dependencies..."
            npm install
        }
        
        # Run the setup script
        Write-Info "🔧 Running reviewer account setup..."
        node setup-reviewer-account.mjs
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "`n✅ Reviewer account setup completed successfully!"
            Write-Host ""
            Write-Success "📋 Account Information:"
            Write-Success "   📧 Email: epulsepoints@gmail.com"
            Write-Success "   🔐 Password: ReviewerPass2024!"
            Write-Success "   💎 Hearts: 999 (Unlimited)"
            Write-Success "   💰 Gems: 99,999 (Unlimited)"
            Write-Success "   ⚡ PulsePoints: 99,999 (Unlimited)"
            Write-Success "   🛍️ Digital Store: Free access"
            Write-Success "   🏆 All premium features unlocked"
            Write-Host ""
            Write-Success "🎉 Ready for Google Play Store review!"
        } else {
            Write-Error "❌ Setup failed with exit code $LASTEXITCODE"
        }
        
    } catch {
        Write-Error "❌ Setup failed: $_"
    }
}

function Start-ReviewerTest {
    Write-Info "🧪 Running comprehensive reviewer system tests..."
    Write-Host ""
    
    try {
        # Check if Node.js is available
        $nodeVersion = node --version 2>$null
        if (-not $nodeVersion) {
            Write-Error "❌ Node.js not found. Please install Node.js to continue."
            return
        }
        
        # Run the test script
        Write-Info "🔍 Executing test suite..."
        node test-reviewer-system.mjs
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "`n✅ All tests passed! Reviewer system is working correctly."
        } else {
            Write-Error "❌ Some tests failed. Please check the output above for details."
        }
        
    } catch {
        Write-Error "❌ Test execution failed: $_"
    }
}

function Start-ReviewerVerify {
    Write-Info "🔍 Verifying existing reviewer account..."
    Write-Host ""
    
    try {
        # Run quick verification
        node setup-reviewer-account.mjs --verify-only
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "`n✅ Reviewer account verification passed!"
        } else {
            Write-Warning "⚠️ Verification failed. Consider running full setup."
        }
        
    } catch {
        Write-Error "❌ Verification failed: $_"
    }
}

function Show-ReviewerStatus {
    Write-Info "📊 Current reviewer account status:"
    Write-Host ""
    Write-Host "Expected Configuration:" -ForegroundColor Yellow
    Write-Host "  📧 Email: epulsepoints@gmail.com" -ForegroundColor Gray
    Write-Host "  💎 Hearts: 999+" -ForegroundColor Gray
    Write-Host "  💰 Gems: 99,999+" -ForegroundColor Gray
    Write-Host "  ⚡ PulsePoints: 99,999+" -ForegroundColor Gray
    Write-Host "  🔬 ECG Credits: 999+" -ForegroundColor Gray
    Write-Host "  🏆 Reviewer Status: Enabled" -ForegroundColor Gray
    Write-Host "  🛍️ Store Access: Free (all digital products)" -ForegroundColor Gray
    Write-Host ""
}

# Main execution
switch ($Action) {
    'setup' {
        Show-ReviewerStatus
        Start-ReviewerSetup
    }
    'test' {
        Show-ReviewerStatus
        Start-ReviewerTest
    }
    'verify' {
        Show-ReviewerStatus
        Start-ReviewerVerify
    }
    'help' {
        Show-Help
    }
    default {
        Write-Warning "⚠️ Invalid action: $Action"
        Show-Help
    }
}

Write-Host ""