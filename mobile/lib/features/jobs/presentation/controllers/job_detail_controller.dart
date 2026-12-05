import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../ai_generator/data/models/generation_request_model.dart';
import '../../../profile/presentation/controllers/profile_controller.dart';
import '../../../resume/presentation/controllers/resume_controller.dart';
import '../../../tracker/data/models/job_model.dart';
import '../../data/jobs_repository.dart';
import '../../data/models/resume_updates_model.dart';
import 'jobs_controller.dart';

class JobDetailState {
  final bool isLoading;
  final String? loadError;
  final JobModel? job;
  final bool isApplied;
  final DateTime? appliedDate;
  final bool isMarkingApplied;
  final bool isBookmarkUpdating;
  final GenerationTone selectedTone;
  final String followupContext;
  final String linkedinType;
  final String? generatingTab;
  final String? actionError;
  final String? statusMessage;
  final ResumeUpdatesModel? resumeUpdates;
  final String coverLetter;
  final String followupEmail;
  final String linkedinMessage;
  final List<String> matchedSkills;
  final List<String> missingSkills;
  final Set<String> addedSkills;
  final Set<String> addingSkills;
  final int generationRevision;

  const JobDetailState({
    this.isLoading = true,
    this.loadError,
    this.job,
    this.isApplied = false,
    this.appliedDate,
    this.isMarkingApplied = false,
    this.isBookmarkUpdating = false,
    this.selectedTone = GenerationTone.professional,
    this.followupContext = 'post_interview',
    this.linkedinType = 'connection_request',
    this.generatingTab,
    this.actionError,
    this.statusMessage,
    this.resumeUpdates,
    this.coverLetter = '',
    this.followupEmail = '',
    this.linkedinMessage = '',
    this.matchedSkills = const [],
    this.missingSkills = const [],
    this.addedSkills = const {},
    this.addingSkills = const {},
    this.generationRevision = 0,
  });

  bool get isGenerating => generatingTab != null;

  static const _sentinel = Object();

  JobDetailState copyWith({
    bool? isLoading,
    Object? loadError = _sentinel,
    Object? job = _sentinel,
    bool? isApplied,
    Object? appliedDate = _sentinel,
    bool? isMarkingApplied,
    bool? isBookmarkUpdating,
    GenerationTone? selectedTone,
    String? followupContext,
    String? linkedinType,
    Object? generatingTab = _sentinel,
    Object? actionError = _sentinel,
    Object? statusMessage = _sentinel,
    Object? resumeUpdates = _sentinel,
    String? coverLetter,
    String? followupEmail,
    String? linkedinMessage,
    List<String>? matchedSkills,
    List<String>? missingSkills,
    Set<String>? addedSkills,
    Set<String>? addingSkills,
    int? generationRevision,
  }) {
    return JobDetailState(
      isLoading: isLoading ?? this.isLoading,
      loadError: identical(loadError, _sentinel)
          ? this.loadError
          : loadError as String?,
      job: identical(job, _sentinel) ? this.job : job as JobModel?,
      isApplied: isApplied ?? this.isApplied,
      appliedDate: identical(appliedDate, _sentinel)
          ? this.appliedDate
          : appliedDate as DateTime?,
      isMarkingApplied: isMarkingApplied ?? this.isMarkingApplied,
      isBookmarkUpdating: isBookmarkUpdating ?? this.isBookmarkUpdating,
      selectedTone: selectedTone ?? this.selectedTone,
      followupContext: followupContext ?? this.followupContext,
      linkedinType: linkedinType ?? this.linkedinType,
      generatingTab: identical(generatingTab, _sentinel)
          ? this.generatingTab
          : generatingTab as String?,
      actionError: identical(actionError, _sentinel)
          ? this.actionError
          : actionError as String?,
      statusMessage: identical(statusMessage, _sentinel)
          ? this.statusMessage
          : statusMessage as String?,
      resumeUpdates: identical(resumeUpdates, _sentinel)
          ? this.resumeUpdates
          : resumeUpdates as ResumeUpdatesModel?,
      coverLetter: coverLetter ?? this.coverLetter,
      followupEmail: followupEmail ?? this.followupEmail,
      linkedinMessage: linkedinMessage ?? this.linkedinMessage,
      matchedSkills: matchedSkills ?? this.matchedSkills,
      missingSkills: missingSkills ?? this.missingSkills,
      addedSkills: addedSkills ?? this.addedSkills,
      addingSkills: addingSkills ?? this.addingSkills,
      generationRevision: generationRevision ?? this.generationRevision,
    );
  }
}

