const InterviewResult = require('../models/InterviewResult');
const StudentProfile = require('../models/studentProfile');

// Get career analytics for a user
async function getCareerAnalytics(req, res) {
  try {
    const userId = req.user.id;

    // Get all completed interviews for the user
    const interviews = await InterviewResult.find({
      user: userId,
      status: 'completed'
    }).sort({ createdAt: -1 });

    if (interviews.length === 0) {
      // Return default analytics for new users
      return res.json({
        ok: true,
        data: {
          careerReadinessScore: 0,
          skillScores: {
            communication: 0,
            technical: 0,
            leadership: 0
          },
          stats: {
            interviewsCompleted: 0,
            averageScore: 0,
            timePracticed: 0
          },
          skillStrengths: [],
          areasForImprovement: [],
          recentInterviews: []
        }
      });
    }

    // Calculate career readiness score (weighted average of all scores)
    const totalScore = interviews.reduce((sum, interview) => sum + interview.overallScore, 0);
    const careerReadinessScore = Math.round(totalScore / interviews.length);

    // Calculate skill scores
    const communicationScores = interviews
      .filter(i => i.communicationScore > 0)
      .map(i => i.communicationScore);
    const technicalScores = interviews
      .filter(i => i.technicalScore > 0)
      .map(i => i.technicalScore);
    const leadershipScores = interviews
      .filter(i => i.leadershipScore > 0)
      .map(i => i.leadershipScore);

    const skillScores = {
      communication: communicationScores.length > 0
        ? Math.round(communicationScores.reduce((a, b) => a + b) / communicationScores.length)
        : 0,
      technical: technicalScores.length > 0
        ? Math.round(technicalScores.reduce((a, b) => a + b) / technicalScores.length)
        : 0,
      leadership: leadershipScores.length > 0
        ? Math.round(leadershipScores.reduce((a, b) => a + b) / leadershipScores.length)
        : 0
    };

    // Calculate stats
    const interviewsCompleted = interviews.length;
    const averageScore = careerReadinessScore;
    const timePracticed = interviews.reduce((sum, interview) => sum + (interview.timeSpent || interview.duration), 0);

    // Identify skill strengths (scores > 80)
    const skillStrengths = [];
    if (skillScores.communication >= 80) {
      skillStrengths.push({
        skill: 'Communication',
        description: 'Clear and confident responses',
        score: skillScores.communication
      });
    }
    if (skillScores.technical >= 80) {
      skillStrengths.push({
        skill: 'Technical Skills',
        description: 'Strong technical knowledge and problem-solving',
        score: skillScores.technical
      });
    }
    if (skillScores.leadership >= 80) {
      skillStrengths.push({
        skill: 'Leadership',
        description: 'Effective leadership and team management skills',
        score: skillScores.leadership
      });
    }

    // Identify areas for improvement (scores < 70)
    const areasForImprovement = [];
    if (skillScores.communication < 70 && skillScores.communication > 0) {
      areasForImprovement.push({
        skill: 'Communication',
        description: 'Could improve clarity and confidence in responses',
        score: skillScores.communication
      });
    }
    if (skillScores.technical < 70 && skillScores.technical > 0) {
      areasForImprovement.push({
        skill: 'Technical Skills',
        description: 'Needs more practice in technical concepts',
        score: skillScores.technical
      });
    }
    if (skillScores.leadership < 70 && skillScores.leadership > 0) {
      areasForImprovement.push({
        skill: 'Leadership',
        description: 'Could develop more leadership examples and experiences',
        score: skillScores.leadership
      });
    }

    // Get recent interviews (last 5)
    const recentInterviews = interviews.slice(0, 5).map(interview => ({
      id: interview._id,
      role: interview.role,
      level: interview.level,
      score: interview.overallScore,
      date: interview.createdAt,
      type: interview.type
    }));

    // Calculate improvement trend (compare last 3 vs first 3 interviews)
    let improvement = 0;
    if (interviews.length >= 6) {
      const recent = interviews.slice(0, 3);
      const older = interviews.slice(-3);
      const recentAvg = recent.reduce((sum, i) => sum + i.overallScore, 0) / 3;
      const olderAvg = older.reduce((sum, i) => sum + i.overallScore, 0) / 3;
      improvement = Math.round(recentAvg - olderAvg);
    }

    res.json({
      ok: true,
      data: {
        careerReadinessScore,
        skillScores,
        stats: {
          interviewsCompleted,
          averageScore,
          timePracticed,
          improvement
        },
        skillStrengths,
        areasForImprovement,
        recentInterviews
      }
    });

  } catch (error) {
    console.error('getCareerAnalytics error:', error);
    res.status(500).json({ ok: false, error: 'Failed to fetch analytics' });
  }
}

