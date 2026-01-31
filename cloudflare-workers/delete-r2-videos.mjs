// Delete all videos from R2 bucket
// Run from cloudflare-workers directory

async function deleteAllVideos() {
  const BUCKET_NAME = 'epulsepoints-reels';
  const CLOUDFLARE_ACCOUNT_ID = '5d75b7f1f1dab35e01f67c603b2fd99d'; // From wrangler.toml
  
  console.log('🗑️ Deleting all videos from R2 bucket...');
  console.log('📝 Note: This requires manual deletion via Cloudflare dashboard or wrangler CLI');
  console.log('');
  console.log('Options:');
  console.log('');
  console.log('1. Via Cloudflare Dashboard:');
  console.log('   https://dash.cloudflare.com/5d75b7f1f1dab35e01f67c603b2fd99d/r2/default/buckets/epulsepoints-reels/objects');
  console.log('   - Select all objects');
  console.log('   - Click Delete');
  console.log('');
  console.log('2. Via wrangler CLI (run each command):');
  console.log('   cd cloudflare-workers');
  
  // List common video filenames based on previous uploads
  const videoFiles = [
    'reels/reel-001-1734904800.mp4',
    'reels/reel-002-1734904801.mp4',
    'reels/reel-003-1734904802.mp4',
    'reels/reel-004-1734904803.mp4',
    'reels/reel-005-1734904804.mp4',
    'reels/reel-006-1734904805.mp4',
    'reels/reel-007-1734904806.mp4',
  ];
  
  console.log('');
  console.log('Run these commands to delete each video:');
  videoFiles.forEach(file => {
    console.log(`   npx wrangler r2 object delete ${file} --bucket ${BUCKET_NAME}`);
  });
  
  console.log('');
  console.log('Or delete all at once via dashboard (faster)');
}

deleteAllVideos();
