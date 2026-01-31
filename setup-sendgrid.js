#!/usr/bin/env node

/**
 * SendGrid Setup Script for ECGKid PulsePoints
 * 
 * This script helps you configure SendGrid for email delivery
 */

const { execSync } = require('child_process');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function main() {
  console.log('\n🚀 ECGKid PulsePoints - SendGrid Setup\n');
  console.log('This script will help you configure SendGrid for email delivery.\n');

  // Check if Firebase CLI is installed
  try {
    execSync('firebase --version', { stdio: 'ignore' });
  } catch (error) {
    console.error('❌ Firebase CLI not installed. Install it with:');
    console.error('   npm install -g firebase-tools\n');
    process.exit(1);
  }

  console.log('📋 Step 1: Get SendGrid API Key');
  console.log('   1. Go to https://app.sendgrid.com/settings/api_keys');
  console.log('   2. Click "Create API Key"');
  console.log('   3. Name it "ECGKid-PulsePoints"');
  console.log('   4. Select "Full Access" or "Mail Send" permission');
  console.log('   5. Copy the API key (you won\'t see it again!)\n');

  const apiKey = await question('Paste your SendGrid API Key: ');

  if (!apiKey || apiKey.length < 20) {
    console.error('\n❌ Invalid API key. Please try again.\n');
    process.exit(1);
  }

  console.log('\n📧 Step 2: Verify Sender Email');
  console.log('   SendGrid requires you to verify your sender email address.');
  console.log('   1. Go to https://app.sendgrid.com/settings/sender_auth/senders');
  console.log('   2. Click "Create New Sender"');
  console.log('   3. Fill in your details');
  console.log('   4. Verify the email they send you\n');

  const senderEmail = await question('Enter your verified sender email (e.g., noreply@yourdomain.com): ');

  if (!senderEmail || !senderEmail.includes('@')) {
    console.error('\n❌ Invalid email address. Please try again.\n');
    process.exit(1);
  }

  console.log('\n🔧 Step 3: Configure Firebase Functions');
  console.log('   Setting environment variables...\n');

  try {
    // Set SendGrid API key
    execSync(`firebase functions:config:set sendgrid.key="${apiKey}"`, { stdio: 'inherit' });
    console.log('✅ SendGrid API key configured');

    // Set sender email
    execSync(`firebase functions:config:set sendgrid.sender="${senderEmail}"`, { stdio: 'inherit' });
    console.log('✅ Sender email configured');

    console.log('\n📦 Step 4: Deploy Cloud Functions');
    const deploy = await question('Deploy functions now? (y/n): ');

    if (deploy.toLowerCase() === 'y') {
      console.log('\n🚀 Deploying Cloud Functions...\n');
      execSync('cd functions && npm run build && firebase deploy --only functions:sendProductPurchaseEmail', { stdio: 'inherit' });
      console.log('\n✅ Cloud Functions deployed successfully!');
    } else {
      console.log('\n⏭️  Skipped deployment. Deploy later with:');
      console.log('   cd functions && npm run build && firebase deploy --only functions:sendProductPurchaseEmail');
    }

    console.log('\n✨ Setup Complete!');
    console.log('\n📝 Next Steps:');
    console.log('   1. Test email delivery by purchasing a product');
    console.log('   2. Check Firestore > emailNotifications for status');
    console.log('   3. Monitor SendGrid dashboard for delivery stats');
    console.log('   4. Set up domain authentication for better deliverability');
    console.log('\n💡 Tips:');
    console.log('   - Use a custom domain (not Gmail) for better deliverability');
    console.log('   - Verify your domain in SendGrid for higher sending limits');
    console.log('   - Monitor your sender reputation in SendGrid dashboard');
    console.log('\n🎉 Happy sending!\n');

  } catch (error) {
    console.error('\n❌ Error during setup:', error.message);
    console.error('\nTry running these commands manually:');
    console.error(`  firebase functions:config:set sendgrid.key="${apiKey}"`);
    console.error(`  firebase functions:config:set sendgrid.sender="${senderEmail}"`);
    process.exit(1);
  }

  rl.close();
}

main().catch(console.error);
