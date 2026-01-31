/**
 * Clear Daily Tasks Cache
 * Run this in the browser console to force regenerate today's tasks
 */

// Clear localStorage daily tasks
const today = new Date().toISOString().split('T')[0];
const userId = localStorage.getItem('guestUserId') || 'guest-user';

// Clear today's tasks from localStorage
const taskKey = `daily-tasks-${userId}-${today}`;
localStorage.removeItem(taskKey);
console.log(`✅ Cleared ${taskKey}`);

// Clear stats if needed (optional)
// localStorage.removeItem(`daily-tasks-stats-${userId}`);

console.log('🎯 Daily tasks cache cleared! Refresh the page to see new tasks.');
console.log('📚 New guaranteed tasks: Login + Lesson + Algorithm + Event');
