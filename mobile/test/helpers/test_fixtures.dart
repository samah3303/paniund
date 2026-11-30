import 'dart:convert';

/// Authoritative Next.js API fixtures derived from `src/app/api/**` contracts.
///
/// Notes on envelope conventions:
/// - Standard endpoints return `{ "success": true, "data": <fixture> }` via
///   `FakeHttpClientAdapter.jsonSuccess(...)` or `{ "success": false, "error": ... }`
///   via `FakeHttpClientAdapter.apiError(...)`.
/// - Exceptions returning RAW JSON (no `{success, data}` wrapper):
///   `GET /api/dashboard/stats`, `GET/POST/DELETE /api/user/api-token`,
///   `POST /api/extension/clip`, and `GET /api/extension/status`.
class TestFixtures {
  TestFixtures._();

  // ---------------------------------------------------------------------------
  // Auth (`POST /api/auth/mobile/login`, `/register`, `/api/auth/forgot-password`)
  // ---------------------------------------------------------------------------

  static const Map<String, dynamic> loginSuccess = {
    'token': 'jwt-access-token-user-1',
    'user': {
      'id': 'user-1',
      'email': 'alex.mercer@example.com',
      'name': 'Alex Mercer',
      'role': 'user',
    },
  };

  static const Map<String, dynamic> registerSuccess = {
    'token': 'jwt-access-token-user-2',
    'user': {
      'id': 'user-2',
      'email': 'new.candidate@example.com',
      'name': 'New Candidate',
      'role': 'user',
    },
  };

  static const Map<String, dynamic> forgotPasswordSuccess = {
    'message':
        'If an account exists with this email, a reset link has been dispatched.',
    'devResetUrl': 'http://localhost:3000/reset-password?token=reset-token-123',
  };

  // ---------------------------------------------------------------------------
  // Dashboard (`GET /api/dashboard/stats` — RAW JSON, no envelope)
  // ---------------------------------------------------------------------------

  static const Map<String, dynamic> dashboardStatsRaw = {
    'totalApplications': 7,
    'activeApplications': 5,
    'interviewsScheduled': 2,
    'offersReceived': 1,
    'atsScore': 82,
    'recentActivity': [
      {
        'id': 'act-1',
        'action': 'INTERVIEW_SCHEDULED',
        'details': 'Technical interview scheduled with Careem',
        'createdAt': '2026-11-28T14:30:00.000Z',
      },
      {
        'id': 'act-2',
        'action': 'APPLICATION_SUBMITTED',
        'details': 'Applied to Senior Flutter Engineer at Talabat',
        'createdAt': '2026-11-27T09:15:00.000Z',
      },
      {
        'id': 'act-3',
        'action': 'RESUME_ANALYZED',
        'details': 'ATS score improved from 74 to 82',
        'createdAt': '2026-11-26T18:00:00.000Z',
      },
    ],
    'statusDistribution': {
      'wishlist': 1,
      'applied': 2,
      'phone_screen': 1,
      'interview': 2,
      'offer': 1,
      'accepted': 0,
      'rejected': 0,
    },
    'funnel': {
      'appliedCount': 6,
      'interviewCount': 2,
      'offerCount': 1,
      'responseRate': 50,
      'offerRate': 17,
      'interviewToOfferRate': 50,
      'thisWeekApplied': 3,
      'lastWeekApplied': 2,
      'weeklyTrend': 'up',
      'avgMatchScoreInterviewed': 86,
      'avgMatchScoreTotal': 78,
      'benchmarkStatus': 'above_average',
      'benchmarkMultiplier': 1.4,
      'coachingInsight':
          'Applications scoring 80%+ are converting at 2x your baseline rate.',
    },
  };