final jobDetailControllerProvider = StateNotifierProvider.autoDispose
    .family<JobDetailController, JobDetailState, String>((ref, jobId) {
  final repository = ref.watch(jobsRepositoryProvider);
  return JobDetailController(
    jobId: jobId,
    jobsRepository: repository,
    ref: ref,
  )..load();
});

class JobDetailController extends StateNotifier<JobDetailState> {
  final String jobId;
  final JobsRepository _jobsRepository;
  final Ref _ref;

  List<String> _cachedProfileSkills = const [];

  JobDetailController({
    required this.jobId,
    required JobsRepository jobsRepository,
    required Ref ref,
  })  : _jobsRepository = jobsRepository,
        _ref = ref,
        super(const JobDetailState());

  static const List<String> _commonTechKeywords = [
    'Flutter',
    'Dart',
    'Riverpod',
    'Bloc',
    'Swift',
    'Kotlin',
    'React Native',
    'React',
    'Next.js',
    'TypeScript',
    'JavaScript',
    'Python',
    'Java',
    'Go',
    'Rust',
    'Node.js',
    'AWS',
    'Azure',
    'GCP',
    'Docker',
    'Kubernetes',
    'CI/CD',
    'Terraform',
    'PostgreSQL',
    'MongoDB',
    'Redis',
    'GraphQL',
    'REST API',
    'Microservices',
    'Git',
    'Agile',
    'Scrum',
    'Machine Learning',
    'AI',
  ];

  static const Set<String> _appliedStatuses = {
    'applied',
    'phone_screen',
    'screening',
    'review',
    'interview',
    'interviewing',
    'tech_screen',
    'offer',
    'offered',
    'accepted',
  };

  GenerationTone _parseTone(String? raw) {
    switch (raw?.toLowerCase().trim()) {
      case 'confident':
        return GenerationTone.confident;
      case 'conversational':
        return GenerationTone.conversational;
      case 'humble':
        return GenerationTone.humble;
      case 'professional':
      default:
        return GenerationTone.professional;
    }
  }

  List<String> _readProviderSkills() {
    try {
      final pSkills = _ref.read(profileControllerProvider).profile?.skills;
      if (pSkills != null && pSkills.isNotEmpty) return pSkills;
    } catch (_) {}
    try {
      final rSkills = _ref.read(resumeControllerProvider).profile?.skills;
      if (rSkills != null && rSkills.isNotEmpty) return rSkills;
    } catch (_) {}
    return const [];
  }

  void _refreshSharedProfileControllers() {
    try {
      _ref.read(profileControllerProvider.notifier).load();
    } catch (_) {}
    try {
      _ref.read(resumeControllerProvider.notifier).loadProfile();
    } catch (_) {}
  }

  void _syncDirectoryJob(JobModel updated) {
    try {
      _ref.read(jobsControllerProvider.notifier).syncJob(updated);
    } catch (_) {}
  }