// Save interview result
async function saveInterviewResult(req, res) {
  try {
    const userId = req.user.id;
    const {
      sessionId,
      role,
      level,
      type,
      duration,
      overallScore,
      communicationScore,
      technicalScore,
      leadershipScore,
      evaluation,
      questions,
      transcript,
      audioUrl,
      timeSpent,
      strengths,
      weaknesses,
      recommendations
    } = req.body;

    // Check if session already exists
    const existing = await InterviewResult.findOne({ sessionId });
    if (existing) {
      return res.status(400).json({ ok: false, error: 'Interview session already exists' });
    }

    const interviewResult = new InterviewResult({
      user: userId,
      sessionId,
      role,
      level,
      type,
      duration,
      overallScore,
      communicationScore: communicationScore || 0,
      technicalScore: technicalScore || 0,
      leadershipScore: leadershipScore || 0,
      evaluation,
      questions,
      transcript,
      audioUrl,
      timeSpent,
      strengths: strengths || [],
      weaknesses: weaknesses || [],
      recommendations: recommendations || [],
      status: 'completed'
    });

    await interviewResult.save();

    res.json({ ok: true, data: interviewResult });

  } catch (error) {
    console.error('saveInterviewResult error:', error);
    res.status(500).json({ ok: false, error: 'Failed to save interview result' });
  }
}

// Get interview history
async function getInterviewHistory(req, res) {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const interviews = await InterviewResult.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)
      .select('role level type overallScore createdAt timeSpent evaluation');

    const total = await InterviewResult.countDocuments({ user: userId });

    res.json({
      ok: true,
      data: {
        interviews,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('getInterviewHistory error:', error);
    res.status(500).json({ ok: false, error: 'Failed to fetch interview history' });
  }
}

// Get skill progress over time
async function getSkillProgress(req, res) {
  try {
    const userId = req.user.id;

    const interviews = await InterviewResult.find({
      user: userId,
      status: 'completed'
    }).sort({ createdAt: 1 });

    const progress = {
      communication: [],
      technical: [],
      leadership: [],
      overall: []
    };

    interviews.forEach((interview, index) => {
      const date = interview.createdAt.toISOString().split('T')[0]; // YYYY-MM-DD format

      if (interview.communicationScore > 0) {
        progress.communication.push({
          date,
          score: interview.communicationScore,
          interview: index + 1
        });
      }

      if (interview.technicalScore > 0) {
        progress.technical.push({
          date,
          score: interview.technicalScore,
          interview: index + 1
        });
      }

      if (interview.leadershipScore > 0) {
        progress.leadership.push({
          date,
          score: interview.leadershipScore,
          interview: index + 1
        });
      }

      progress.overall.push({
        date,
        score: interview.overallScore,
        interview: index + 1
      });
    });

    res.json({ ok: true, data: progress });

  } catch (error) {
    console.error('getSkillProgress error:', error);
    res.status(500).json({ ok: false, error: 'Failed to fetch skill progress' });
  }
}

// Helper function to save interview result
async function saveInterview(interviewData) {
  const {
    userId,
    sessionId,
    role,
    level,
    type,
    duration,
    overallScore,
    communicationScore,
    technicalScore,
    leadershipScore,
    evaluation,
    questions,
    transcript,
    audioUrl,
    timeSpent,
    strengths,
    weaknesses,
    recommendations
  } = interviewData;

  // Check if session already exists
  const existing = await InterviewResult.findOne({ sessionId });
  if (existing) {
    throw new Error('Interview session already exists');
  }

  const interviewResult = new InterviewResult({
    user: userId,
    sessionId: sessionId || `session_${Date.now()}`,
    role,
    level,
    type,
    duration,
    overallScore,
    communicationScore: communicationScore || 0,
    technicalScore: technicalScore || 0,
    leadershipScore: leadershipScore || 0,
    evaluation,
    questions,
    transcript,
    audioUrl,
    timeSpent,
    strengths: strengths || [],
    weaknesses: weaknesses || [],
    recommendations: recommendations || [],
    status: 'completed'
  });

  await interviewResult.save();
  return interviewResult;
}

module.exports = {
  getCareerAnalytics,
  saveInterviewResult,
  getInterviewHistory,
  getSkillProgress,
  saveInterview
};