/**
 * Set Admin Status Script
 * Run this in browser console while logged in to set your account as admin
 */

import { doc, updateDoc } from 'firebase/firestore';
import { db, auth } from './firebase';

export async function setCurrentUserAsAdmin() {
  const user = auth.currentUser;
  
  if (!user) {
    console.error('❌ No user logged in! Please log in first.');
    return;
  }

  try {
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, {
      isAdmin: true
    });
    
    console.log('✅ Successfully set admin status for user:', user.email);
    console.log('🔄 Please refresh the page for changes to take effect.');
    
    return true;
  } catch (error) {
    console.error('❌ Failed to set admin status:', error);
    console.error('You may need to manually add isAdmin: true to your user document in Firestore Console');
    return false;
  }
}

// Auto-run if in browser console
if (typeof window !== 'undefined') {
  console.log('📝 To set admin status, run: setCurrentUserAsAdmin()');
}
