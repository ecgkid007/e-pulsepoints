#!/usr/bin/env node

/**
 * PulsePoints Status Checker
 * 
 * This script checks how many users have the pulsepoints field
 * and reports statistics.
 * 
 * Usage: node check-pulsepoints-status.mjs
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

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

async function checkPulsepointsStatus() {
  console.log('🔍 Checking PulsePoints status across all users...\n');
  
  try {
    const usersRef = collection(db, 'users');
    const snapshot = await getDocs(usersRef);
    
    const stats = {
      total: snapshot.docs.length,
      hasPulsepoints: 0,
      missingPulsepoints: 0,
      valueZero: 0,
      valueOne: 0,
      valueOther: 0
    };
    
    const missingUsers = [];
    const zeroUsers = [];
    
    for (const userDoc of snapshot.docs) {
      const data = userDoc.data();
      const userId = userDoc.id;
      
      if (data.pulsepoints === undefined || data.pulsepoints === null) {
        stats.missingPulsepoints++;
        missingUsers.push({
          id: userId,
          email: data.email || 'N/A',
          createdAt: data.createdAt || 'N/A'
        });
      } else {
        stats.hasPulsepoints++;
        
        if (data.pulsepoints === 0) {
          stats.valueZero++;
          zeroUsers.push({
            id: userId,
            email: data.email || 'N/A'
          });
        } else if (data.pulsepoints === 1) {
          stats.valueOne++;
        } else {
          stats.valueOther++;
        }
      }
    }
    
    console.log(`${'='.repeat(60)}`);
    console.log(`📊 PulsePoints Status Report`);
    console.log(`${'='.repeat(60)}\n`);
    
    console.log(`Total Users: ${stats.total}`);
    console.log(`\n✅ Users with pulsepoints field: ${stats.hasPulsepoints} (${((stats.hasPulsepoints/stats.total)*100).toFixed(1)}%)`);
    console.log(`   - Value = 0: ${stats.valueZero}`);
    console.log(`   - Value = 1: ${stats.valueOne}`);
    console.log(`   - Value > 1: ${stats.valueOther}`);
    
    console.log(`\n❌ Users WITHOUT pulsepoints field: ${stats.missingPulsepoints} (${((stats.missingPulsepoints/stats.total)*100).toFixed(1)}%)`);
    
    if (missingUsers.length > 0 && missingUsers.length <= 10) {
      console.log(`\n🔍 Users missing pulsepoints field:`);
      missingUsers.forEach(user => {
        console.log(`   - ${user.id.substring(0, 8)}... (${user.email}) - Created: ${user.createdAt}`);
      });
    } else if (missingUsers.length > 10) {
      console.log(`\n🔍 First 10 users missing pulsepoints field:`);
      missingUsers.slice(0, 10).forEach(user => {
        console.log(`   - ${user.id.substring(0, 8)}... (${user.email}) - Created: ${user.createdAt}`);
      });
      console.log(`   ... and ${missingUsers.length - 10} more`);
    }
    
    if (zeroUsers.length > 0 && zeroUsers.length <= 10) {
      console.log(`\n⚠️  Users with pulsepoints = 0 (should be 1):`);
      zeroUsers.forEach(user => {
        console.log(`   - ${user.id.substring(0, 8)}... (${user.email})`);
      });
    } else if (zeroUsers.length > 10) {
      console.log(`\n⚠️  Users with pulsepoints = 0 (showing first 10):`);
      zeroUsers.slice(0, 10).forEach(user => {
        console.log(`   - ${user.id.substring(0, 8)}... (${user.email})`);
      });
      console.log(`   ... and ${zeroUsers.length - 10} more`);
    }
    
    console.log(`\n${'='.repeat(60)}`);
    
    if (stats.missingPulsepoints > 0 || stats.valueZero > 0) {
      console.log(`\n⚠️  Action Required:`);
      console.log(`   Run migration script to fix: node migrate-pulsepoints.mjs`);
    } else {
      console.log(`\n✅ All users have pulsepoints field! No migration needed.`);
    }
    
  } catch (error) {
    console.error('❌ Error checking pulsepoints status:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Run status check
checkPulsepointsStatus();
