import React, { useState, useEffect } from "react";
import { 
  BookOpen, 
  Sparkles, 
  GraduationCap, 
  Award, 
  Flame, 
  ChevronRight, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  RefreshCw, 
  Atom, 
  Lightbulb, 
  Brain, 
  Compass, 
  Hourglass, 
  Send, 
  Loader2, 
  Bookmark, 
  User, 
  Layers, 
  Dna, 
  Beaker, 
  Plus, 
  Info,
  Trophy,
  Lock,
  Crown,
  PenTool,
  Keyboard
} from "lucide-react";
import TutorChat from "./components/TutorChat";
import GamificationHub from "./components/GamificationHub";
import DrawingCanvas from "./components/DrawingCanvas";
import { 
  SubjectType, 
  ExamBoardType, 
  TierType, 
  GcseQuestion, 
  GradingResult, 
  LessonPlan, 
  StudySessionLog,
  Badge
} from "./types";

export default function App() {
  // Student Profile State
  const [studentName, setStudentName] = useState("Alex Johnson");
  const [subject, setSubject] = useState<SubjectType>("Physics");
  const [examBoard, setExamBoard] = useState<ExamBoardType>("AQA");
  const [tier, setTier] = useState<TierType>("Higher");
  const [targetGrade, setTargetGrade] = useState("9");
  const [streak, setStreak] = useState(4);
  const [xp, setXp] = useState(640);
  const [hasCheckedInToday, setHasCheckedInToday] = useState(false);

  // Focus topic input
  const [topicInput, setTopicInput] = useState("Electromagnetism");

  // Past Paper Arena (Quiz / Grading) State
  const [question, setQuestion] = useState<GcseQuestion | null>(null);
  const [questionLoading, setQuestionLoading] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [gradingLoading, setGradingLoading] = useState(false);
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(null);
  const [mcSelectedOption, setMcSelectedOption] = useState<string | null>(null);

  // Lesson Plan state
  const [lessonPlan, setLessonPlan] = useState<LessonPlan | null>(null);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [lessonQuizAnswers, setLessonQuizAnswers] = useState<Record<number, string>>({});
  const [lessonQuizResults, setLessonQuizResults] = useState<Record<number, { correct: boolean, feedback: string }>>({});

  // Study log tracking
  const [sessionLogs, setSessionLogs] = useState<StudySessionLog[]>([
    { id: "1", timestamp: "Today, 10:15 AM", subject: "Physics", topic: "Flemming's Left-Hand Rule", activityType: "quiz", score: "5/6 marks", grade: "Grade 9" },
    { id: "2", timestamp: "Yesterday, 4:30 PM", subject: "Mathematics", topic: "Quadratic Equations", activityType: "lesson", score: "3/3 correct" },
    { id: "3", timestamp: "3 days ago", subject: "Chemistry", topic: "Electrolysis of Brine", activityType: "chat" }
  ]);

  // Active workspace tool state
  const [activeTool, setActiveTool] = useState<"past_paper" | "lesson" | "chat" | "gamification">("past_paper");

  // Toggle between standard type-writing and tablet drawing for past papers
  const [examInputMode, setExamInputMode] = useState<"type" | "draw">("type");

  // Lesson Module claimed status
  const [claimedLessonBonus, setClaimedLessonBonus] = useState<boolean>(false);

  // Badge list state
  const [badges, setBadges] = useState<Badge[]>([
    {
      id: "streak_3",
      title: "Bronze Flame",
      description: "Maintain an active 3-day study streak.",
      iconName: "Flame",
      unlocked: true,
      unlockedAt: "Yesterday",
      category: "streak",
      condition: "Perform consecutive daily check-ins for at least 3 days in a row.",
      progress: 3,
      maxProgress: 3
    },
    {
      id: "streak_7",
      title: "Gold Legend",
      description: "Reach an active 7-day study streak.",
      iconName: "Crown",
      unlocked: false,
      category: "streak",
      condition: "Perform consecutive daily check-ins for at least 7 days in a row.",
      progress: 4,
      maxProgress: 7
    },
    {
      id: "maths_master",
      title: "Maths Prodigy",
      description: "Master a Mathematics topic with a high score.",
      iconName: "BookOpen",
      unlocked: false,
      category: "subject",
      condition: "Complete a Mathematics lesson mini-quiz or get high marks in a Past Paper Mathematics question.",
      progress: 0,
      maxProgress: 1
    },
    {
      id: "physics_master",
      title: "Quantum Physics",
      description: "Master a Physics topic with a high score.",
      iconName: "Atom",
      unlocked: false,
      category: "subject",
      condition: "Complete a Physics lesson mini-quiz or get high marks in a Past Paper Physics question.",
      progress: 0,
      maxProgress: 1
    },
    {
      id: "chemistry_master",
      title: "Chemical Bond",
      description: "Master a Chemistry topic with a high score.",
      iconName: "Zap",
      unlocked: false,
      category: "subject",
      condition: "Complete a Chemistry lesson mini-quiz or get high marks in a Past Paper Chemistry question.",
      progress: 0,
      maxProgress: 1
    },
    {
      id: "biology_master",
      title: "Gene Splicer",
      description: "Master a Biology topic with a high score.",
      iconName: "Brain",
      unlocked: false,
      category: "subject",
      condition: "Complete a Biology lesson mini-quiz or get high marks in a Past Paper Biology question.",
      progress: 0,
      maxProgress: 1
    },
    {
      id: "grade_9_elite",
      title: "Grade 9 Achiever",
      description: "Get a Grade 9 score on a Past Paper question.",
      iconName: "Award",
      unlocked: false,
      category: "score",
      condition: "Submit an exam response and receive a Grade 9 assessment from the AI Grader.",
      progress: 0,
      maxProgress: 1
    },
    {
      id: "first_step",
      title: "First Step",
      description: "Log your first practice activity in the academy.",
      iconName: "Compass",
      unlocked: true,
      unlockedAt: "2 days ago",
      category: "marathon",
      condition: "Complete any activity: answer an exam question, finish a lesson, or log a query.",
      progress: 1,
      maxProgress: 1
    },
    {
      id: "xp_tycoon",
      title: "XP Tycoon",
      description: "Accumulate 1000 total Experience Points.",
      iconName: "Star",
      unlocked: false,
      category: "marathon",
      condition: "Earn a total of 1000 XP through lessons, quizzes, and past paper practices.",
      progress: 640,
      maxProgress: 1000
    }
  ]);

  // Toast notifier state for newly unlocked badge
  const [newlyUnlockedBadge, setNewlyUnlockedBadge] = useState<Badge | null>(null);

  // Badge evaluation function
  const checkForBadgeUnlocks = (updatedXp: number, updatedStreak: number, updatedLogs: StudySessionLog[]) => {
    setBadges(prevBadges => {
      let changed = false;
      const next = prevBadges.map(badge => {
        if (badge.unlocked) return badge;

        let shouldUnlock = false;
        let progressVal = badge.progress;

        if (badge.id === "streak_7") {
          progressVal = updatedStreak;
          if (updatedStreak >= 7) shouldUnlock = true;
        } else if (badge.id === "xp_tycoon") {
          progressVal = updatedXp;
          if (updatedXp >= 1000) shouldUnlock = true;
        } else if (badge.id === "grade_9_elite") {
          const hasGrade9 = updatedLogs.some(log => log.grade === "Grade 9");
          progressVal = hasGrade9 ? 1 : 0;
          if (hasGrade9) shouldUnlock = true;
        } else if (badge.id === "physics_master") {
          const completedPhysics = updatedLogs.some(log => log.subject === "Physics" && (log.activityType === "lesson" || log.activityType === "quiz"));
          progressVal = completedPhysics ? 1 : 0;
          if (completedPhysics) shouldUnlock = true;
        } else if (badge.id === "maths_master") {
          const completedMaths = updatedLogs.some(log => log.subject === "Mathematics" && (log.activityType === "lesson" || log.activityType === "quiz"));
          progressVal = completedMaths ? 1 : 0;
          if (completedMaths) shouldUnlock = true;
        } else if (badge.id === "chemistry_master") {
          const completedChem = updatedLogs.some(log => log.subject === "Chemistry" && (log.activityType === "lesson" || log.activityType === "quiz"));
          progressVal = completedChem ? 1 : 0;
          if (completedChem) shouldUnlock = true;
        } else if (badge.id === "biology_master") {
          const completedBio = updatedLogs.some(log => log.subject === "Biology" && (log.activityType === "lesson" || log.activityType === "quiz"));
          progressVal = completedBio ? 1 : 0;
          if (completedBio) shouldUnlock = true;
        }

        if (shouldUnlock) {
          changed = true;
          const unlockedBadge = { 
            ...badge, 
            unlocked: true, 
            unlockedAt: "Just now", 
            progress: badge.maxProgress 
          };
          setNewlyUnlockedBadge(unlockedBadge);
          return unlockedBadge;
        }

        if (progressVal !== badge.progress) {
          changed = true;
          return { ...badge, progress: progressVal };
        }

        return badge;
      });
      return changed ? next : prevBadges;
    });
  };

  // Run checking effect
  useEffect(() => {
    if (xp === 640 && streak === 4 && sessionLogs.length === 3) {
      return;
    }
    checkForBadgeUnlocks(xp, streak, sessionLogs);
  }, [xp, streak, sessionLogs]);

  // Load a default question and lesson plan on first launch
  useEffect(() => {
    generateNewQuestion();
    generateNewLesson();
  }, [subject]);

  const handleCheckIn = () => {
    if (!hasCheckedInToday) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setXp(prev => prev + 50);
      setHasCheckedInToday(true);
      
      const newLog: StudySessionLog = {
        id: Date.now().toString(),
        timestamp: "Just now",
        subject,
        topic: "Daily Attendance Check-In",
        activityType: "chat",
        score: `Streak: ${nextStreak} Days`
      };
      setSessionLogs(prev => [newLog, ...prev]);
    }
  };

  const generateNewQuestion = async () => {
    setQuestionLoading(true);
    setGradingResult(null);
    setUserAnswer("");
    setMcSelectedOption(null);
    setExamInputMode("type");
    try {
      const response = await fetch("/api/tutor/generate-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          examBoard,
          tier,
          topic: topicInput || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to generate question");
      setQuestion(data);
    } catch (err) {
      console.error(err);
      // Fallback local question for demo if server API key is not yet set
      setQuestion({
        id: "demo-q1",
        topic: topicInput || "Electromagnetism",
        questionText: `A step-down transformer has 400 turns on the primary coil and 100 turns on the secondary coil. The primary voltage is 240 V. Calculate the output secondary voltage. State the equation used and show your working.`,
        marks: 4,
        context: "Electricity & Magnetism study module",
        questionType: "short-answer",
        examTips: "Examiners want to see the formula stated explicitly, matching substitution, and the correct unit (Volts / V).",
        sampleAnswer: "Vp / Vs = Np / Ns\n240 / Vs = 400 / 100\nVs = (240 * 100) / 400\nVs = 60 V",
        markScheme: [
          "1 mark for stating correct transformer equation: Vp/Vs = Np/Ns or equivalent",
          "1 mark for correct substitution: 240/Vs = 400/100",
          "1 mark for correctly rearranging for Vs: Vs = (240 * 100) / 400",
          "1 mark for correct final value of 60 with correct unit (V)"
        ]
      });
    } finally {
      setQuestionLoading(false);
    }
  };

  const submitAnswerForGrading = async () => {
    if (!question) return;
    setGradingLoading(true);
    const finalAnswer = question.questionType === "multiple-choice" ? (mcSelectedOption || "") : userAnswer;
    try {
      const response = await fetch("/api/tutor/grade-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          userAnswer: finalAnswer,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to grade answer");
      setGradingResult(data);
      setXp(prev => prev + (data.marksAwarded * 15));
      
      // Log this session
      const newLog: StudySessionLog = {
        id: Date.now().toString(),
        timestamp: "Just now",
        subject,
        topic: question.topic,
        activityType: "quiz",
        score: `${data.marksAwarded}/${question.marks} marks`,
        grade: data.grade
      };
      setSessionLogs(prev => [newLog, ...prev]);
    } catch (err) {
      console.error(err);
      // Fallback local grading logic for offline/non-configured API keys
      const score = question.questionType === "multiple-choice" 
        ? (finalAnswer === question.correctOption ? question.marks : 0)
        : (finalAnswer.toLowerCase().includes("60") ? question.marks : 2);
      
      const simulatedResult: GradingResult = {
        marksAwarded: score,
        grade: score === question.marks ? `Grade ${targetGrade}` : "Grade 6",
        feedback: score === question.marks 
          ? "Perfect score! Your understanding of equations and correct calculations is outstanding. You included units correctly which examiners look for."
          : "Good attempt! Make sure to state the full formula before rearranging. Always ensure you state the final numerical value alongside the unit (V or Volts).",
        stepByStepExplanation: "The step-by-step solution utilizes the transformer formula: Vp/Vs = Np/Ns. Substituting values: 240/Vs = 400/100. Multiplying 240 by 100 and dividing by 400 yields Vs = 60 Volts.",
        matchingCriteria: score === question.marks 
          ? [question.markScheme[0], question.markScheme[1], question.markScheme[2], question.markScheme[3]]
          : [question.markScheme[0], question.markScheme[1]]
      };
      setGradingResult(simulatedResult);
      setXp(prev => prev + (score * 15));
    } finally {
      setGradingLoading(false);
    }
  };

  const generateNewLesson = async () => {
    setLessonLoading(true);
    setLessonQuizAnswers({});
    setLessonQuizResults({});
    setClaimedLessonBonus(false);
    try {
      const response = await fetch("/api/tutor/generate-lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          topic: topicInput,
          examBoard,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to generate lesson");
      setLessonPlan({ ...data, id: "l-" + Date.now(), subject, examBoard });
    } catch (err) {
      console.error(err);
      // Fallback local lesson if API key not present
      setLessonPlan({
        id: "lesson-demo",
        subject,
        examBoard,
        title: `Mastering GCSE ${subject}: ${topicInput || "Electromagnetism"}`,
        introduction: `An elegant guide to mastering ${topicInput || "fundamental principles"} in GCSE exams. Learn the concepts, study examiner secrets, and practice immediate retrieval exercises.`,
        keyTerminology: [
          { word: "Magnetic Field Strength", definition: "A measure of how strong a magnetic field is at a given point, denoted by B and measured in Teslas (T)." },
          { word: "Flemming's Left-Hand Rule", definition: "A mnemonic rule to determine the direction of the force experienced by a current-carrying wire in a magnetic field." }
        ],
        coreConcepts: [
          { 
            title: "The Motor Effect", 
            explanation: "When a conductor carrying an electric current is placed within a magnetic field, the interaction of the field around the wire and the external magnetic field exerts a force on the conductor.",
            formulaOrFact: "F = B * I * L"
          },
          {
            title: "Flemming's Hand Placements",
            explanation: "Thumb represents direction of Force (Motion). Index finger represents direction of Magnetic Field (North to South). Second finger represents direction of current (positive to negative)."
          }
        ],
        commonMistakes: [
          { mistake: "Confusing physical direction of current with electron flow.", correction: "In conventional physics and Flemming's rule, current flows from POSITIVE (+) to NEGATIVE (-)." }
        ],
        examChecklist: [
          "Explain the origin of magnetic forces on current-carrying wires.",
          "Apply F = BIL calculation to solve exam problems correctly.",
          "Correctly identify thumb, index, and second finger representations."
        ],
        workedExample: {
          question: "Calculate the force on a 0.5 meter wire carrying 4 Amps of current placed perpendicular to a magnetic field of strength 0.3 Teslas.",
          stepByStepSolution: "Use F = B * I * L\nF = 0.3 T * 4 A * 0.5 m\nF = 0.6 Newtons (N)\nAlways remember the unit 'N' for forces!",
          examinerNote: "Make sure all values are in standard SI units before multiplying. For example, if wire is given in centimeters, convert to meters first."
        },
        quizQuestions: [
          {
            questionText: "What does the Thumb represent in Flemming's Left-Hand Rule?",
            questionType: "multiple-choice",
            options: ["Force / Motion", "Magnetic Field", "Conventional Current", "Voltage"],
            correctAnswer: "Force / Motion",
            explanation: "Thumb represents Thrust/Force. First Finger is Field. Second Finger is Current."
          },
          {
            questionText: "Which unit is used to measure Magnetic Field Strength?",
            questionType: "multiple-choice",
            options: ["Newton", "Tesla", "Ampere", "Ohm"],
            correctAnswer: "Tesla",
            explanation: "Magnetic Field Strength is measured in Teslas (T)."
          }
        ],
        generatedAt: new Date().toLocaleDateString()
      });
    } finally {
      setLessonLoading(false);
    }
  };

  const handleCheckQuizAnswer = (qIdx: number, selected: string, correct: string, explanation: string) => {
    setLessonQuizAnswers(prev => ({ ...prev, [qIdx]: selected }));
    const isCorrect = selected.trim().toLowerCase() === correct.trim().toLowerCase();
    setLessonQuizResults(prev => ({
      ...prev,
      [qIdx]: {
        correct: isCorrect,
        feedback: isCorrect 
          ? `Correct! 🎉 ${explanation}`
          : `Incorrect. The correct answer was: "${correct}". ${explanation}`
      }
    }));
    if (isCorrect) {
      setXp(prev => prev + 20);
    }
  };

  const claimLessonCompletionBonus = () => {
    if (!lessonPlan || claimedLessonBonus) return;
    setClaimedLessonBonus(true);
    setXp(prev => prev + 100);
    
    // Add to revision log
    const newLog: StudySessionLog = {
      id: Date.now().toString(),
      timestamp: "Just now",
      subject,
      topic: `${lessonPlan.title}`,
      activityType: "lesson",
      score: "Completed (Bonus Claimed)"
    };
    setSessionLogs(prev => [newLog, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8 select-none" id="tutoro-app-root">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        
        {/* Animated Badge Unlock Toast Notification */}
        {newlyUnlockedBadge && (
          <div className="fixed bottom-6 right-6 md:right-8 z-50 max-w-md w-full bg-slate-950 text-white p-5 rounded-3xl shadow-2xl border-2 border-indigo-500/80 flex gap-4 animate-in fade-in slide-in-from-bottom duration-300" id="badge-unlock-notification">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center shrink-0">
              <svg className="w-7 h-7 text-indigo-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
              </svg>
            </div>
            <div className="flex-1">
              <span className="text-[10px] font-extrabold uppercase text-indigo-400 tracking-widest block">Syllabus Achievement Unlocked!</span>
              <h4 className="font-extrabold text-base text-white mt-0.5">{newlyUnlockedBadge.title}</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed font-semibold">{newlyUnlockedBadge.description}</p>
              <div className="mt-3 flex justify-end">
                <button 
                  onClick={() => setNewlyUnlockedBadge(null)}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-md shadow-indigo-900"
                >
                  Awesome, Claim Badge!
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm" id="tutoro-header">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
              </svg>
            </div>
            <div>
              <span className="text-2xl font-black tracking-tighter text-slate-900 flex items-center gap-1.5">
                TUTORO
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200 uppercase tracking-widest">
                  STEM Engine
                </span>
              </span>
              <p className="text-xs text-slate-500 font-medium font-display">Personalized GCSE Science & Maths Mastery</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 md:gap-6 w-full md:w-auto">
            {/* Quick configuration selectors */}
            <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-600">
              <select 
                value={examBoard} 
                onChange={(e) => setExamBoard(e.target.value as ExamBoardType)}
                className="bg-transparent px-2.5 py-1 outline-none font-bold text-indigo-600 cursor-pointer hover:bg-white rounded-lg transition-all"
                id="board-selector"
              >
                <option value="AQA">AQA</option>
                <option value="Edexcel">Edexcel</option>
                <option value="OCR">OCR</option>
              </select>
              <div className="w-px h-4 bg-slate-200"></div>
              <select 
                value={tier} 
                onChange={(e) => setTier(e.target.value as TierType)}
                className="bg-transparent px-2.5 py-1 outline-none font-bold text-slate-700 cursor-pointer hover:bg-white rounded-lg transition-all"
                id="tier-selector"
              >
                <option value="Higher">Higher Tier</option>
                <option value="Foundation">Foundation</option>
              </select>
            </div>

            {/* Profile badge */}
            <div className="flex items-center gap-3 bg-indigo-50/50 hover:bg-indigo-50 p-2.5 rounded-2xl border border-indigo-100 transition-all cursor-pointer">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                {studentName.charAt(0)}
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-bold text-slate-800">{studentName}</p>
                </div>
                <p className="text-xs text-slate-500 font-medium">Year 11 • Target Grade {targetGrade}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Bento Grid Layout */}
        <main className="grid grid-cols-12 gap-6" id="bento-container">
          
          {/* Card 1: Setup & Syllabus Explorer (col-span-12 md:col-span-8) */}
          <section className="col-span-12 md:col-span-8 bg-white rounded-3xl border-2 border-slate-200/90 p-6 md:p-8 flex flex-col justify-between shadow-sm relative overflow-hidden" id="card-setup">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full -mr-20 -mt-20 -z-0"></div>
            
            <div className="z-10 w-full">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <span className="px-3.5 py-1.5 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Syllabus Accelerator Path
                </span>
                <div className="flex items-center gap-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Target Grade:</label>
                  <select 
                    value={targetGrade} 
                    onChange={(e) => setTargetGrade(e.target.value)}
                    className="ml-1 bg-slate-100 font-bold text-sm text-slate-800 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    id="target-grade-selector"
                  >
                    <option value="6">6</option>
                    <option value="7">7</option>
                    <option value="8">8</option>
                    <option value="9">9 (Elite)</option>
                  </select>
                </div>
              </div>

              <h1 className="text-3xl md:text-5xl font-black mt-5 leading-[1.1] text-slate-800 tracking-tight">
                GCSE Revision <br className="hidden sm:inline"/><span className="text-indigo-600">Personalized for You</span>
              </h1>
              
              <p className="text-slate-500 mt-3 max-w-xl text-sm md:text-base leading-relaxed">
                Choose a core STEM subject, insert any syllabus topic, and unlock specialized exam prep. Instantly generate exam questions and complete lesson guides.
              </p>

              {/* Subject Selection Tabs */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5" id="subject-selector-bento">
                {(["Mathematics", "Physics", "Chemistry", "Biology"] as SubjectType[]).map((subj) => {
                  const isActive = subject === subj;
                  return (
                    <button
                      key={subj}
                      id={`subject-tab-${subj.toLowerCase()}`}
                      onClick={() => {
                        setSubject(subj);
                        // Sensible default topic on change
                        if (subj === "Mathematics") setTopicInput("Quadratic equations");
                        else if (subj === "Physics") setTopicInput("Electromagnetism");
                        else if (subj === "Chemistry") setTopicInput("Electrolysis");
                        else if (subj === "Biology") setTopicInput("Mitosis");
                      }}
                      className={`flex items-center gap-2.5 p-3.5 rounded-2xl border font-bold text-sm text-left transition-all ${
                        isActive
                          ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100"
                          : "bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg ${isActive ? "bg-white/20" : "bg-slate-100 text-slate-600"}`}>
                        {subj === "Physics" && <Atom className="w-4 h-4" />}
                        {subj === "Mathematics" && <BookOpen className="w-4 h-4" />}
                        {subj === "Chemistry" && <Beaker className="w-4 h-4" />}
                        {subj === "Biology" && <Dna className="w-4 h-4" />}
                      </div>
                      <span className="truncate">{subj}</span>
                    </button>
                  );
                })}
              </div>

              {/* Topic Input Bar */}
              <div className="mt-4 p-3 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex-1 flex items-center gap-2.5 px-2">
                  <Compass className="w-4 h-4 text-indigo-500 shrink-0" />
                  <input
                    type="text"
                    value={topicInput}
                    onChange={(e) => setTopicInput(e.target.value)}
                    placeholder="E.g., Mitosis, Quadratic formulas, Organic chemistry..."
                    className="bg-transparent border-none outline-none text-sm font-semibold text-slate-800 placeholder:text-slate-400 w-full focus:ring-0"
                    id="topic-revision-input"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={generateNewQuestion}
                    disabled={questionLoading}
                    className="flex-1 sm:flex-none px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm"
                    id="action-gen-question"
                  >
                    {questionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Layers className="w-3.5 h-3.5" />}
                    <span>Get Past Paper</span>
                  </button>
                  <button 
                    onClick={generateNewLesson}
                    disabled={lessonLoading}
                    className="flex-1 sm:flex-none px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm"
                    id="action-gen-lesson"
                  >
                    {lessonLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BookOpen className="w-3.5 h-3.5" />}
                    <span>Get Study Guide</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 z-10">
              <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold font-display">
                <Info className="w-3.5 h-3.5 text-indigo-500" />
                <span>Generating custom board elements for <strong className="text-slate-700">{examBoard} {subject}</strong>.</span>
              </div>
              <p className="text-xs text-indigo-600 font-extrabold uppercase tracking-widest">Mastery Level: 64%</p>
            </div>
          </section>

          {/* Card 2: Stats & Streaks (col-span-12 md:col-span-4) */}
          <section className="col-span-12 md:col-span-4 bg-emerald-500 rounded-3xl p-6 text-white flex flex-col justify-between shadow-sm relative overflow-hidden" id="card-streak-xp">
            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white/10 rounded-full"></div>
            
            <div className="flex justify-between items-start">
              <div>
                <span className="px-2.5 py-1 bg-white/20 text-white text-[10px] font-bold rounded-full uppercase tracking-wider">
                  Active Streak
                </span>
                <p className="text-4xl font-black mt-2 flex items-center gap-1.5">
                  <Flame className="w-8 h-8 text-amber-300 animate-pulse fill-amber-300" />
                  {streak} Days
                </p>
              </div>
              <button 
                onClick={handleCheckIn}
                disabled={hasCheckedInToday}
                className={`p-2.5 rounded-xl font-bold text-xs flex items-center gap-1 transition-all ${
                  hasCheckedInToday 
                    ? "bg-white/20 text-white opacity-80 cursor-default" 
                    : "bg-white text-emerald-600 hover:bg-emerald-50 active:scale-95 shadow-md"
                }`}
                id="daily-checkin-btn"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{hasCheckedInToday ? "Checked In" : "Check-in"}</span>
              </button>
            </div>

            <div className="mt-6 pt-6 border-t border-white/20">
              <div className="flex justify-between items-center text-emerald-100 text-xs font-semibold uppercase tracking-wide mb-1">
                <span>Total Gained XP</span>
                <span>{xp} XP</span>
              </div>
              <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${Math.min((xp/1000)*100, 100)}%` }}></div>
              </div>
              <p className="text-xs text-emerald-100 mt-2 font-medium">Earn {1000 - xp} more XP to reach Tutor Elite rank!</p>
            </div>

            <div className="mt-6">
              <p className="text-6xl font-black font-display tracking-tight leading-none">Grade {targetGrade}</p>
              <p className="mt-1 text-emerald-100 text-xs font-semibold uppercase tracking-widest">Projected GCSE Result</p>
            </div>
          </section>

          {/* Tab selector for the active workspaces */}
          <div className="col-span-12 flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm" id="workspace-navigator">
            <button
              onClick={() => setActiveTool("past_paper")}
              className={`flex-1 py-3 px-4 rounded-xl font-bold font-display text-sm flex items-center justify-center gap-2 transition-all ${
                activeTool === "past_paper"
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
              id="tab-past-paper"
            >
              <Layers className="w-4 h-4" />
              <span>Exam Paper Simulator</span>
            </button>
            <button
              onClick={() => setActiveTool("lesson")}
              className={`flex-1 py-3 px-4 rounded-xl font-bold font-display text-sm flex items-center justify-center gap-2 transition-all ${
                activeTool === "lesson"
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
              id="tab-lesson"
            >
              <BookOpen className="w-4 h-4" />
              <span>Personalized Study Guide</span>
            </button>
            <button
              onClick={() => setActiveTool("chat")}
              className={`flex-1 py-3 px-4 rounded-xl font-bold font-display text-sm flex items-center justify-center gap-2 transition-all ${
                activeTool === "chat"
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
              id="tab-chat"
            >
              <Sparkles className="w-4 h-4" />
              <span>Expert AI Chat</span>
            </button>
            <button
              onClick={() => setActiveTool("gamification")}
              className={`flex-1 py-3 px-4 rounded-xl font-bold font-display text-sm flex items-center justify-center gap-2 transition-all ${
                activeTool === "gamification"
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
              id="tab-gamification"
            >
              <Trophy className="w-4 h-4 text-amber-500 fill-amber-500/20" />
              <span>Leaderboard & Badges</span>
            </button>
          </div>

          {/* Active Workspace Container */}
          <div className="col-span-12">
            {activeTool === "past_paper" && (
              <div className="grid grid-cols-12 gap-6" id="past-paper-workspace">
                {/* Past Paper Exam Sheet Card */}
                <div className="col-span-12 lg:col-span-8 bg-white rounded-3xl border-2 border-slate-200 shadow-sm overflow-hidden flex flex-col">
                  {/* Paper Header */}
                  <div className="bg-amber-50/70 border-b border-amber-100 p-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-600 text-white rounded-xl flex items-center justify-center font-bold">
                        EX
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-slate-800 text-sm">
                          {examBoard} Past Paper Mock Sheet
                        </h4>
                        <p className="text-xs text-slate-500">
                          Subject: {subject} • {tier} Tier • Curriculum Compliant
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={generateNewQuestion}
                      disabled={questionLoading}
                      className="p-2 bg-white hover:bg-amber-100/50 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Next Question</span>
                    </button>
                  </div>

                  {/* Exam Paper content */}
                  <div className="exam-paper p-6 md:p-10 flex-1 min-h-[400px]">
                    {questionLoading ? (
                      <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
                        <p className="text-sm font-semibold text-slate-600">Drafting a realistic {examBoard} exam question...</p>
                      </div>
                    ) : question ? (
                      <div className="space-y-6" id="active-exam-question">
                        {/* Topic badge & marks */}
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold bg-slate-200/80 text-slate-700 px-3 py-1 rounded-lg">
                            Topic: {question.topic}
                          </span>
                          <span className="text-sm font-bold text-slate-900 border-b-2 border-slate-900 pb-0.5">
                            [{question.marks} marks]
                          </span>
                        </div>

                        {/* Question context (scenario) */}
                        {question.context && (
                          <div className="bg-white/95 border-l-4 border-indigo-500 p-4 rounded-r-xl shadow-sm italic text-slate-600 text-sm leading-relaxed">
                            {question.context}
                          </div>
                        )}

                        {/* Main Question Text */}
                        <div className="text-lg md:text-xl font-bold font-display text-slate-800 leading-snug">
                          <span className="text-indigo-600 mr-2">Q1.</span> 
                          {question.questionText}
                        </div>

                        {/* Multiple Choice Options */}
                        {question.questionType === "multiple-choice" && question.options && (
                          <div className="grid grid-cols-1 gap-2.5 pt-2">
                            {question.options.map((opt, oIdx) => {
                              const isSelected = mcSelectedOption === opt;
                              return (
                                <button
                                  key={oIdx}
                                  onClick={() => setMcSelectedOption(opt)}
                                  className={`p-4 rounded-xl text-left font-semibold text-sm transition-all border ${
                                    isSelected 
                                      ? "bg-indigo-50 border-indigo-500 text-indigo-900 shadow-sm" 
                                      : "bg-white/90 border-slate-200 text-slate-700 hover:bg-slate-50"
                                  }`}
                                >
                                  <span className="inline-flex w-6 h-6 items-center justify-center bg-slate-100 rounded-md mr-3 text-xs text-slate-500 font-bold border border-slate-200">
                                    {String.fromCharCode(65 + oIdx)}
                                  </span>
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Written Short-Answer Input with Type/Freehand Drawing Pad Toggle */}
                        {question.questionType === "short-answer" && (
                          <div className="pt-2 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
                              <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider pl-1.5">
                                Exam Response Input Mode
                              </label>
                              <div className="flex bg-slate-200 p-1 rounded-xl">
                                <button
                                  type="button"
                                  onClick={() => setExamInputMode("type")}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                                    examInputMode === "type"
                                      ? "bg-slate-900 text-white shadow-sm"
                                      : "text-slate-600 hover:text-slate-800"
                                  }`}
                                  id="btn-exam-mode-type"
                                >
                                  <Keyboard className="w-3.5 h-3.5" />
                                  <span>Type Answer</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setExamInputMode("draw")}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                                    examInputMode === "draw"
                                      ? "bg-slate-900 text-white shadow-sm"
                                      : "text-slate-600 hover:text-slate-800"
                                  }`}
                                  id="btn-exam-mode-draw"
                                >
                                  <PenTool className="w-3.5 h-3.5" />
                                  <span>Draw / Stylus Tablet ✍️</span>
                                </button>
                              </div>
                            </div>

                            {examInputMode === "draw" ? (
                              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-200" id="exam-drawing-workspace">
                                <DrawingCanvas
                                  onTranscribe={(text) => {
                                    if (text && text !== "No text detected") {
                                      setUserAnswer(prev => prev ? `${prev}\n${text}` : text);
                                    }
                                    setExamInputMode("type");
                                  }}
                                  placeholderText="Write your step-by-step GCSE calculations or answer here using your stylus or tablet"
                                />
                              </div>
                            ) : (
                              <div className="space-y-1.5">
                                <textarea
                                  value={userAnswer}
                                  onChange={(e) => setUserAnswer(e.target.value)}
                                  placeholder="State any formulas first, show your substitutions and steps, then state the final value with units..."
                                  rows={5}
                                  className="w-full p-4 rounded-xl border border-slate-300 bg-white/90 shadow-inner text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800"
                                  id="written-answer-box"
                                ></textarea>
                                <p className="text-[11px] text-slate-400 mt-1">💡 Pro-tip: Do not copy the sample solution. Use scientific terms to match the mark scheme.</p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Submit Button */}
                        <div className="pt-4 flex justify-end">
                          <button
                            onClick={submitAnswerForGrading}
                            disabled={gradingLoading || (question.questionType === "multiple-choice" ? !mcSelectedOption : !userAnswer.trim())}
                            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white disabled:text-slate-400 font-bold rounded-xl text-sm flex items-center gap-2 transition-all active:scale-98 shadow-md"
                            id="submit-exam-answer"
                          >
                            {gradingLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4" />}
                            <span>Submit Script for GCSE Grading</span>
                          </button>
                        </div>

                        {/* Expert Grader Evaluation Results */}
                        {gradingResult && (
                          <div className="bg-indigo-900 text-white rounded-2xl p-6 md:p-8 mt-6 space-y-5 shadow-lg border border-indigo-800" id="grading-evaluation-result">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/15 pb-4">
                              <div>
                                <span className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Official Examiner Assessment</span>
                                <h5 className="font-display font-extrabold text-2xl mt-1 text-white">GCSE Script Evaluation</h5>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-center">
                                  <span className="block text-[10px] uppercase font-bold text-emerald-100">Score</span>
                                  <span className="text-xl font-black">{gradingResult.marksAwarded} / {question.marks}</span>
                                </div>
                                <div className="bg-indigo-500 text-white px-4 py-2 rounded-xl text-center">
                                  <span className="block text-[10px] uppercase font-bold text-indigo-100">Equivalence</span>
                                  <span className="text-xl font-black">{gradingResult.grade}</span>
                                </div>
                              </div>
                            </div>

                            {/* Examiner Feedback */}
                            <div className="space-y-2">
                              <span className="text-xs font-extrabold text-indigo-200 uppercase tracking-widest block">Detailed Feedback</span>
                              <p className="text-sm text-indigo-100 leading-relaxed bg-indigo-950/40 p-4 rounded-xl border border-white/5">
                                {gradingResult.feedback}
                              </p>
                            </div>

                            {/* Awarded Criteria Checklist */}
                            <div>
                              <span className="text-xs font-extrabold text-indigo-200 uppercase tracking-widest block mb-2">Awarded Marks Detail</span>
                              <div className="space-y-2">
                                {gradingResult.matchingCriteria.map((crit, cIdx) => (
                                  <div key={cIdx} className="flex items-start gap-2 text-xs text-indigo-100">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                    <span>{crit}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Step-by-Step explanation */}
                            <div className="pt-4 border-t border-white/10 space-y-2">
                              <span className="text-xs font-extrabold text-indigo-200 uppercase tracking-widest flex items-center gap-1.5">
                                <Brain className="w-4 h-4 text-amber-300" />
                                Ideal Worked Logic & Equations
                              </span>
                              <pre className="p-4 bg-slate-950 text-emerald-400 rounded-xl font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed shadow-inner">
                                {gradingResult.stepByStepExplanation}
                              </pre>
                            </div>
                          </div>
                        )}

                      </div>
                    ) : (
                      <div className="flex items-center justify-center py-20 text-slate-500 font-medium">
                        No question active. Click "Get Past Paper" above!
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Panel: Examiner Insights & Syllabus Tips */}
                <div className="col-span-12 lg:col-span-4 space-y-6">
                  {/* Examiner Cheat Sheet Card */}
                  <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 shadow-sm">
                    <h3 className="font-bold text-slate-400 uppercase text-xs tracking-widest mb-4 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-indigo-500" />
                      Examiner Cheat Sheet
                    </h3>
                    {question ? (
                      <div className="space-y-4">
                        <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 text-sm">
                          <p className="font-bold text-indigo-950 mb-1.5 flex items-center gap-1">
                            <Lightbulb className="w-4 h-4 text-indigo-600" />
                            Pro Exam Tip:
                          </p>
                          <p className="text-xs text-indigo-900 leading-relaxed font-medium">
                            {question.examTips}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs font-bold text-slate-500 mb-2">EXPECTED GCSE MARK SCHEME</p>
                          <div className="space-y-2">
                            {question.markScheme.map((scheme, sIdx) => (
                              <div key={sIdx} className="p-2.5 bg-slate-50 rounded-xl text-xs text-slate-600 font-semibold border border-slate-100 flex items-start gap-2">
                                <div className="w-5 h-5 bg-slate-200 text-slate-700 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">
                                  {sIdx + 1}
                                </div>
                                <span>{scheme}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">Loading exam insights...</p>
                    )}
                  </div>

                  {/* Recent Activity Log */}
                  <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 shadow-sm">
                    <h3 className="font-bold text-slate-400 uppercase text-xs tracking-widest mb-4">
                      Revision Log
                    </h3>
                    <div className="space-y-3">
                      {sessionLogs.map((log) => (
                        <div key={log.id} className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                          <div>
                            <span className="text-[10px] font-extrabold uppercase bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100 mb-1 inline-block">
                              {log.subject}
                            </span>
                            <span className="block text-xs font-bold text-slate-700 truncate max-w-[150px]">{log.topic}</span>
                            <span className="text-[10px] text-slate-400 font-semibold">{log.timestamp}</span>
                          </div>
                          <div className="text-right">
                            {log.score && (
                              <span className="text-xs font-black text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-lg">
                                {log.score}
                              </span>
                            )}
                            {log.grade && (
                              <span className="block text-[10px] text-indigo-600 font-black mt-1 uppercase tracking-wider">{log.grade}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Personalized Lesson Guide Workspace */}
            {activeTool === "lesson" && (
              <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm overflow-hidden" id="lesson-workspace">
                {lessonLoading ? (
                  <div className="flex flex-col items-center justify-center py-24 gap-3">
                    <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
                    <p className="text-sm font-semibold text-slate-600">Structuring custom {examBoard} {subject} Revision lesson...</p>
                  </div>
                ) : lessonPlan ? (
                  <div className="p-6 md:p-8 space-y-8" id="active-lesson-plan">
                    
                    {/* Lesson Banner */}
                    <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 md:p-8 rounded-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10"></div>
                      <span className="px-3 py-1 bg-indigo-500/30 text-indigo-300 text-xs font-bold rounded-full uppercase tracking-widest border border-indigo-400/20">
                        {lessonPlan.examBoard} Syllabus Lesson
                      </span>
                      <h2 className="text-2xl md:text-4xl font-black mt-3 text-white leading-tight font-display">{lessonPlan.title}</h2>
                      <p className="text-slate-300 text-sm md:text-base mt-2 max-w-2xl leading-relaxed">{lessonPlan.introduction}</p>
                    </div>

                    {/* Section 1: Crucial Terminology */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-black font-display text-slate-800 flex items-center gap-2">
                        <span className="w-2.5 h-6 bg-indigo-600 rounded-full"></span>
                        1. Crucial Terminology (Must Spell & Define Correctly)
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">Examiners mark strictly based on these exact key-word associations.</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {lessonPlan.keyTerminology.map((term, tIdx) => (
                          <div key={tIdx} className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 shadow-sm flex gap-3">
                            <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center font-bold text-sm shrink-0">
                              {tIdx + 1}
                            </div>
                            <div>
                              <p className="font-extrabold text-sm text-slate-900">{term.word}</p>
                              <p className="text-xs text-slate-600 mt-1 leading-relaxed font-medium">{term.definition}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Section 2: Core Concepts */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-black font-display text-slate-800 flex items-center gap-2">
                        <span className="w-2.5 h-6 bg-indigo-600 rounded-full"></span>
                        2. Core Explanations & Principles
                      </h3>
                      <div className="space-y-4">
                        {lessonPlan.coreConcepts.map((concept, cIdx) => (
                          <div key={cIdx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
                            <div className="flex justify-between items-start gap-2 flex-wrap">
                              <h4 className="font-bold text-base text-slate-800">{concept.title}</h4>
                              {concept.formulaOrFact && (
                                <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-md border border-indigo-100">
                                  Key Fact: {concept.formulaOrFact}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed font-medium">{concept.explanation}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Section 3: Examiner Traps & Common Mistakes */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-black font-display text-slate-800 flex items-center gap-2">
                        <span className="w-2.5 h-6 bg-rose-500 rounded-full"></span>
                        3. Examiner Traps (Keep Out of the Red!)
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {lessonPlan.commonMistakes.map((mistake, mIdx) => (
                          <div key={mIdx} className="border border-rose-100 bg-rose-50/40 p-4 rounded-xl space-y-2.5">
                            <div className="flex items-center gap-1.5 text-rose-700 text-xs font-bold uppercase tracking-wider">
                              <AlertTriangle className="w-4 h-4 text-rose-500" />
                              <span>Mistake {mIdx + 1}</span>
                            </div>
                            <p className="text-xs text-slate-700 font-semibold italic">"{mistake.mistake}"</p>
                            <div className="bg-white p-3 rounded-lg border border-rose-100 text-xs font-medium text-slate-600">
                              <strong className="text-emerald-700 block mb-0.5">Syllabus Correction:</strong>
                              {mistake.correction}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Section 4: Syllabus Command checklist */}
                    <div className="space-y-3 bg-indigo-50/30 p-5 rounded-2xl border border-indigo-100/60">
                      <h4 className="text-sm font-extrabold text-indigo-950 uppercase tracking-widest flex items-center gap-1.5">
                        <Bookmark className="w-4 h-4 text-indigo-600" />
                        Official Syllabus Checklist
                      </h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-semibold text-slate-600">
                        {lessonPlan.examChecklist.map((item, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></div>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Section 5: Worked out past paper equation */}
                    <div className="space-y-4 bg-slate-900 text-white rounded-2xl p-6 md:p-8">
                      <div className="flex justify-between items-center border-b border-white/10 pb-4">
                        <h4 className="font-display font-extrabold text-lg text-white flex items-center gap-2">
                          <Brain className="w-5 h-5 text-indigo-400" />
                          Master Examiner Worked Solution
                        </h4>
                        <span className="text-xs bg-emerald-500 text-slate-950 font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                          Full 6-Mark Guide
                        </span>
                      </div>
                      <div className="space-y-4 text-sm">
                        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                          <p className="font-extrabold text-indigo-300">Question Case Scenario:</p>
                          <p className="text-slate-100 font-medium mt-1 leading-relaxed">{lessonPlan.workedExample.question}</p>
                        </div>
                        <div className="space-y-2">
                          <p className="font-extrabold text-emerald-400">Perfect Structured Answer:</p>
                          <pre className="p-4 bg-slate-950 text-emerald-400 rounded-xl font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed shadow-inner">
                            {lessonPlan.workedExample.stepByStepSolution}
                          </pre>
                        </div>
                        <div className="p-4 bg-indigo-950/60 border-l-4 border-indigo-500 rounded-r-xl text-xs text-indigo-100 leading-relaxed">
                          <strong className="text-indigo-300 block font-bold mb-1">Examiner Note:</strong>
                          {lessonPlan.workedExample.examinerNote}
                        </div>
                      </div>
                    </div>

                    {/* Section 6: retrieval practice mini quiz */}
                    <div className="space-y-4 border-t border-slate-100 pt-6">
                      <h3 className="text-lg font-black font-display text-slate-800 flex items-center gap-2">
                        <span className="w-2.5 h-6 bg-emerald-500 rounded-full"></span>
                        4. Instant Retrieval Practice Mini-Quiz
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">Answer these to lock this topic into your long term memory.</p>
                      
                      <div className="space-y-6">
                        {lessonPlan.quizQuestions.map((q, qIdx) => {
                          const userSelected = lessonQuizAnswers[qIdx];
                          const evaluated = lessonQuizResults[qIdx];

                          return (
                            <div key={qIdx} className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-3">
                              <p className="font-bold text-sm text-slate-800">
                                <span className="text-indigo-600 mr-1.5">Question {qIdx + 1}:</span>
                                {q.questionText}
                              </p>

                              {/* MCQ options */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {q.options.map((opt, oIdx) => {
                                  const isSelected = userSelected === opt;
                                  return (
                                    <button
                                      key={oIdx}
                                      id={`lesson-quiz-${qIdx}-opt-${oIdx}`}
                                      disabled={evaluated !== undefined}
                                      onClick={() => handleCheckQuizAnswer(qIdx, opt, q.correctAnswer, q.explanation)}
                                      className={`p-3 rounded-xl text-left text-xs font-semibold border transition-all ${
                                        isSelected
                                          ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-70"
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Quiz feedback */}
                              {evaluated && (
                                <div className={`p-4 rounded-xl text-xs font-semibold flex items-start gap-2.5 ${
                                  evaluated.correct
                                    ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                                    : "bg-rose-50 border border-rose-200 text-rose-800"
                                }`}>
                                  <div className="shrink-0 mt-0.5">
                                    {evaluated.correct ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
                                  </div>
                                  <p>{evaluated.feedback}</p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Claim Lesson Mastery Bonus Section */}
                      {lessonPlan && lessonPlan.quizQuestions && lessonPlan.quizQuestions.every((_, qIdx) => lessonQuizAnswers[qIdx] !== undefined) && (
                        <div className="mt-8 p-6 bg-gradient-to-r from-emerald-50 to-emerald-100/50 rounded-2xl border-2 border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center text-white text-xl shadow-md shrink-0">
                              🎉
                            </div>
                            <div>
                              <h4 className="font-extrabold text-sm text-emerald-950">Lesson Retrieval Complete!</h4>
                              <p className="text-xs text-emerald-800 font-semibold">You've answered all retrieval questions for this GCSE syllabus guide.</p>
                            </div>
                          </div>
                          <button
                            onClick={claimLessonCompletionBonus}
                            disabled={claimedLessonBonus}
                            className={`px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all shrink-0 ${
                              claimedLessonBonus
                                ? "bg-emerald-200 text-emerald-600 cursor-default"
                                : "bg-emerald-600 hover:bg-emerald-700 text-white active:scale-98"
                            }`}
                          >
                            {claimedLessonBonus ? "✓ Mastery Claimed" : "Claim Lesson Mastery (+100 XP)"}
                          </button>
                        </div>
                      )}
                    </div>

                  </div>
                ) : (
                  <div className="flex items-center justify-center py-20 text-slate-500 font-medium">
                    No study guide generated. Click "Get Study Guide" above!
                  </div>
                )}
              </div>
            )}

            {/* Chatbot Companion Workspace */}
            {activeTool === "chat" && (
              <div id="chat-workspace">
                <TutorChat activeSubject={subject} activeTopic={topicInput} />
              </div>
            )}

            {/* Gamification Hub Workspace */}
            {activeTool === "gamification" && (
              <div id="gamification-workspace">
                <GamificationHub 
                  xp={xp}
                  streak={streak}
                  studentName={studentName}
                  subject={subject}
                  badges={badges}
                  sessionLogs={sessionLogs}
                />
              </div>
            )}
          </div>

        </main>

        {/* Footer info branding */}
        <footer className="mt-12 py-8 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest" id="tutoro-footer">
          <p>© 2026 TUTORO EDUCATION. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-6">
            <span className="hover:text-slate-600 cursor-pointer">AQA syllabus compliance</span>
            <span className="hover:text-slate-600 cursor-pointer">Edexcel revision engine</span>
            <span className="hover:text-slate-600 cursor-pointer">OCR Science & Maths</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