  static const Map<String, dynamic> dashboardStatsEmptyRaw = {
    'totalApplications': 0,
    'activeApplications': 0,
    'interviewsScheduled': 0,
    'offersReceived': 0,
    'atsScore': null,
    'recentActivity': <Map<String, dynamic>>[],
    'statusDistribution': {
      'wishlist': 0,
      'applied': 0,
      'phone_screen': 0,
      'interview': 0,
      'offer': 0,
      'accepted': 0,
      'rejected': 0,
    },
    'funnel': {
      'appliedCount': 0,
      'interviewCount': 0,
      'offerCount': 0,
      'responseRate': 0,
      'offerRate': 0,
      'interviewToOfferRate': 0,
      'thisWeekApplied': 0,
      'lastWeekApplied': 0,
      'weeklyTrend': 'flat',
      'avgMatchScoreInterviewed': 0,
      'avgMatchScoreTotal': 0,
      'benchmarkStatus': 'no_data',
      'benchmarkMultiplier': 1.0,
      'coachingInsight':
          'Upload your resume and apply to matched jobs to unlock funnel coaching.',
    },
  };

  // ---------------------------------------------------------------------------
  // Profile (`GET /api/profile`, `PUT /api/profile`)
  // ---------------------------------------------------------------------------

  static const Map<String, dynamic> profileFull = {
    'id': 'prof-1',
    'name': 'Alex Mercer',
    'email': 'alex.mercer@example.com',
    'phone': '+971 50 123 4567',
    'location': 'Dubai, UAE',
    'targetRoles': ['Senior Flutter Engineer', 'Mobile Architect'],
    'jobType': 'Full-time',
    'linkedinUrl': 'https://linkedin.com/in/alexmercer',
    'portfolioUrl': 'https://alexmercer.dev',
    'githubUrl': 'https://github.com/alexmercer',
    'skills': [
      'Flutter',
      'Dart',
      'Riverpod',
      'GoRouter',
      'REST APIs',
      'CI/CD',
    ],
    'experience': [
      {
        'title': 'Senior Mobile Engineer',
        'company': 'Nimbus Tech',
        'startDate': '2023-02',
        'endDate': 'Present',
        'description':
            'Led Flutter architecture migration and reduced startup time by 35%.',
      },
      {
        'title': 'Mobile Developer',
        'company': 'Apex Digital',
        'startDate': '2020-06',
        'endDate': '2023-01',
        'description': 'Shipped cross-platform fintech apps to 500k+ MAU.',
      },
    ],
    'education': [
      {
        'degree': 'B.Sc. Computer Science',
        'institution': 'University of Manchester',
        'year': '2020',
      },
    ],
    'summary':
        'Senior mobile engineer specializing in high-performance Flutter apps and clean state management.',
    'atsScore': 82,
    'atsBreakdown': {
      'keywordScore': 85,
      'formatScore': 90,
      'impactScore': 76,
      'quantificationScore': 72,
      'details': [
        'Strong keyword coverage for mobile engineering roles.',
        'Clean chronological structure with consistent section headings.',
      ],
    },
    'recommendations': [
      'Quantify CI/CD deployment speedups with concrete percentages.',
      'Add GraphQL and automated integration testing keywords.',
      'Highlight cross-functional leadership in your most recent role.',
      'Trim summary to 3 high-impact lines.',
    ],
    'preferences': {
      'platforms': ['linkedin', 'indeed', 'naukrigulf'],
      'locations': ['Dubai, UAE', 'Remote'],
      'workModes': ['Remote', 'Hybrid'],
      'minSalary': 25000,
      'experienceLevel': 'Senior Level (6-9 yrs)',
      'preferredTone': 'professional',
    },
    'onboardingDone': true,
    'resumeFileName': 'alex_mercer_cv.pdf',
    'telegramChatId': '987654321',
    'radarEnabled': true,
  };