  ({List<String> matched, List<String> missing}) _computeSkillMatch(
    JobModel job,
    List<String> candidateSkills,
    ResumeUpdatesModel? updates,
  ) {
    final corpus =
        '${job.title} ${job.company ?? ''} ${job.description ?? ''} ${job.requirements ?? ''} ${job.skills.join(' ')}'
            .toLowerCase();

    final normalizedCandidate = <String>[];
    final candidateLower = <String>{};
    for (final skill in [...candidateSkills, ...state.addedSkills]) {
      final trimmed = skill.trim();
      if (trimmed.isEmpty) continue;
      if (candidateLower.add(trimmed.toLowerCase())) {
        normalizedCandidate.add(trimmed);
      }
    }

    bool matchesCorpus(String skill) {
      final lower = skill.toLowerCase();
      if (lower.length <= 2) {
        return RegExp(r'\b' + RegExp.escape(lower) + r'\b').hasMatch(corpus);
      }
      return corpus.contains(lower);
    }

    final addedLower =
        state.addedSkills.map((s) => s.trim().toLowerCase()).toSet();
    final matched = <String>[];
    for (final skill in normalizedCandidate) {
      if (matchesCorpus(skill) || addedLower.contains(skill.toLowerCase())) {
        matched.add(skill);
      }
    }

    final missing = <String>[];
    final missingLower = <String>{};
    void tryAddMissing(String candidate) {
      final trimmed = candidate.trim();
      if (trimmed.isEmpty) return;
      final lower = trimmed.toLowerCase();
      if (candidateLower.contains(lower)) return;
      if (missingLower.add(lower)) {
        missing.add(trimmed);
      }
    }

    if (updates != null) {
      for (final s in updates.missingSkills) {
        tryAddMissing(s);
      }
    }
    for (final s in job.skills) {
      tryAddMissing(s);
    }
    for (final keyword in _commonTechKeywords) {
      if (matchesCorpus(keyword)) {
        tryAddMissing(keyword);
      }
    }

    return (matched: matched, missing: missing);
  }

  Future<void> load() async {
    state = state.copyWith(isLoading: true, loadError: null);

    final jobFuture = _jobsRepository.getJobDetail(jobId);
    final profileFuture = _jobsRepository.getProfileRaw();

    final jobRes = await jobFuture;
    final profileRes = await profileFuture;

    if (!mounted) return;

    GenerationTone tone = state.selectedTone;
    List<String> rawSkills = _readProviderSkills();

    if (profileRes.success && profileRes.data != null) {
      final raw = profileRes.data!;
      if (raw['skills'] is List) {
        final parsed = (raw['skills'] as List)
            .map((e) => e.toString().trim())
            .where((e) => e.isNotEmpty)
            .toList();
        if (parsed.isNotEmpty) rawSkills = parsed;
      }
      final prefs = raw['preferences'];
      if (prefs is Map && prefs['preferredTone'] is String) {
        tone = _parseTone(prefs['preferredTone'] as String);
      }
    }
    _cachedProfileSkills = rawSkills;

    if (!jobRes.success || jobRes.data == null) {
      state = state.copyWith(
        isLoading: false,
        loadError: jobRes.error ?? 'Failed to load job details',
        selectedTone: tone,
      );
      return;
    }

    final job = jobRes.data!;
    final isApplied = job.isApplied;
    DateTime? appliedDate;
    String? appCoverLetter;
    dynamic appResumeUpdates;

    if (job.applications.isNotEmpty) {
      Map<String, dynamic> primaryApp = job.applications.first;
      for (final app in job.applications) {
        final status = app['status']?.toString().toLowerCase().trim() ?? '';
        if (_appliedStatuses.contains(status)) {
          primaryApp = app;
          break;
        }
      }
      final rawDate = primaryApp['appliedAt'] ?? primaryApp['createdAt'];
      if (rawDate is String) {
        appliedDate = DateTime.tryParse(rawDate);
      }
      for (final app in [primaryApp, ...job.applications]) {
        final rawCl = app['coverLetter']?.toString();
        if (appCoverLetter == null &&
            rawCl != null &&
            rawCl.trim().isNotEmpty) {
          appCoverLetter = rawCl;
        }
        appResumeUpdates ??= app['resumeUpdates'];
      }
    }

    ResumeUpdatesModel? resumeUpdates;
    var coverLetter = '';
    var followupEmail = '';
    var linkedinMessage = '';

    for (final item in job.generatedContents) {
      final type = item['type']?.toString() ?? '';
      final content = item['content'];
      final contentStr = content?.toString() ?? '';
      if (contentStr.trim().isEmpty && content is! Map) continue;

      switch (type) {
        case 'resume_updates':
          resumeUpdates ??= ResumeUpdatesModel.tryParse(content);
          break;
        case 'cover_letter':
          if (coverLetter.isEmpty) coverLetter = contentStr;
          break;
        case 'followup_email':
          if (followupEmail.isEmpty) followupEmail = contentStr;
          break;
        case 'linkedin_message':
          if (linkedinMessage.isEmpty) linkedinMessage = contentStr;
          break;
      }
    }

    if (coverLetter.isEmpty && appCoverLetter != null) {
      coverLetter = appCoverLetter;
    }
    resumeUpdates ??= ResumeUpdatesModel.tryParse(appResumeUpdates);

    final match = _computeSkillMatch(job, _cachedProfileSkills, resumeUpdates);

    state = state.copyWith(
      isLoading: false,
      loadError: null,
      job: job,
      isApplied: isApplied,
      appliedDate: appliedDate,
      selectedTone: tone,
      resumeUpdates: resumeUpdates,
      coverLetter: coverLetter,
      followupEmail: followupEmail,
      linkedinMessage: linkedinMessage,
      matchedSkills: match.matched,
      missingSkills: match.missing,
      generationRevision: state.generationRevision + 1,
    );
  }

