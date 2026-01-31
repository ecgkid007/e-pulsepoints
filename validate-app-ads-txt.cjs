#!/usr/bin/env node

/**
 * app-ads.txt Validation Script
 * 
 * Purpose: Ensures app-ads.txt file exists, is correctly formatted,
 * and follows IAB app-ads.txt specification for Google AdMob.
 * 
 * Usage:
 *   node validate-app-ads-txt.js
 * 
 * Exit codes:
 *   0 = Success (file valid)
 *   1 = Failure (file missing or invalid)
 */

const fs = require('fs');
const path = require('path');

// Configuration
const EXPECTED_CONTENT = 'google.com, pub-8771007845211506, DIRECT, f08c47fec0942fa0';
const PUBLIC_DIR = path.join(__dirname, 'public');
const DIST_DIR = path.join(__dirname, 'dist');
const FILE_NAME = 'app-ads.txt';

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  bold: '\x1b[1m'
};

/**
 * Log success message
 */
function logSuccess(message) {
  console.log(`${colors.green}✓${colors.reset} ${message}`);
}

/**
 * Log error message
 */
function logError(message) {
  console.error(`${colors.red}✗${colors.reset} ${message}`);
}

/**
 * Log warning message
 */
function logWarning(message) {
  console.warn(`${colors.yellow}⚠${colors.reset} ${message}`);
}

/**
 * Log info message
 */
function logInfo(message) {
  console.log(`${colors.blue}ℹ${colors.reset} ${message}`);
}

/**
 * Validate a single app-ads.txt file
 * @param {string} filePath - Path to the file
 * @returns {object} - Validation result with success flag and errors
 */
function validateFile(filePath) {
  const result = {
    success: true,
    errors: []
  };

  // Check file existence
  if (!fs.existsSync(filePath)) {
    result.success = false;
    result.errors.push('File does not exist');
    return result;
  }

  // Read file content
  const content = fs.readFileSync(filePath, 'utf8');
  
  // Trim to remove leading/trailing whitespace
  const trimmedContent = content.trim();

  // Check exact content match
  if (trimmedContent !== EXPECTED_CONTENT) {
    result.success = false;
    result.errors.push('Content does not match expected format');
    result.errors.push(`Expected: "${EXPECTED_CONTENT}"`);
    result.errors.push(`Found:    "${trimmedContent}"`);
  }

  // Check for BOM (Byte Order Mark)
  if (content.charCodeAt(0) === 0xFEFF) {
    result.success = false;
    result.errors.push('File contains BOM (Byte Order Mark) - must be removed');
  }

  // Check for extra lines
  const lines = content.split(/\r?\n/);
  const nonEmptyLines = lines.filter(line => line.trim() !== '');
  if (nonEmptyLines.length > 1) {
    result.success = false;
    result.errors.push(`File contains ${nonEmptyLines.length} lines, expected 1`);
  }

  // Check for trailing spaces
  if (trimmedContent !== content.replace(/\r?\n$/, '')) {
    logWarning('File contains trailing newline or spaces (acceptable but not recommended)');
  }

  // Check line endings (prefer LF over CRLF)
  if (content.includes('\r\n')) {
    logWarning('File uses CRLF line endings (Windows style). LF (Unix) is preferred.');
  }

  return result;
}

/**
 * Main validation function
 */
function main() {
  console.log(`\n${colors.bold}=== app-ads.txt Validation ===${colors.reset}\n`);
  
  logInfo('Validating app-ads.txt for AdMob integration');
  logInfo(`Publisher ID: pub-8771007845211506\n`);

  let hasErrors = false;

  // Validate public/app-ads.txt
  const publicFilePath = path.join(PUBLIC_DIR, FILE_NAME);
  console.log(`${colors.bold}1. Checking public/${FILE_NAME}${colors.reset}`);
  
  const publicResult = validateFile(publicFilePath);
  
  if (publicResult.success) {
    logSuccess(`File exists and is valid`);
    logSuccess(`Location: ${publicFilePath}`);
  } else {
    hasErrors = true;
    logError(`Validation failed for public/${FILE_NAME}`);
    publicResult.errors.forEach(err => logError(`  - ${err}`));
  }

  console.log('');

  // Validate dist/app-ads.txt
  const distFilePath = path.join(DIST_DIR, FILE_NAME);
  console.log(`${colors.bold}2. Checking dist/${FILE_NAME}${colors.reset}`);
  
  if (!fs.existsSync(DIST_DIR)) {
    logWarning('dist/ directory does not exist (run "npm run build" first)');
  } else {
    const distResult = validateFile(distFilePath);
    
    if (distResult.success) {
      logSuccess(`File exists and is valid in deployment directory`);
      logSuccess(`Location: ${distFilePath}`);
    } else {
      hasErrors = true;
      logError(`Validation failed for dist/${FILE_NAME}`);
      distResult.errors.forEach(err => logError(`  - ${err}`));
    }
  }

  console.log('');

  // Check Firebase Hosting configuration
  console.log(`${colors.bold}3. Checking Firebase Hosting Configuration${colors.reset}`);
  
  const firebaseConfigPath = path.join(__dirname, 'firebase.json');
  if (fs.existsSync(firebaseConfigPath)) {
    const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8'));
    
    if (firebaseConfig.hosting && firebaseConfig.hosting.public === 'dist') {
      logSuccess('Firebase Hosting public directory is "dist"');
    } else {
      logWarning('Firebase Hosting public directory is not "dist"');
    }

    // Check if rewrites might interfere
    if (firebaseConfig.hosting && firebaseConfig.hosting.rewrites) {
      const appAdsRewrite = firebaseConfig.hosting.rewrites.find(r => 
        r.source === '/app-ads.txt' || r.source === '**'
      );
      
      if (appAdsRewrite && appAdsRewrite.source === '/app-ads.txt') {
        logError('Firebase rewrite rule explicitly targets /app-ads.txt - this will block access!');
        hasErrors = true;
      } else if (appAdsRewrite && appAdsRewrite.source === '**') {
        logInfo('Catch-all rewrite exists, but app-ads.txt should be served as static file');
        logInfo('Firebase serves static files before applying rewrites (this is correct)');
      }
    }
  } else {
    logWarning('firebase.json not found');
  }

  console.log('\n' + colors.bold + '=== Summary ===' + colors.reset);
  
  if (hasErrors) {
    console.log(`${colors.red}${colors.bold}VALIDATION FAILED${colors.reset}`);
    console.log(`\nFix the errors above and run validation again.\n`);
    process.exit(1);
  } else {
    console.log(`${colors.green}${colors.bold}✓ ALL CHECKS PASSED${colors.reset}`);
    console.log(`\nYour app-ads.txt file is correctly configured and ready for deployment.`);
    console.log(`\nAfter deploying to Firebase Hosting, verify public access at:`);
    console.log(`${colors.blue}https://ecgkid-pulsepoint.web.app/app-ads.txt${colors.reset}\n`);
    process.exit(0);
  }
}

// Run validation
try {
  main();
} catch (error) {
  console.error(`${colors.red}${colors.bold}FATAL ERROR:${colors.reset}`, error.message);
  process.exit(1);
}