  static const Map<String, dynamic> profileEmpty = {
    'id': 'prof-empty',
    'name': null,
    'email': 'new.candidate@example.com',
    'phone': null,
    'location': null,
    'targetRoles': <String>[],
    'jobType': null,
    'linkedinUrl': null,
    'portfolioUrl': null,
    'githubUrl': null,
    'skills': <String>[],
    'experience': <Map<String, dynamic>>[],
    'education': <Map<String, dynamic>>[],
    'summary': null,
    'atsScore': null,
    'atsBreakdown': null,
    'recommendations': <String>[],
    'preferences': null,
    'onboardingDone': false,
    'resumeFileName': null,
    'telegramChatId': null,
    'radarEnabled': false,
  };

  /// Matches real `PUT /api/profile` response in `src/app/api/profile/route.ts`
  /// which omits `name`, `email`, `atsScore`, `atsBreakdown`, `recommendations`,
  /// `resumeFileName`, `telegramChatId`, and `radarEnabled`.
  static const Map<String, dynamic> profilePutResponse = {
    'id': 'prof-1',
    'phone': '+971 50 999 8888',
    'location': 'Abu Dhabi, UAE',
    'targetRoles': ['Senior Flutter Engineer', 'Staff Mobile Engineer'],
    'jobType': 'Full-time',
    'linkedinUrl': 'https://linkedin.com/in/alexmercer',
    'portfolioUrl': 'https://alexmercer.dev',
    'githubUrl': 'https://github.com/alexmercer',
    'skills': [
      'Flutter',
      'Dart',
      'Riverpod',
      'GoRouter',
      'REST APIs',
      'CI/CD',
      'GraphQL',
    ],
    'experience': [
      {
        'title': 'Senior Mobile Engineer',
        'company': 'Nimbus Tech',
        'startDate': '2023-02',
        'endDate': 'Present',
        'description':
            'Led Flutter architecture migration and reduced startup time by 35%.',
      },
    ],
    'education': [
      {
        'degree': 'B.Sc. Computer Science',
        'institution': 'University of Manchester',
        'year': '2020',
      },
    ],
    'summary':
        'Updated summary focusing on scalable mobile architecture and observability.',
    'preferences': {
      'platforms': ['linkedin', 'greenhouse_lever'],
      'locations': ['Dubai, UAE', 'Abu Dhabi, UAE'],
      'workModes': ['Remote', 'Hybrid'],
      'minSalary': 28000,
      'experienceLevel': 'Senior Level (6-9 yrs)',
      'preferredTone': 'confident',
    },
    'onboardingDone': true,
  };

  // ---------------------------------------------------------------------------
  // Resume (`POST /api/resume/upload`, `POST /api/resume/analyze`)
  // ---------------------------------------------------------------------------

  static const Map<String, dynamic> resumeUploadSuccess = {
    'userId': 'user-1',
    'email': 'alex.mercer@example.com',
    'profile': {
      'id': 'prof-1',
      'phone': '+971 50 123 4567',
      'location': 'Dubai, UAE',
      'summary':
          'Senior mobile engineer specializing in high-performance Flutter apps.',
      'skills': ['Flutter', 'Dart', 'Riverpod', 'REST APIs'],
      'experience': [
        {
          'title': 'Senior Mobile Engineer',
          'company': 'Nimbus Tech',
          'startDate': '2023-02',
          'endDate': 'Present',
          'description': 'Led Flutter architecture migration.',
        },
      ],
      'education': [
        {
          'degree': 'B.Sc. Computer Science',
          'institution': 'University of Manchester',
          'year': '2020',
        },
      ],
      'resumeFileName': 'alex_mercer_cv.pdf',
      'atsScore': 82,
    },
    'isNewUser': false,
    'requiresLogin': false,
    'name': 'Alex Mercer',
  };

  static const Map<String, dynamic> resumeAnalyzeSuccess = {
    'overallScore': 84,
    'keywordScore': 88,
    'formatScore': 91,
    'impactScore': 79,
    'quantificationScore': 76,
    'details': <String>[
      'Strong coverage of Flutter, Dart, and state-management terminology.',
      'Consistent reverse-chronological dates and clean ATS-safe layout.',
      'Impact metrics present in primary role; secondary roles need stronger numbers.',
    ],
    'recommendations': <String>[
      'Quantify user growth or crash-rate reductions in your 2020-2023 role.',
      'Include automated E2E testing and fastlane release keywords.',
      'Move core technical skills above work experience for faster parsing.',
    ],
  };

