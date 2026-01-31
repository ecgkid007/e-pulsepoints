// Test script to verify image accessibility in development
console.log('🔍 Testing ECG Image Accessibility');
console.log('==================================\n');

const testUrls = [
  'http://localhost:8082/ecg/best_ecg_images/afib-rvr.png',
  'http://localhost:8082/ecg/best_ecg_images/AWMI.png',
  'http://localhost:8082/ecg/best_ecg_images/atrial-flutter.png'
];

async function testImageAccess() {
  console.log('📡 Testing image URLs through dev server...\n');
  
  for (const url of testUrls) {
    try {
      const response = await fetch(url, { method: 'HEAD' });
      const status = response.ok ? '✅' : '❌';
      console.log(`${status} ${url} - Status: ${response.status}`);
    } catch (error) {
      console.log(`❌ ${url} - Error: ${error.message}`);
    }
  }
}

// Alternative path testing
const altPaths = [
  '/ecg/best_ecg_images/afib-rvr.png',
  './ecg/best_ecg_images/afib-rvr.png',
  'ecg/best_ecg_images/afib-rvr.png'
];

async function testPathVariations() {
  console.log('\n🔀 Testing path variations...\n');
  
  for (const path of altPaths) {
    const fullUrl = `http://localhost:8082${path.startsWith('/') ? '' : '/'}${path}`;
    try {
      const response = await fetch(fullUrl, { method: 'HEAD' });
      const status = response.ok ? '✅' : '❌';
      console.log(`${status} ${path} - Status: ${response.status}`);
    } catch (error) {
      console.log(`❌ ${path} - Error: ${error.message}`);
    }
  }
}

if (typeof window !== 'undefined') {
  // Running in browser
  testImageAccess().then(() => testPathVariations());
} else {
  console.log('📝 Run this in browser console when dev server is running');
  console.log('Copy and paste the following code:\n');
  console.log(`
const testUrls = ${JSON.stringify(testUrls, null, 2)};
const altPaths = ${JSON.stringify(altPaths, null, 2)};

// Test 1: Direct URLs
console.log('📡 Testing direct URLs...');
for (const url of testUrls) {
  fetch(url, { method: 'HEAD' })
    .then(response => console.log(\`✅ \${url} - Status: \${response.status}\`))
    .catch(error => console.log(\`❌ \${url} - Error: \${error.message}\`));
}

// Test 2: Path variations
console.log('🔀 Testing path variations...');
for (const path of altPaths) {
  const fullUrl = \`http://localhost:8082\${path.startsWith('/') ? '' : '/'}\${path}\`;
  fetch(fullUrl, { method: 'HEAD' })
    .then(response => console.log(\`✅ \${path} - Status: \${response.status}\`))
    .catch(error => console.log(\`❌ \${path} - Error: \${error.message}\`));
}
`);
}