-- Community Posts Table
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  userName TEXT NOT NULL,
  userAvatar TEXT,
  userTitle TEXT,
  verified INTEGER DEFAULT 0,
  content TEXT NOT NULL,
  type TEXT DEFAULT 'general',
  category TEXT DEFAULT 'all',
  imageUrl TEXT,
  likesCount INTEGER DEFAULT 0,
  commentsCount INTEGER DEFAULT 0,
  hashtags TEXT, -- JSON array stored as text
  createdAt INTEGER NOT NULL, -- Unix timestamp in milliseconds
  updatedAt INTEGER NOT NULL
);

-- Comments Table
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  postId TEXT NOT NULL,
  userId TEXT NOT NULL,
  userName TEXT NOT NULL,
  userAvatar TEXT,
  content TEXT NOT NULL,
  likesCount INTEGER DEFAULT 0,
  createdAt INTEGER NOT NULL,
  FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE
);

-- Likes Table (for posts)
CREATE TABLE IF NOT EXISTS likes (
  id TEXT PRIMARY KEY,
  postId TEXT NOT NULL,
  userId TEXT NOT NULL,
  createdAt INTEGER NOT NULL,
  UNIQUE(postId, userId),
  FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE
);

-- Comment Likes Table
CREATE TABLE IF NOT EXISTS comment_likes (
  id TEXT PRIMARY KEY,
  commentId TEXT NOT NULL,
  userId TEXT NOT NULL,
  createdAt INTEGER NOT NULL,
  UNIQUE(commentId, userId),
  FOREIGN KEY (commentId) REFERENCES comments(id) ON DELETE CASCADE
);

-- User Profiles Table
CREATE TABLE IF NOT EXISTS user_profiles (
  userId TEXT PRIMARY KEY,
  userName TEXT NOT NULL,
  displayName TEXT,
  prefix TEXT,
  avatar TEXT,
  bio TEXT,
  title TEXT,
  institution TEXT,
  verified INTEGER DEFAULT 0,
  joinDate INTEGER NOT NULL,
  postsCount INTEGER DEFAULT 0,
  followersCount INTEGER DEFAULT 0,
  followingCount INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 0,
  completedModules INTEGER DEFAULT 0
);

-- Follows Table
CREATE TABLE IF NOT EXISTS follows (
  id TEXT PRIMARY KEY,
  followerId TEXT NOT NULL,
  followingId TEXT NOT NULL,
  createdAt INTEGER NOT NULL,
  UNIQUE(followerId, followingId)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_posts_createdAt ON posts(createdAt DESC);
CREATE INDEX IF NOT EXISTS idx_posts_userId ON posts(userId);
CREATE INDEX IF NOT EXISTS idx_comments_postId ON comments(postId, createdAt DESC);
CREATE INDEX IF NOT EXISTS idx_comments_userId ON comments(userId);
CREATE INDEX IF NOT EXISTS idx_likes_postId ON likes(postId);
CREATE INDEX IF NOT EXISTS idx_likes_userId ON likes(userId);
CREATE INDEX IF NOT EXISTS idx_comment_likes_commentId ON comment_likes(commentId);
CREATE INDEX IF NOT EXISTS idx_comment_likes_userId ON comment_likes(userId);
CREATE INDEX IF NOT EXISTS idx_follows_followerId ON follows(followerId);
CREATE INDEX IF NOT EXISTS idx_follows_followingId ON follows(followingId);