  // ---------------------------------------------------------------------------
  // Jobs (`GET /api/jobs`, `GET /api/jobs/:id`, `parse-url`, `ai-search`, `radar`, `match`)
  // ---------------------------------------------------------------------------

  static const List<Map<String, dynamic>> jobsList = [
    {
      'id': 'job-1',
      'userId': 'user-1',
      'title': 'Senior Flutter Engineer',
      'company': 'Careem',
      'location': 'Dubai, UAE',
      'salary': 'AED 30,000 - 36,000',
      'jobType': 'Full-time',
      'description':
          'Build high-frequency super-app mobile experiences in Flutter and Dart with Riverpod.',
      'requirements': 'Flutter\nDart\nRiverpod\nGraphQL\nCI/CD',
      'sourceUrl': 'https://careers.careem.com/jobs/101',
      'source': 'linkedin',
      'matchScore': 91,
      'isBookmarked': true,
      'createdAt': '2026-11-28T10:00:00.000Z',
      'updatedAt': '2026-11-28T10:00:00.000Z',
      '_count': {'applications': 1},
      'applications': [
        {
          'id': 'app-1',
          'status': 'interview',
          'appliedAt': '2026-11-28T11:00:00.000Z',
        },
      ],
    },
    {
      'id': 'job-2',
      'userId': 'user-1',
      'title': 'Mobile Platform Engineer',
      'company': 'Talabat',
      'location': 'Dubai, UAE (Hybrid)',
      'salary': 'AED 24,000 - 29,000',
      'jobType': 'Full-time',
      'description':
          'Scale delivery rider and consumer mobile platforms with Flutter and native bridges.',
      'requirements': 'Flutter\nDart\nKotlin\nSwift\nREST APIs',
      'sourceUrl': 'https://careers.talabat.com/jobs/202',
      'source': 'indeed',
      'matchScore': 72,
      'isBookmarked': false,
      'createdAt': '2026-11-27T08:30:00.000Z',
      'updatedAt': '2026-11-27T08:30:00.000Z',
      '_count': {'applications': 0},
      'applications': <Map<String, dynamic>>[],
    },
    {
      'id': 'job-3',
      'userId': 'user-1',
      'title': 'Staff iOS & Rust Systems Engineer',
      'company': 'Acme Cloud',
      'location': 'Remote',
      'salary': 'AED 32,000 - 40,000',
      'jobType': 'Contract',
      'description':
          'Architect low-level networking SDKs in Rust with Swift/Objective-C bindings.',
      'requirements': 'Rust\nSwift\nC++\nWebRTC\ngRPC',
      'sourceUrl': 'https://acmecloud.example.com/jobs/303',
      'source': 'manual',
      'matchScore': 48,
      'isBookmarked': false,
      'createdAt': '2026-11-25T16:45:00.000Z',
      'updatedAt': '2026-11-25T16:45:00.000Z',
      '_count': {'applications': 0},
      'applications': <Map<String, dynamic>>[],
    },
    {
      'id': 'job-4',
      'userId': 'user-1',
      'title': 'Lead Flutter Architect',
      'company': 'Mamo Pay',
      'location': 'Dubai, UAE',
      'salary': 'AED 34,000 - 42,000',
      'jobType': 'Full-time',
      'description':
          'Own consumer payments mobile architecture, security hardening, and design system.',
      'requirements': 'Flutter\nDart\nRiverpod\nBiometrics\nCI/CD',
      'sourceUrl': 'https://mamopay.example.com/jobs/404',
      'source': 'naukrigulf',
      'matchScore': 84,
      'isBookmarked': true,
      'createdAt': '2026-11-26T12:00:00.000Z',
      'updatedAt': '2026-11-26T12:00:00.000Z',
      '_count': {'applications': 0},
      'applications': <Map<String, dynamic>>[],
    },
  ];