  Future<bool> toggleBookmark() async {
    final currentJob = state.job;
    if (currentJob == null || state.isBookmarkUpdating) return false;

    final prevBookmarked = currentJob.isBookmarked;
    final nextBookmarked = !prevBookmarked;
    final optimisticJob = currentJob.copyWith(isBookmarked: nextBookmarked);

    state = state.copyWith(
      job: optimisticJob,
      isBookmarkUpdating: true,
      actionError: null,
    );
    _syncDirectoryJob(optimisticJob);

    final res = await _jobsRepository.toggleBookmark(jobId, nextBookmarked);
    if (!mounted) return res.success;

    if (!res.success) {
      final revertedJob = (state.job ?? currentJob).copyWith(
        isBookmarked: prevBookmarked,
      );
      state = state.copyWith(
        job: revertedJob,
        isBookmarkUpdating: false,
        actionError: res.error ?? 'Could not update bookmark',
      );
      _syncDirectoryJob(revertedJob);
      return false;
    }

    state = state.copyWith(
      isBookmarkUpdating: false,
      statusMessage:
          nextBookmarked ? 'Job bookmarked' : 'Removed from bookmarks',
    );
    return true;
  }

  Future<bool> markApplied() async {
    if (state.isApplied || state.isMarkingApplied) return false;

    final prevApplied = state.isApplied;
    final prevDate = state.appliedDate;
    final now = DateTime.now();

    state = state.copyWith(
      isApplied: true,
      appliedDate: now,
      isMarkingApplied: true,
      actionError: null,
    );

    final res = await _jobsRepository.markApplied(jobId, status: 'applied');
    if (!mounted) return res.success;

    if (!res.success) {
      state = state.copyWith(
        isApplied: prevApplied,
        appliedDate: prevDate,
        isMarkingApplied: false,
        actionError: res.error ?? 'Could not mark job as applied',
      );
      return false;
    }

    final currentJob = state.job;
    if (currentJob != null) {
      final serverId =
          res.data?['id']?.toString() ?? 'app-${now.millisecondsSinceEpoch}';
      final serverApp = <String, dynamic>{
        'id': serverId,
        'status': res.data?['status']?.toString() ?? 'applied',
        'appliedAt':
            res.data?['appliedAt']?.toString() ?? now.toIso8601String(),
      };
      final cleanedApps = currentJob.applications.where((a) {
        final id = a['id']?.toString();
        final status = a['status']?.toString().toLowerCase().trim() ?? '';
        if (serverId.isNotEmpty && id == serverId) return false;
        if (status == 'wishlist') return false;
        return true;
      }).toList();
      final replacedExisting =
          cleanedApps.length < currentJob.applications.length;
      final nextApps = [serverApp, ...cleanedApps];
      final nextCount = replacedExisting
          ? (currentJob.applicationsCount > nextApps.length
              ? currentJob.applicationsCount
              : nextApps.length)
          : (currentJob.applicationsCount + 1);

      final updatedJob = currentJob.copyWith(
        applications: nextApps,
        applicationsCount: nextCount,
      );
      _syncDirectoryJob(updatedJob);
      state = state.copyWith(job: updatedJob);
    }

    state = state.copyWith(
      isMarkingApplied: false,
      statusMessage: 'Marked as Applied! Added to Tracker.',
    );
    return true;
  }

