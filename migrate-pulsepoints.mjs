#!/usr/bin/env node

/**
 * PulsePoints Migration Script
 * 
 * This script adds the `pulsepoints: 1` field to all users who don't have it.
 * Run this ONCE to backfill existing users.
 * 
 * Usage: node migrate-pulsepoints.mjs
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, updateDoc, doc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBs-cxHBQvFzF-bJPYOE7SrEW_bHIEIRyQ",
  authDomain: "ecgkid-pulsepoint.firebaseapp.com",
  projectId: "ecgkid-pulsepoint",
  storageBucket: "ecgkid-pulsepoint.firebasestorage.app",
  messagingSenderId: "644469296",
  appId: "1:644469296:web:e44eb5f4f0b4a0c5e7d4e5",
  measurementId: "G-YPQJ8WMXJ0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function migratePulsepoints() {
  console.log('🔍 Starting PulsePoints migration...\n');
  
  try {
    const usersRef = collection(db, 'users');
    const snapshot = await getDocs(usersRef);
    
    let updated = 0;
    let skipped = 0;
    let errors = 0;
    
    console.log(`📊 Found ${snapshot.docs.length} users to check\n`);
    
    for (const userDoc of snapshot.docs) {
      const data = userDoc.data();
      const userId = userDoc.id;
      
      try {
        // Check if pulsepoints field is missing or explicitly 0
        if (data.pulsepoints === undefined || data.pulsepoints === null) {
          await updateDoc(doc(db, 'users', userId), {
            pulsepoints: 1
          });
          console.log(`✅ Updated user ${userId.substring(0, 8)}... : pulsepoints = 1`);
          updated++;
        } else {
          console.log(`⏭️  Skipped user ${userId.substring(0, 8)}... : pulsepoints = ${data.pulsepoints}`);
          skipped++;
        }
      } catch (error) {
        console.error(`❌ Error updating user ${userId}:`, error.message);
        errors++;
      }
    }
    
    console.log(`\n${'='.repeat(60)}`);
    console.log(`📊 Migration Complete:`);
    console.log(`   ✅ Updated: ${updated} users`);
    console.log(`   ⏭️  Skipped: ${skipped} users (already have pulsepoints)`);
    console.log(`   ❌ Errors: ${errors} users`);
    console.log(`${'='.repeat(60)}\n`);
    
    if (updated > 0) {
      console.log('✨ Success! All users now have pulsepoints field.');
    } else if (skipped === snapshot.docs.length) {
      console.log('ℹ️  No migration needed. All users already have pulsepoints.');
    }
    
  } catch (error) {
    console.error('❌ Fatal error during migration:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Run migration
migratePulsepoints();