  static final Map<String, dynamic> jobDetail = {
    ...jobsList.first,
    'generatedContents': [
      {
        'id': 'gen-existing-1',
        'type': 'cover_letter',
        'content':
            'Dear Careem Hiring Team,\n\nI am excited to apply for the Senior Flutter Engineer role...',
        'createdAt': '2026-11-28T12:00:00.000Z',
      },
    ],
  };

  static const Map<String, dynamic> jobParseUrlSuccess = {
    'title': 'Principal Flutter Developer',
    'company': 'Noon',
    'location': 'Dubai, UAE',
    'description':
        'Lead checkout and marketplace performance initiatives in Flutter.',
    'requirements': 'Flutter\nDart\nBloc\nRiverpod\nPerformance Profiling',
    'salary': 'AED 32,000 - 38,000',
    'jobType': 'Full-time',
    'sourceUrl': 'https://jobs.noon.com/principal-flutter-developer',
  };

  static const Map<String, dynamic> aiJobSearchSuccess = {
    'query': 'Senior Flutter Engineer Dubai',
    'totalFound': 2,
    'jobs': [
      {
        'id': 'ai-job-1',
        'title': 'Senior Flutter Engineer',
        'company': 'Property Finder',
        'location': 'Dubai, UAE',
        'salary': 'AED 29,000 - 35,000',
        'jobType': 'Full-time',
        'description': 'Build interactive map and search experiences in Flutter.',
        'requirements': 'Flutter\nDart\nRiverpod\nMaps SDK',
        'sourceUrl': 'https://careers.propertyfinder.ae/jobs/11',
        'source': 'ai_search',
        'matchScore': 89,
        'isBookmarked': false,
        'createdAt': '2026-11-29T09:00:00.000Z',
      },
      {
        'id': 'ai-job-2',
        'title': 'Flutter Tech Lead',
        'company': 'Majid Al Futtaim',
        'location': 'Dubai, UAE',
        'salary': 'AED 35,000 - 42,000',
        'jobType': 'Full-time',
        'description': 'Guide omnichannel retail loyalty mobile apps.',
        'requirements': 'Flutter\nDart\nArchitecture\nCI/CD',
        'sourceUrl': 'https://careers.maf.ae/jobs/22',
        'source': 'ai_search',
        'matchScore': 83,
        'isBookmarked': false,
        'createdAt': '2026-11-29T09:05:00.000Z',
      },
    ],
  };

  static const Map<String, dynamic> jobsRadarSuccess = {
    'role': 'Senior Flutter Engineer',
    'location': 'Dubai, UAE',
    'skillsCount': 6,
    'message': 'Radar scanned 2 fresh opportunities matching your profile.',
    'jobs': [
      {
        'id': 'radar-job-1',
        'title': 'Senior Mobile Engineer (Flutter)',
        'company': 'Tabby',
        'location': 'Dubai, UAE',
        'salary': 'AED 31,000 - 37,000',
        'jobType': 'Full-time',
        'description': 'Build BNPL consumer checkout flows in Flutter.',
        'requirements': 'Flutter\nDart\nRiverpod\nGraphQL',
        'sourceUrl': 'https://tabby.ai/careers/flutter-1',
        'source': 'radar',
        'matchScore': 88,
        'isBookmarked': false,
        'createdAt': '2026-11-29T08:00:00.000Z',
      },
    ],
  };