  Future<bool> generateResumeUpdates() async {
    if (state.isGenerating) return false;
    state = state.copyWith(
      generatingTab: 'resume_updates',
      actionError: null,
      statusMessage: null,
    );

    final res = await _jobsRepository.generateResumeUpdates(
      jobId,
      tone: state.selectedTone.name,
    );
    if (!mounted) return res.success;

    if (res.success && res.data != null) {
      final updates = res.data!;
      final job = state.job;
      final match = job != null
          ? _computeSkillMatch(job, _cachedProfileSkills, updates)
          : (matched: state.matchedSkills, missing: state.missingSkills);
      state = state.copyWith(
        generatingTab: null,
        resumeUpdates: updates,
        matchedSkills: match.matched,
        missingSkills: match.missing,
        generationRevision: state.generationRevision + 1,
        statusMessage: 'Tailored resume suggestions ready',
      );
      return true;
    } else {
      state = state.copyWith(
        generatingTab: null,
        actionError: res.error ?? 'Failed to generate resume updates',
      );
      return false;
    }
  }

  Future<bool> generateCoverLetter() async {
    if (state.isGenerating) return false;
    state = state.copyWith(
      generatingTab: 'cover_letter',
      actionError: null,
      statusMessage: null,
    );

    final res = await _jobsRepository.generateCoverLetter(
      jobId,
      tone: state.selectedTone.name,
    );
    if (!mounted) return res.success;

    if (res.success && res.data != null) {
      state = state.copyWith(
        generatingTab: null,
        coverLetter: res.data!,
        generationRevision: state.generationRevision + 1,
        statusMessage: 'Cover letter generated',
      );
      return true;
    } else {
      state = state.copyWith(
        generatingTab: null,
        actionError: res.error ?? 'Failed to generate cover letter',
      );
      return false;
    }
  }

  Future<bool> generateFollowupEmail() async {
    if (state.isGenerating) return false;
    state = state.copyWith(
      generatingTab: 'followup',
      actionError: null,
      statusMessage: null,
    );

    final res = await _jobsRepository.generateFollowupEmail(
      jobId,
      context: state.followupContext,
      tone: state.selectedTone.name,
    );
    if (!mounted) return res.success;

    if (res.success && res.data != null) {
      state = state.copyWith(
        generatingTab: null,
        followupEmail: res.data!,
        generationRevision: state.generationRevision + 1,
        statusMessage: 'Follow-up email generated',
      );
      return true;
    } else {
      state = state.copyWith(
        generatingTab: null,
        actionError: res.error ?? 'Failed to generate follow-up email',
      );
      return false;
    }
  }

