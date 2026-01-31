import fs from 'fs';

console.log('🔧 Rebuilding ecg-quizzes-26-50.json from TypeScript file...');

try {
  // Read the TypeScript file
  let tsContent = fs.readFileSync('./src/data/ecg-quizzes-26-50.ts', 'utf8');
  
  // Extract the JSON object from the TypeScript file
  const startIndex = tsContent.indexOf('{');
  const lastIndex = tsContent.lastIndexOf('}');
  
  if (startIndex === -1 || lastIndex === -1) {
    throw new Error('Could not find JSON object in TypeScript file');
  }
  
  let jsonContent = tsContent.substring(startIndex, lastIndex + 1);
  
  // Clean up TypeScript-specific syntax
  jsonContent = jsonContent
    .replace(/const\s+\w+\s*=\s*/, '')  // Remove const declaration
    .replace(/export\s+default\s+\w+;?/, '') // Remove export statement
    .replace(/;?\s*$/, ''); // Remove trailing semicolon
  
  // Parse to validate and reformat
  const parsed = JSON.parse(jsonContent);
  const formatted = JSON.stringify(parsed, null, 2);
  
  // Write the clean JSON file
  fs.writeFileSync('./src/data/ecg-quizzes-26-50.json', formatted, 'utf8');
  
  console.log('✅ Successfully rebuilt ecg-quizzes-26-50.json');
  console.log(`📊 Contains ${parsed.quizzes?.length || 0} quizzes`);
  
} catch (error) {
  console.error('❌ Failed to rebuild JSON file:', error.message);
}