  static const Map<String, dynamic> jobsMatchSuccess = {
    'searchTerms': [
      'Senior Flutter Engineer',
      'Mobile Architect Dart',
      'Lead Cross-Platform Engineer',
    ],
    'rolesSuggested': [
      'Senior Flutter Engineer',
      'Staff Mobile Engineer',
      'Mobile Platform Lead',
    ],
    'industryTips': [
      'Emphasize frame-time optimization and startup latency wins on GCC fintech roles.',
      'Highlight offline-first sync and automated widget/integration test suites.',
    ],
    'skillGaps': [
      'GraphQL',
      'Kotlin Multiplatform',
      'App Store Release Automation',
    ],
  };

  // ---------------------------------------------------------------------------
  // Applications (`GET /api/applications`, `POST /api/applications`)
  // ---------------------------------------------------------------------------

  static final List<Map<String, dynamic>> applicationsList = [
    {
      'id': 'app-1',
      'userId': 'user-1',
      'jobId': 'job-1',
      'status': 'interview',
      'notes': 'System design round scheduled with mobile lead.',
      'contactPerson': 'Sara Al Mansoori',
      'interviewDate': '2026-12-03T10:00:00.000Z',
      'appliedAt': '2026-11-28T11:00:00.000Z',
      'statusHistory': [
        {
          'from': null,
          'to': 'applied',
          'date': '2026-11-28T11:00:00.000Z',
        },
        {
          'from': 'applied',
          'to': 'interview',
          'date': '2026-11-29T09:00:00.000Z',
          'note': 'Recruiter confirmed technical panel',
        },
      ],
      'coverLetter': 'Dear Careem Hiring Team...',
      'resumeUpdates': null,
      'atsScore': 91,
      'createdAt': '2026-11-28T11:00:00.000Z',
      'job': jobsList[0],
    },
    {
      'id': 'app-2',
      'userId': 'user-1',
      'jobId': 'job-2',
      'status': 'applied',
      'notes': null,
      'contactPerson': null,
      'interviewDate': null,
      'appliedAt': '2026-11-27T09:15:00.000Z',
      'statusHistory': [
        {
          'from': null,
          'to': 'applied',
          'date': '2026-11-27T09:15:00.000Z',
        },
      ],
      'coverLetter': null,
      'resumeUpdates': null,
      'atsScore': 72,
      'createdAt': '2026-11-27T09:15:00.000Z',
      'job': jobsList[1],
    },
  ];

  static final Map<String, dynamic> applicationCreated = {
    'id': 'app-new-1',
    'userId': 'user-1',
    'jobId': 'job-4',
    'status': 'applied',
    'notes': null,
    'contactPerson': null,
    'interviewDate': null,
    'appliedAt': '2026-11-29T12:00:00.000Z',
    'statusHistory': [
      {
        'from': null,
        'to': 'applied',
        'date': '2026-11-29T12:00:00.000Z',
      },
    ],
    'coverLetter': null,
    'resumeUpdates': null,
    'atsScore': 84,
    'createdAt': '2026-11-29T12:00:00.000Z',
    'job': jobsList[3],
  };

  // ---------------------------------------------------------------------------
  // AI Generation (`POST /api/generate/*`)
  // ---------------------------------------------------------------------------

  static const Map<String, dynamic> _resumeUpdatesStructuredPayload = {
    'atsScoreForJob': 94,
    'missingSkills': ['GraphQL', 'Performance Profiling'],
    'summaryUpgrade': {
      'suggestedSummary':
          'Senior Flutter Engineer with 6+ years scaling fintech and super-app architectures using Dart, Riverpod, and GraphQL.',
      'reason': 'Aligns directly with Careem super-app scale and GraphQL stack.',
    },
    'bulletUpgrades': [
      {
        'section': 'Experience — Nimbus Tech',
        'original':
            'Led Flutter architecture migration and reduced startup time by 35%.',
        'updated':
            'Architected Riverpod & GraphQL Flutter migration across 12 modules, cutting cold-start latency by 35% for 500k+ MAU.',
        'reason': 'Adds explicit architecture scale and target job keywords.',
        'keywordsAdded': ['Riverpod', 'GraphQL', 'cold-start latency'],
      },
    ],
    'newPointsToAdd': [
      {
        'section': 'Experience — Nimbus Tech',
        'suggestedBullet':
            'Automated Flutter golden and widget regression suites in GitHub Actions CI/CD, reducing hotfix releases by 40%.',
        'targetedRequirement': 'CI/CD',
        'reason': 'Demonstrates CI/CD ownership required by the role.',
      },
    ],
    'suggestions': [
      {
        'section': 'Skills',
        'current': 'Flutter, Dart, Riverpod, REST APIs',
        'suggested': 'Flutter, Dart, Riverpod, GraphQL, REST APIs, CI/CD',
        'reason': 'Closes the GraphQL keyword gap for ATS matching.',
      },
    ],
  };

