import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trophy, Crown, Medal, Flame, Zap, TrendingUp, User, RefreshCw } from 'lucide-react';

// Stub types and functions (service temporarily removed)
type LeaderboardEntry = {
  userId: string;
  username: string;
  xp: number;
  rank: number;
  avatar?: string;
};

const getLeaderboard = async (): Promise<LeaderboardEntry[]> => {
  return [];
};

const getUserLeaderboardPosition = async (userId: string): Promise<number> => {
  return -1;
};

interface LeaderboardProps {
  currentUserId: string;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ currentUserId }) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [userPosition, setUserPosition] = useState<number>(-1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const [data, position] = await Promise.all([
        getLeaderboard(50),
        getUserLeaderboardPosition(currentUserId)
      ]);
      setLeaderboard(data);
      setUserPosition(position);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadLeaderboard();
    setRefreshing(false);
  };

  useEffect(() => {
    loadLeaderboard();
  }, [currentUserId]);

  const getRankIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Medal className="w-6 h-6 text-orange-600" />;
      default:
        return <span className="text-sm font-bold text-gray-600">#{position}</span>;
    }
  };

  const getRankBadgeColor = (position: number) => {
    if (position === 1) return 'bg-gradient-to-r from-yellow-400 via-yellow-500 to-amber-500';
    if (position === 2) return 'bg-gradient-to-r from-gray-300 via-gray-400 to-gray-500';
    if (position === 3) return 'bg-gradient-to-r from-orange-400 via-orange-500 to-red-500';
    if (position <= 10) return 'bg-gradient-to-r from-purple-400 to-purple-600';
    return 'bg-gradient-to-r from-blue-400 to-blue-600';
  };

  if (loading) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* User's Current Position */}
      {userPosition > 0 && (
        <Card className="bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 border-2 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-full ${getRankBadgeColor(userPosition)}`}>
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="font-bold text-lg text-gray-900">Your Rank</div>
                  <div className="text-sm text-gray-600">Keep learning to climb higher!</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-purple-600">#{userPosition}</div>
                <div className="text-xs text-gray-500">of all learners</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Leaderboard */}
      <Card className="shadow-2xl border-0 overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 text-white pb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-3 rounded-xl backdrop-blur-md">
                <Trophy className="w-8 h-8" />
              </div>
              <div>
                <CardTitle className="text-2xl mb-1">Global Leaderboard</CardTitle>
                <p className="text-sm text-white/90">Top ECG learners worldwide</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
              className="text-white hover:bg-white/20"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {/* Top 3 Podium */}
          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 border-b-4 border-yellow-300">
            <div className="grid grid-cols-3 gap-4 max-w-3xl mx-auto">
              {/* 2nd Place */}
              {leaderboard[1] && (
                <div className="flex flex-col items-center pt-8">
                  <div className="relative mb-3">
                    <div className="absolute inset-0 bg-gray-400 rounded-full blur-lg opacity-50 animate-pulse"></div>
                    <div className="relative bg-gradient-to-br from-gray-300 to-gray-400 p-4 rounded-full border-4 border-white shadow-xl">
                      <Medal className="w-8 h-8 text-white" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-gray-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                      2
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-gray-900 truncate max-w-[120px]">
                      {leaderboard[1].username}
                    </div>
                    <div className="text-sm text-gray-600">{leaderboard[1].xp.toLocaleString()} XP</div>
                    <Badge className="mt-1 text-xs bg-gray-100 text-gray-700">Lvl {leaderboard[1].level}</Badge>
                  </div>
                </div>
              )}

              {/* 1st Place */}
              {leaderboard[0] && (
                <div className="flex flex-col items-center -mt-4">
                  <div className="relative mb-3">
                    <div className="absolute inset-0 bg-yellow-400 rounded-full blur-xl opacity-60 animate-pulse"></div>
                    <div className="relative bg-gradient-to-br from-yellow-400 via-yellow-500 to-amber-500 p-5 rounded-full border-4 border-white shadow-2xl">
                      <Crown className="w-10 h-10 text-white drop-shadow-lg" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-yellow-600 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold">
                      1
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg text-gray-900 truncate max-w-[120px]">
                      {leaderboard[0].username}
                    </div>
                    <div className="text-sm text-gray-600 font-medium">{leaderboard[0].xp.toLocaleString()} XP</div>
                    <Badge className="mt-1 bg-gradient-to-r from-yellow-500 to-amber-500 text-white">
                      Lvl {leaderboard[0].level}
                    </Badge>
                  </div>
                </div>
              )}

              {/* 3rd Place */}
              {leaderboard[2] && (
                <div className="flex flex-col items-center pt-8">
                  <div className="relative mb-3">
                    <div className="absolute inset-0 bg-orange-400 rounded-full blur-lg opacity-50 animate-pulse"></div>
                    <div className="relative bg-gradient-to-br from-orange-400 to-red-500 p-4 rounded-full border-4 border-white shadow-xl">
                      <Medal className="w-8 h-8 text-white" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-orange-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                      3
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-gray-900 truncate max-w-[120px]">
                      {leaderboard[2].username}
                    </div>
                    <div className="text-sm text-gray-600">{leaderboard[2].xp.toLocaleString()} XP</div>
                    <Badge className="mt-1 text-xs bg-orange-100 text-orange-700">Lvl {leaderboard[2].level}</Badge>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Rest of Leaderboard */}
          <div className="divide-y divide-gray-100">
            {leaderboard.slice(3).map((entry) => (
              <div
                key={entry.userId}
                className={`p-4 hover:bg-gray-50 transition-colors ${
                  entry.userId === currentUserId ? 'bg-purple-50 border-l-4 border-purple-500' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* Position */}
                  <div className="w-12 text-center">
                    <div className="font-bold text-gray-600">#{entry.position}</div>
                  </div>

                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="font-semibold text-gray-900 truncate">
                        {entry.username}
                      </div>
                      {entry.userId === currentUserId && (
                        <Badge className="bg-purple-100 text-purple-700 text-xs">You</Badge>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">
                      Level {entry.level} • {entry.rank}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4">
                    {entry.streak > 0 && (
                      <div className="flex items-center gap-1 text-sm">
                        <Flame className="w-4 h-4 text-orange-500" />
                        <span className="font-medium text-gray-700">{entry.streak}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1 text-sm">
                      <Zap className="w-4 h-4 text-yellow-500" />
                      <span className="font-bold text-gray-900">{entry.xp.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {leaderboard.length === 0 && (
            <div className="p-12 text-center">
              <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Rankings Yet</h3>
              <p className="text-gray-600">Complete lessons to join the leaderboard!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Leaderboard;