  Future<bool> generateLinkedinMessage() async {
    if (state.isGenerating) return false;
    state = state.copyWith(
      generatingTab: 'linkedin',
      actionError: null,
      statusMessage: null,
    );

    final res = await _jobsRepository.generateLinkedinMessage(
      jobId,
      messageType: state.linkedinType,
      tone: state.selectedTone.name,
    );
    if (!mounted) return res.success;

    if (res.success && res.data != null) {
      state = state.copyWith(
        generatingTab: null,
        linkedinMessage: res.data!,
        generationRevision: state.generationRevision + 1,
        statusMessage: 'LinkedIn message generated',
      );
      return true;
    } else {
      state = state.copyWith(
        generatingTab: null,
        actionError: res.error ?? 'Failed to generate LinkedIn message',
      );
      return false;
    }
  }

  Future<void> setTone(GenerationTone tone) async {
    if (state.selectedTone == tone) return;
    state = state.copyWith(selectedTone: tone);
    final res = await _jobsRepository.updatePreferredTone(tone.name);
    if (mounted && res.success) {
      _refreshSharedProfileControllers();
    }
  }

  void setFollowupContext(String context) {
    state = state.copyWith(followupContext: context);
  }

  void setLinkedinType(String type) {
    state = state.copyWith(linkedinType: type);
  }

  void updateCoverLetterDraft(String text) {
    state = state.copyWith(coverLetter: text);
  }

  void updateFollowupEmailDraft(String text) {
    state = state.copyWith(followupEmail: text);
  }

  void updateLinkedinMessageDraft(String text) {
    state = state.copyWith(linkedinMessage: text);
  }

  void updateSummaryUpgradeDraft(String text) {
    final current = state.resumeUpdates;
    if (current == null || current.summaryUpgrade == null) return;
    state = state.copyWith(
      resumeUpdates: current.copyWith(
        summaryUpgrade: current.summaryUpgrade!.copyWith(
          suggestedSummary: text,
        ),
      ),
    );
  }

  void updateBulletUpgradeDraft(int index, String updatedText) {
    final current = state.resumeUpdates;
    if (current == null ||
        index < 0 ||
        index >= current.bulletUpgrades.length) {
      return;
    }
    final nextBullets = List<BulletUpgrade>.from(current.bulletUpgrades);
    nextBullets[index] = nextBullets[index].copyWith(updated: updatedText);
    state = state.copyWith(
      resumeUpdates: current.copyWith(bulletUpgrades: nextBullets),
    );
  }

  Future<bool> addSkillToProfile(String skill) async {
    final trimmed = skill.trim();
    if (trimmed.isEmpty) return false;

    final lower = trimmed.toLowerCase();
    if (state.addedSkills.any((s) => s.toLowerCase() == lower) ||
        state.addingSkills.any((s) => s.toLowerCase() == lower)) {
      return false;
    }

    state = state.copyWith(
      addingSkills: {...state.addingSkills, trimmed},
      actionError: null,
    );

    final res = await _jobsRepository.addSkillToProfile(trimmed);
    if (!mounted) return res.success;

    final nextAdding = {...state.addingSkills}..remove(trimmed);
    if (!res.success) {
      state = state.copyWith(
        addingSkills: nextAdding,
        actionError: res.error ?? 'Failed to add skill to profile',
      );
      return false;
    }

    if (res.data != null && res.data!.isNotEmpty) {
      _cachedProfileSkills = res.data!;
    } else {
      _cachedProfileSkills = [..._cachedProfileSkills, trimmed];
    }

    final nextAdded = {...state.addedSkills, trimmed};
    final nextMissing = state.missingSkills
        .where((s) => s.toLowerCase() != lower)
        .toList();
    final nextMatched = state.matchedSkills.any((s) => s.toLowerCase() == lower)
        ? state.matchedSkills
        : [...state.matchedSkills, trimmed];

    state = state.copyWith(
      addingSkills: nextAdding,
      addedSkills: nextAdded,
      missingSkills: nextMissing,
      matchedSkills: nextMatched,
      statusMessage: 'Added "$trimmed" to your profile skills',
    );

    _refreshSharedProfileControllers();
    return true;
  }

  void clearMessages() {
    state = state.copyWith(actionError: null, statusMessage: null);
  }
}