  static final Map<String, dynamic> resumeUpdatesResponse = {
    'id': 'gen-ru-1',
    'type': 'resume_updates',
    'content': jsonEncode(_resumeUpdatesStructuredPayload),
    'createdAt': '2026-11-29T12:15:00.000Z',
    ..._resumeUpdatesStructuredPayload,
  };

  static const Map<String, dynamic> coverLetterResponse = {
    'id': 'gen-cl-1',
    'type': 'cover_letter',
    'content':
        'Dear Careem Hiring Team,\n\nWith over six years building production Flutter applications and cutting cold-start latency by 35%, I am eager to contribute to Careem\'s mobile platform team.\n\nSincerely,\nAlex Mercer',
    'createdAt': '2026-11-29T12:20:00.000Z',
  };

  static const Map<String, dynamic> followupEmailResponse = {
    'id': 'gen-fe-1',
    'type': 'followup_email',
    'content':
        'Subject: Following up — Senior Flutter Engineer Application\n\nHi Sara,\n\nThank you again for speaking with me regarding the Senior Flutter Engineer role at Careem. I remain enthusiastic about bringing my Riverpod and performance engineering experience to your team.\n\nBest regards,\nAlex Mercer',
    'createdAt': '2026-11-29T12:25:00.000Z',
  };

  static const Map<String, dynamic> linkedinMessageResponse = {
    'id': 'gen-li-1',
    'type': 'linkedin_message',
    'content':
        'Hi Sara — I recently applied for the Senior Flutter Engineer role at Careem. Having led a 35% startup latency reduction in Flutter, I would love to connect and learn more about the mobile team.',
    'createdAt': '2026-11-29T12:30:00.000Z',
  };

  // ---------------------------------------------------------------------------
  // Error Payloads (Standard `apiError` & Raw `{ error }` Exceptions)
  // ---------------------------------------------------------------------------

  static const Map<String, dynamic> apiError401 = {
    'success': false,
    'error': {
      'code': 'UNAUTHORIZED',
      'message': 'Invalid email or password',
    },
  };

  static const Map<String, dynamic> apiError404 = {
    'success': false,
    'error': {
      'code': 'NOT_FOUND',
      'message': 'Requested resource was not found',
    },
  };

  static const Map<String, dynamic> apiError409 = {
    'success': false,
    'error': {
      'code': 'CONFLICT',
      'message': 'An account with this email already exists',
    },
  };

  static const Map<String, dynamic> apiError422 = {
    'success': false,
    'error': {
      'code': 'VALIDATION_ERROR',
      'message': 'URL must be a valid http:// or https:// URL',
      'details': [
        {
          'field': 'url',
          'message': 'URL must be a valid http:// or https:// URL',
        },
      ],
    },
  };

  static const Map<String, dynamic> apiError429 = {
    'success': false,
    'error': {
      'code': 'RATE_LIMITED',
      'message': 'Rate limit exceeded. Please wait before trying again.',
    },
  };

  static const Map<String, dynamic> rawError401 = {
    'error': 'Unauthorized',
  };

  static const Map<String, dynamic> rawError500 = {
    'error': 'Failed to fetch dashboard stats',
  };
}
