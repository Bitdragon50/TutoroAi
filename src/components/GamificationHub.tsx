import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Trophy, 
  Award, 
  Flame, 
  Shield, 
  Zap, 
  Brain, 
  Compass, 
  Lock, 
  Unlock, 
  CheckCircle2, 
  Target, 
  TrendingUp, 
  Star, 
  Crown, 
  BookOpen, 
  Users, 
  Activity,
  Sparkles,
  Info
} from "lucide-react";
import { Badge, LeaderboardEntry, SubjectType } from "../types";

interface GamificationHubProps {
  xp: number;
  streak: number;
  studentName: string;
  subject: SubjectType;
  badges: Badge[];
  onSelectBadge?: (badge: Badge) => void;
  sessionLogs: Array<{
    id: string;
    timestamp: string;
    subject: SubjectType;
    topic: string;
    activityType: string;
    score?: string;
    grade?: string;
  }>;
}

export default function GamificationHub({ 
  xp, 
  streak, 
  studentName, 
  subject, 
  badges, 
  onSelectBadge,
  sessionLogs 
}: GamificationHubProps) {
  const [leaderboardFilter, setLeaderboardFilter] = useState<"xp" | "streak">("xp");
  const [selectedBadgeId, setSelectedBadgeId] = useState<string | null>(null);

  // Pre-configured mock student list for the competitive leaderboard
  const mockStudents: Omit<LeaderboardEntry, "rank">[] = [
    { name: "Emily Carter", avatar: "👩‍🔬", subjectFocus: "Physics", xp: 980, streak: 9 },
    { name: "Liam Davies", avatar: "👨‍💻", subjectFocus: "Mathematics", xp: 840, streak: 6 },
    { name: "Chloe Smith", avatar: "👩‍⚕️", subjectFocus: "Biology", xp: 710, streak: 5 },
    { name: "Marcus Patel", avatar: "👨‍🔬", subjectFocus: "Chemistry", xp: 590, streak: 3 },
    { name: "Sophie Taylor", avatar: "👩‍🎓", subjectFocus: "Mathematics", xp: 480, streak: 2 },
    { name: "Thomas Brown", avatar: "👨‍🎓", subjectFocus: "Physics", xp: 320, streak: 1 },
  ];

  // Merge current user with mock students
  const allLeaderboardEntries: LeaderboardEntry[] = [
    ...mockStudents,
    {
      name: studentName,
      avatar: "👑",
      subjectFocus: subject,
      xp: xp,
      streak: streak,
      isCurrentUser: true,
    }
  ]
  // Sort by selected filter (XP or Streak) and assign rank
  .sort((a, b) => {
    if (leaderboardFilter === "xp") {
      return b.xp - a.xp;
    } else {
      return b.streak - a.streak;
    }
  })
  .map((entry, index) => ({
    ...entry,
    rank: index + 1
  }));

  // Find user's dynamic rank
  const currentUserRank = allLeaderboardEntries.find(e => e.isCurrentUser)?.rank || 4;
  const userEntry = allLeaderboardEntries.find(e => e.isCurrentUser);

  // Find student in leaderboard directly above current user to display competitive goal
  const nextStudentAbove = currentUserRank > 1 ? allLeaderboardEntries[currentUserRank - 2] : null;
  const pointsToClimb = nextStudentAbove && userEntry ? nextStudentAbove.xp - userEntry.xp : 0;
  const daysToClimb = nextStudentAbove && userEntry ? nextStudentAbove.streak - userEntry.streak : 0;

  // Get dynamic icons
  const getBadgeIcon = (iconName: string, unlocked: boolean) => {
    const className = `w-6 h-6 ${unlocked ? "text-indigo-600 dark:text-indigo-400 animate-pulse" : "text-slate-400"}`;
    switch (iconName) {
      case "Flame": return <Flame className={className} />;
      case "Zap": return <Zap className={className} />;
      case "Award": return <Award className={className} />;
      case "Brain": return <Brain className={className} />;
      case "Compass": return <Compass className={className} />;
      case "Target": return <Target className={className} />;
      case "Star": return <Star className={className} />;
      case "Crown": return <Crown className={className} />;
      case "BookOpen": return <BookOpen className={className} />;
      default: return <Trophy className={className} />;
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6" id="gamification-hub-container">
      
      {/* LEFT PANEL: Badges, Streaks & Stats */}
      <div className="col-span-12 lg:col-span-8 space-y-6">
        
        {/* User Stats Overview banner */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white p-6 rounded-3xl border border-indigo-800 shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-xl"></div>
          <div className="absolute bottom-0 left-1/3 w-32 h-32 bg-emerald-500/10 rounded-full blur-xl"></div>

          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <span className="px-2.5 py-1 bg-indigo-500/30 text-indigo-300 text-[10px] font-bold rounded-full uppercase tracking-widest border border-indigo-400/20">
                Academy Performance
              </span>
              <h2 className="text-2xl md:text-3xl font-black mt-2 leading-tight">Your GCSE Mastery Journey</h2>
              <p className="text-indigo-200/80 text-xs md:text-sm mt-1 max-w-xl font-medium">
                Complete modules, correct exam questions, and answer quizzes to climb the leaderboard and unlock ultimate syllabus badges.
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0 bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-sm">
              <div className="text-center px-2">
                <span className="block text-[10px] uppercase font-bold text-indigo-300 tracking-wider">Rank</span>
                <span className="text-2xl font-black text-white">#{currentUserRank}</span>
              </div>
              <div className="w-px h-8 bg-white/15"></div>
              <div className="text-center px-2">
                <span className="block text-[10px] uppercase font-bold text-indigo-300 tracking-wider">XP</span>
                <span className="text-2xl font-black text-emerald-400">{xp}</span>
              </div>
              <div className="w-px h-8 bg-white/15"></div>
              <div className="text-center px-2">
                <span className="block text-[10px] uppercase font-bold text-indigo-300 tracking-wider">Streak</span>
                <span className="text-2xl font-black text-amber-400 flex items-center justify-center gap-1">
                  <Flame className="w-5 h-5 fill-amber-400 text-amber-400 inline" />
                  {streak}d
                </span>
              </div>
            </div>
          </div>

          {/* Dynamic encouragement */}
          {nextStudentAbove && (
            <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-indigo-200">
              <span className="flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>You are currently in <strong className="text-white">Rank {currentUserRank}</strong>!</span>
              </span>
              <span>
                {leaderboardFilter === "xp" ? (
                  <>Earn <strong className="text-emerald-400 font-bold">{pointsToClimb} more XP</strong> to overtake <strong className="text-white font-bold">{nextStudentAbove.name}</strong>!</>
                ) : (
                  <>Increase study streak by <strong className="text-amber-400 font-bold">{daysToClimb} days</strong> to overtake <strong className="text-white font-bold">{nextStudentAbove.name}</strong>!</>
                )}
              </span>
            </div>
          )}
        </div>

        {/* Badges Grid */}
        <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 md:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5 mb-6">
            <div>
              <h3 className="font-display font-black text-slate-800 text-lg flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-600" />
                Syllabus Badges & Achievements
              </h3>
              <p className="text-xs text-slate-500 font-semibold font-display mt-0.5">
                Earn badges for active study habits, mastering topics, and scoring Grade 9 on exam papers.
              </p>
            </div>
            
            {/* Badges count */}
            <div className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-indigo-600 text-indigo-600" />
              <span>{badges.filter(b => b.unlocked).length} / {badges.length} Unlocked</span>
            </div>
          </div>

          {/* Badge Display Categories */}
          <div className="space-y-6">
            {(["streak", "subject", "score", "marathon"] as const).map((category) => {
              const categoryBadges = badges.filter(b => b.category === category);
              if (categoryBadges.length === 0) return null;

              const categoryTitles = {
                streak: "Consistent Habits & Streaks",
                subject: "Syllabus Subject Masters",
                score: "Exam Excellence & Grades",
                marathon: "Study Milestones & XP"
              };

              return (
                <div key={category} className="space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <span className="w-1.5 h-3 bg-indigo-500 rounded-full"></span>
                    {categoryTitles[category]}
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {categoryBadges.map((badge) => {
                      const isSelected = selectedBadgeId === badge.id;
                      const progressPercentage = Math.min((badge.progress / badge.maxProgress) * 100, 100);

                      return (
                        <div
                          key={badge.id}
                          onClick={() => {
                            setSelectedBadgeId(isSelected ? null : badge.id);
                            if (onSelectBadge) onSelectBadge(badge);
                          }}
                          className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden ${
                            badge.unlocked
                              ? isSelected 
                                ? "bg-indigo-50/80 border-indigo-500 shadow-md shadow-indigo-50" 
                                : "bg-white hover:bg-slate-50 border-slate-200/80 hover:border-slate-300"
                              : isSelected
                                ? "bg-slate-50 border-slate-400"
                                : "bg-slate-50/50 hover:bg-slate-50 border-slate-200/50 opacity-80"
                          }`}
                          id={`badge-card-${badge.id}`}
                        >
                          {/* Top-right Unlock/Lock tag */}
                          <div className="absolute top-4 right-4">
                            {badge.unlocked ? (
                              <span className="text-[9px] bg-emerald-50 text-emerald-700 font-black px-2 py-0.5 rounded-full border border-emerald-200 uppercase tracking-wider">
                                Active
                              </span>
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-slate-400" />
                            )}
                          </div>

                          <div className="flex gap-4">
                            {/* Badge Icon wrapper */}
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                              badge.unlocked
                                ? "bg-indigo-50 border-indigo-100 shadow-inner"
                                : "bg-slate-100 border-slate-200"
                            }`}>
                              {getBadgeIcon(badge.iconName, badge.unlocked)}
                            </div>

                            {/* Badge Content */}
                            <div className="space-y-1 pr-8">
                              <h5 className={`text-sm font-bold leading-tight ${badge.unlocked ? "text-slate-900" : "text-slate-500"}`}>
                                {badge.title}
                              </h5>
                              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                {badge.description}
                              </p>
                              
                              {/* Progress bar for locked or working badges */}
                              {!badge.unlocked && badge.maxProgress > 0 && (
                                <div className="space-y-1 pt-1.5 w-full">
                                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                                    <span>Progress</span>
                                    <span>{badge.progress} / {badge.maxProgress}</span>
                                  </div>
                                  <div className="h-1.5 bg-slate-200/80 rounded-full overflow-hidden w-40">
                                    <div 
                                      className="h-full bg-slate-400 rounded-full transition-all duration-500" 
                                      style={{ width: `${progressPercentage}%` }}
                                    ></div>
                                  </div>
                                </div>
                              )}

                              {badge.unlocked && badge.unlockedAt && (
                                <p className="text-[10px] text-emerald-600 font-semibold italic flex items-center gap-1 pt-1">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                  Unlocked {badge.unlockedAt}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Extra info panel when selected */}
                          {isSelected && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 font-medium space-y-1 bg-slate-50/50 p-3 rounded-xl border border-slate-100"
                            >
                              <p className="font-extrabold text-slate-700">How to unlock:</p>
                              <p className="leading-relaxed">{badge.condition}</p>
                              {badge.unlocked && (
                                <p className="text-indigo-600 font-bold mt-1">🎉 You have fully mastered this milestone!</p>
                              )}
                            </motion.div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Activity / Achievements History Feed */}
        <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 shadow-sm">
          <h3 className="font-display font-black text-slate-800 text-base flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-indigo-600" />
            Your Points & Study History
          </h3>
          <div className="space-y-3">
            {sessionLogs.map((log) => {
              // Determine points earned text based on score/activity
              let pointsGained = "+50 XP";
              if (log.activityType === "quiz") {
                pointsGained = "+20 XP";
                if (log.grade === "Grade 9") pointsGained = "+150 XP (Elite Bonus!)";
                else if (log.grade === "Grade 8") pointsGained = "+100 XP (High Achiever!)";
                else if (log.grade === "Grade 7") pointsGained = "+75 XP";
              } else if (log.activityType === "lesson") {
                pointsGained = "+100 XP (Mastery Bonus!)";
              } else if (log.activityType === "chat") {
                pointsGained = "+15 XP (Interaction)";
              }

              return (
                <div key={log.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-slate-50/70 rounded-2xl border border-slate-100 gap-2">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600 shrink-0 mt-0.5">
                      {log.activityType === "quiz" && <Award className="w-4 h-4" />}
                      {log.activityType === "lesson" && <BookOpen className="w-4 h-4" />}
                      {log.activityType === "chat" && <Sparkles className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-extrabold uppercase bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded border border-indigo-200">
                          {log.subject}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold">{log.timestamp}</span>
                      </div>
                      <span className="block text-xs font-bold text-slate-700 mt-1">{log.topic}</span>
                    </div>
                  </div>
                  <div className="text-right sm:text-right shrink-0 flex items-center sm:flex-col gap-2 sm:gap-0 justify-between">
                    <span className="text-xs font-black text-indigo-600">{pointsGained}</span>
                    {log.score && (
                      <span className="text-[10px] text-slate-500 font-bold block mt-0.5">
                        Performance: {log.score}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* RIGHT PANEL: Competitive Leaderboard */}
      <div className="col-span-12 lg:col-span-4 space-y-6">
        
        {/* Leaderboard Card */}
        <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 shadow-sm flex flex-col justify-between" id="leaderboard-card">
          <div>
            <div className="flex justify-between items-center mb-1">
              <h3 className="font-display font-black text-slate-800 text-base flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                GCSE Leaderboard
              </h3>
              <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full">
                Year 11
              </span>
            </div>
            <p className="text-xs text-slate-500 font-semibold font-display mb-4">
              Real-time competitive ranking across candidates in the UK.
            </p>

            {/* Filter Toggle tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl mb-5 text-xs font-bold">
              <button
                onClick={() => setLeaderboardFilter("xp")}
                className={`flex-1 py-1.5 px-3 rounded-lg text-center transition-all ${
                  leaderboardFilter === "xp"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Sort by XP
              </button>
              <button
                onClick={() => setLeaderboardFilter("streak")}
                className={`flex-1 py-1.5 px-3 rounded-lg text-center transition-all ${
                  leaderboardFilter === "streak"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Sort by Streak
              </button>
            </div>

            {/* Top 3 Podium Cards */}
            <div className="grid grid-cols-3 gap-2.5 mb-5 items-end pt-4">
              {allLeaderboardEntries.slice(0, 3).map((student, sIdx) => {
                // Determine placement indices
                const rankColors = [
                  "border-amber-400 bg-amber-50/50 text-amber-900", // Gold
                  "border-slate-300 bg-slate-50/50 text-slate-900",  // Silver
                  "border-amber-600 bg-amber-50/20 text-amber-800"  // Bronze
                ];
                const crownColors = [
                  "text-amber-400",
                  "text-slate-400",
                  "text-amber-700"
                ];

                return (
                  <div
                    key={student.name}
                    className={`p-3 rounded-2xl border text-center relative flex flex-col justify-between h-36 ${
                      student.isCurrentUser ? "ring-2 ring-indigo-500 ring-offset-2" : ""
                    } ${rankColors[sIdx]}`}
                  >
                    {/* Crown on top */}
                    {sIdx === 0 && (
                      <Crown className="w-5 h-5 absolute -top-4 left-1/2 -translate-x-1/2 text-amber-500 drop-shadow-sm fill-amber-400 animate-bounce" />
                    )}
                    
                    <div>
                      <span className="text-xl block">{student.avatar}</span>
                      <p className="text-[10px] font-extrabold truncate mt-1 leading-tight">{student.name.split(" ")[0]}</p>
                      <span className="text-[8px] opacity-75 font-bold uppercase tracking-widest block">{student.subjectFocus}</span>
                    </div>

                    <div className="mt-2">
                      <span className="text-xs font-black block">
                        {leaderboardFilter === "xp" ? `${student.xp} XP` : `${student.streak}d Flame`}
                      </span>
                      <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-black mt-1.5 ${
                        sIdx === 0 ? "bg-amber-400 text-white" : sIdx === 1 ? "bg-slate-300 text-white" : "bg-amber-700 text-white"
                      }`}>
                        {sIdx + 1}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Scrollable List of Students */}
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {allLeaderboardEntries.map((student) => {
                const isUser = student.isCurrentUser;
                return (
                  <div
                    key={student.name}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                      isUser
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-100"
                        : "bg-slate-50/70 hover:bg-slate-50 border-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Rank Index */}
                      <span className={`text-xs font-black w-5 text-center ${isUser ? "text-indigo-100" : "text-slate-400"}`}>
                        #{student.rank}
                      </span>

                      {/* Avatar */}
                      <span className="text-base shrink-0">{student.avatar}</span>

                      {/* Details */}
                      <div>
                        <p className="text-xs font-bold flex items-center gap-1.5">
                          {student.name}
                          {isUser && (
                            <span className="text-[8px] bg-white text-indigo-700 font-extrabold px-1.5 py-0.5 rounded-full border border-indigo-200 uppercase tracking-widest">
                              You
                            </span>
                          )}
                        </p>
                        <span className={`text-[9px] uppercase font-bold tracking-wider ${isUser ? "text-indigo-200" : "text-slate-400"}`}>
                          GCSE {student.subjectFocus} • {student.streak}d Streak
                        </span>
                      </div>
                    </div>

                    {/* XP Amount */}
                    <div className="text-right shrink-0">
                      <span className="text-xs font-black">
                        {leaderboardFilter === "xp" ? `${student.xp} XP` : `${student.streak} Days`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* Gamified summary panel */}
          <div className="mt-6 pt-5 border-t border-slate-100 bg-indigo-50/50 -mx-6 -mb-6 p-6 rounded-b-3xl border border-indigo-100/30">
            <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Syllabus Study League
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Daily study sessions add <strong className="text-slate-800">+50 XP</strong>. Answer a lesson quiz or exam script to get double score benefits! Join GCSE candidates UK-wide to lock down your STEM top grades.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
