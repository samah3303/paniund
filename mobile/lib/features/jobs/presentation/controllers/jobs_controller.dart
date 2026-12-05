import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../tracker/data/models/job_model.dart';
import '../../data/jobs_repository.dart';
import '../../data/models/ai_job_search_result.dart';

enum JobFilter { all, bookmarked, highMatch, midMatch, lowMatch }

enum JobSort { match, date, company }

class JobsState {
  final bool isLoading;
  final bool isMutating;
  final bool isParsingUrl;
  final bool isAiSearching;
  final String? errorMessage;
  final String searchQuery;
  final String debouncedQuery;
  final JobFilter filter;
  final JobSort sortBy;
  final List<JobModel> jobs;
  final List<AiJobSearchResult> aiResults;
  final Set<int> savingAiIndices;
  final Map<int, String> savedAiJobIds;
  final bool hasSearchedAi;
  final String? aiSearchError;
  final String? radarRole;
  final String? radarLocation;
  final String? radarMessage;

  const JobsState({
    this.isLoading = false,
    this.isMutating = false,
    this.isParsingUrl = false,
    this.isAiSearching = false,
    this.errorMessage,
    this.searchQuery = '',
    this.debouncedQuery = '',
    this.filter = JobFilter.all,
    this.sortBy = JobSort.match,
    this.jobs = const [],
    this.aiResults = const [],
    this.savingAiIndices = const {},
    this.savedAiJobIds = const {},
    this.hasSearchedAi = false,
    this.aiSearchError,
    this.radarRole,
    this.radarLocation,
    this.radarMessage,
  });

  Map<JobFilter, int> get filterCounts => {
        JobFilter.all: jobs.length,
        JobFilter.bookmarked: jobs.where((j) => j.isBookmarked).length,
        JobFilter.highMatch:
            jobs.where((j) => (j.matchScore ?? -1) >= 80).length,
        JobFilter.midMatch: jobs
            .where(
              (j) =>
                  j.matchScore != null &&
                  j.matchScore! >= 60 &&
                  j.matchScore! < 80,
            )
            .length,
        JobFilter.lowMatch:
            jobs.where((j) => j.matchScore == null || j.matchScore! < 60).length,
      };

  List<JobModel> get filteredJobs {
    final query = debouncedQuery.trim().toLowerCase();

    final list = jobs.where((job) {
      if (query.isNotEmpty) {
        final haystack =
            '${job.title} ${job.company ?? ''} ${job.location ?? ''}'
                .toLowerCase();
        if (!haystack.contains(query)) return false;
      }

      switch (filter) {
        case JobFilter.all:
          return true;
        case JobFilter.bookmarked:
          return job.isBookmarked;
        case JobFilter.highMatch:
          return (job.matchScore ?? -1) >= 80;
        case JobFilter.midMatch:
          return job.matchScore != null &&
              job.matchScore! >= 60 &&
              job.matchScore! < 80;
        case JobFilter.lowMatch:
          return job.matchScore == null || job.matchScore! < 60;
      }
    }).toList();

    list.sort((a, b) {
      switch (sortBy) {
        case JobSort.match:
          final cmp = (b.matchScore ?? -1).compareTo(a.matchScore ?? -1);
          if (cmp != 0) return cmp;
          final aDate = a.createdAt ?? DateTime.fromMillisecondsSinceEpoch(0);
          final bDate = b.createdAt ?? DateTime.fromMillisecondsSinceEpoch(0);
          return bDate.compareTo(aDate);
        case JobSort.date:
          final aDate = a.createdAt ?? DateTime.fromMillisecondsSinceEpoch(0);
          final bDate = b.createdAt ?? DateTime.fromMillisecondsSinceEpoch(0);
          return bDate.compareTo(aDate);
        case JobSort.company:
          final aCo = (a.company ?? '\uffff').toLowerCase();
          final bCo = (b.company ?? '\uffff').toLowerCase();
          return aCo.compareTo(bCo);
      }
    });

    return list;
  }

  static const _sentinel = Object();

  JobsState copyWith({
    bool? isLoading,
    bool? isMutating,
    bool? isParsingUrl,
    bool? isAiSearching,
    Object? errorMessage = _sentinel,
    String? searchQuery,
    String? debouncedQuery,
    JobFilter? filter,
    JobSort? sortBy,
    List<JobModel>? jobs,
    List<AiJobSearchResult>? aiResults,
    Set<int>? savingAiIndices,
    Map<int, String>? savedAiJobIds,
    bool? hasSearchedAi,
    Object? aiSearchError = _sentinel,
    Object? radarRole = _sentinel,
    Object? radarLocation = _sentinel,
    Object? radarMessage = _sentinel,
  }) {
    return JobsState(
      isLoading: isLoading ?? this.isLoading,
      isMutating: isMutating ?? this.isMutating,
      isParsingUrl: isParsingUrl ?? this.isParsingUrl,
      isAiSearching: isAiSearching ?? this.isAiSearching,
      errorMessage: identical(errorMessage, _sentinel)
          ? this.errorMessage
          : errorMessage as String?,
      searchQuery: searchQuery ?? this.searchQuery,
      debouncedQuery: debouncedQuery ?? this.debouncedQuery,
      filter: filter ?? this.filter,
      sortBy: sortBy ?? this.sortBy,
      jobs: jobs ?? this.jobs,
      aiResults: aiResults ?? this.aiResults,
      savingAiIndices: savingAiIndices ?? this.savingAiIndices,
      savedAiJobIds: savedAiJobIds ?? this.savedAiJobIds,
      hasSearchedAi: hasSearchedAi ?? this.hasSearchedAi,
      aiSearchError: identical(aiSearchError, _sentinel)
          ? this.aiSearchError
          : aiSearchError as String?,
      radarRole: identical(radarRole, _sentinel)
          ? this.radarRole
          : radarRole as String?,
      radarLocation: identical(radarLocation, _sentinel)
          ? this.radarLocation
          : radarLocation as String?,
      radarMessage: identical(radarMessage, _sentinel)
          ? this.radarMessage
          : radarMessage as String?,
    );
  }
}

final jobsControllerProvider =
    StateNotifierProvider<JobsController, JobsState>((ref) {
  final repository = ref.watch(jobsRepositoryProvider);
  return JobsController(repository: repository)..loadJobs();
});

class JobsController extends StateNotifier<JobsState> {
  final JobsRepository _repository;
  Timer? _searchDebounce;

  JobsController({required JobsRepository repository})
      : _repository = repository,
        super(const JobsState());

  @override
  void dispose() {
    _searchDebounce?.cancel();
    super.dispose();
  }

  void setSearchQuery(String query) {
    state = state.copyWith(searchQuery: query);
    _searchDebounce?.cancel();
    _searchDebounce = Timer(const Duration(milliseconds: 250), () {
      if (mounted) {
        state = state.copyWith(debouncedQuery: query);
      }
    });
  }

  void clearFilters() {
    _searchDebounce?.cancel();
    state = state.copyWith(
      filter: JobFilter.all,
      searchQuery: '',
      debouncedQuery: '',
    );
  }

  void setFilter(JobFilter filter) {
    state = state.copyWith(filter: filter);
  }

  void setSort(JobSort sort) {
    state = state.copyWith(sortBy: sort);
  }

  Future<void> loadJobs({bool? bookmarked}) async {
    state = state.copyWith(isLoading: true, errorMessage: null);
    final res = await _repository.getJobs(bookmarked: bookmarked);
    if (!mounted) return;
    if (res.success && res.data != null) {
      state = state.copyWith(
        isLoading: false,
        jobs: res.data!,
        errorMessage: null,
      );
    } else {
      state = state.copyWith(
        isLoading: false,
        errorMessage: res.error ?? 'Failed to load jobs',
      );
    }
  }

  void syncJob(JobModel updated) {
    final index = state.jobs.indexWhere((j) => j.id == updated.id);
    if (index == -1) return;
    final next = List<JobModel>.from(state.jobs);
    next[index] = updated;
    state = state.copyWith(jobs: next);
  }

  Future<bool> toggleBookmark(String jobId) async {
    final index = state.jobs.indexWhere((j) => j.id == jobId);
    if (index == -1) return false;

    final target = state.jobs[index];
    final previousBookmarked = target.isBookmarked;
    final nextBookmarked = !previousBookmarked;

    final optimistic = List<JobModel>.from(state.jobs);
    optimistic[index] = target.copyWith(isBookmarked: nextBookmarked);
    state = state.copyWith(jobs: optimistic, errorMessage: null);

    final res = await _repository.toggleBookmark(jobId, nextBookmarked);
    if (!mounted) return res.success;

    if (!res.success) {
      final currentIdx = state.jobs.indexWhere((j) => j.id == jobId);
      if (currentIdx != -1) {
        final reverted = List<JobModel>.from(state.jobs);
        reverted[currentIdx] = reverted[currentIdx].copyWith(
          isBookmarked: previousBookmarked,
        );
        state = state.copyWith(
          jobs: reverted,
          errorMessage: res.error ?? 'Failed to update bookmark',
        );
      } else {
        state = state.copyWith(
          errorMessage: res.error ?? 'Failed to update bookmark',
        );
      }
      return false;
    }
    return true;
  }

  Future<bool> markApplied(String jobId) async {
    final index = state.jobs.indexWhere((j) => j.id == jobId);
    if (index == -1) return false;

    final target = state.jobs[index];
    final prevApplications = target.applications;
    final prevCount = target.applicationsCount;
    final tempId = 'temp-${DateTime.now().millisecondsSinceEpoch}';
    final tempApp = <String, dynamic>{
      'id': tempId,
      'status': 'applied',
      'appliedAt': DateTime.now().toIso8601String(),
    };

    final withoutWishlist = target.applications.where((a) {
      final s = a['status']?.toString().toLowerCase().trim() ?? '';
      return s != 'wishlist';
    }).toList();
    final replacedWishlist = withoutWishlist.length < target.applications.length;
    final optimisticApps = [tempApp, ...withoutWishlist];
    final optimisticCount = replacedWishlist
        ? (target.applicationsCount > optimisticApps.length
            ? target.applicationsCount
            : optimisticApps.length)
        : (target.applicationsCount + 1);

    final optimistic = List<JobModel>.from(state.jobs);
    optimistic[index] = target.copyWith(
      applications: optimisticApps,
      applicationsCount: optimisticCount,
    );
    state = state.copyWith(jobs: optimistic, errorMessage: null);

    final res = await _repository.markApplied(jobId, status: 'applied');
    if (!mounted) return res.success;

    if (!res.success) {
      final currentIdx = state.jobs.indexWhere((j) => j.id == jobId);
      if (currentIdx != -1) {
        final reverted = List<JobModel>.from(state.jobs);
        reverted[currentIdx] = reverted[currentIdx].copyWith(
          applications: prevApplications,
          applicationsCount: prevCount,
        );
        state = state.copyWith(
          jobs: reverted,
          errorMessage: res.error ?? 'Failed to mark job as applied',
        );
      } else {
        state = state.copyWith(
          errorMessage: res.error ?? 'Failed to mark job as applied',
        );
      }
      return false;
    }

    if (res.data != null && res.data!.isNotEmpty) {
      final serverId = res.data!['id']?.toString() ?? tempId;
      final serverApp = <String, dynamic>{
        'id': serverId,
        'status': res.data!['status']?.toString() ?? 'applied',
        'appliedAt':
            res.data!['appliedAt']?.toString() ?? tempApp['appliedAt'],
      };
      final currentIdx = state.jobs.indexWhere((j) => j.id == jobId);
      if (currentIdx != -1) {
        final synced = List<JobModel>.from(state.jobs);
        final current = synced[currentIdx];
        final cleanedApps = current.applications.where((a) {
          final id = a['id']?.toString();
          final s = a['status']?.toString().toLowerCase().trim() ?? '';
          if (id == tempId) return false;
          if (serverId.isNotEmpty && id == serverId) return false;
          if (s == 'wishlist') return false;
          return true;
        }).toList();
        final nextApps = [serverApp, ...cleanedApps];
        final nextCount = current.applicationsCount > nextApps.length
            ? current.applicationsCount
            : nextApps.length;
        synced[currentIdx] = current.copyWith(
          applications: nextApps,
          applicationsCount: nextCount,
        );
        state = state.copyWith(jobs: synced);
      }
    }
    return true;
  }

  Future<bool> deleteJob(String jobId) async {
    final index = state.jobs.indexWhere((j) => j.id == jobId);
    if (index == -1) return false;

    final deletedJob = state.jobs[index];
    state = state.copyWith(
      jobs: state.jobs.where((j) => j.id != jobId).toList(),
      errorMessage: null,
    );

    final res = await _repository.deleteJob(jobId);
    if (!mounted) return res.success;

    if (!res.success) {
      final restored = List<JobModel>.from(state.jobs);
      if (!restored.any((j) => j.id == jobId)) {
        final insertAt = index.clamp(0, restored.length);
        restored.insert(insertAt, deletedJob);
      }
      state = state.copyWith(
        jobs: restored,
        errorMessage: res.error ?? 'Failed to delete job',
      );
      return false;
    }
    return true;
  }

  Future<JobModel?> createJob({
    required String title,
    String? company,
    String? location,
    String? salary,
    String? jobType,
    String? description,
    String? requirements,
    String? sourceUrl,
    String source = 'manual',
    int? matchScore,
  }) async {
    state = state.copyWith(isMutating: true, errorMessage: null);
    final res = await _repository.createJob(
      title: title,
      company: company,
      location: location,
      salary: salary,
      jobType: jobType,
      description: description,
      requirements: requirements,
      sourceUrl: sourceUrl,
      source: source,
      matchScore: matchScore,
    );
    if (!mounted) return res.data;

    if (res.success && res.data != null) {
      final created = res.data!;
      final deduped = state.jobs.where((j) => j.id != created.id).toList();
      state = state.copyWith(
        isMutating: false,
        jobs: [created, ...deduped],
      );
      return created;
    } else {
      state = state.copyWith(
        isMutating: false,
        errorMessage: res.error ?? 'Failed to save job',
      );
      return null;
    }
  }

  Future<Map<String, dynamic>?> parseUrl(String url) async {
    state = state.copyWith(isParsingUrl: true, errorMessage: null);
    final res = await _repository.parseJobUrl(url);
    if (!mounted) return res.data;

    if (res.success && res.data != null) {
      state = state.copyWith(isParsingUrl: false);
      return res.data;
    } else {
      state = state.copyWith(
        isParsingUrl: false,
        errorMessage: res.error ?? 'Could not extract job details from URL',
      );
      return null;
    }
  }

  Future<bool> runAiSearch({String? prompt, String? location}) async {
    state = state.copyWith(
      isAiSearching: true,
      aiSearchError: null,
      aiResults: const [],
      savingAiIndices: const {},
      savedAiJobIds: const {},
      radarRole: null,
      radarLocation: null,
      radarMessage: null,
    );

    final res = await _repository.aiSearch(prompt: prompt, location: location);
    if (!mounted) return res.success;

    if (res.success && res.data != null) {
      final results = res.data!;
      final preSaved = <int, String>{};
      for (var i = 0; i < results.length; i++) {
        if (results[i].isSaved) {
          preSaved[i] = results[i].id!;
        }
      }
      state = state.copyWith(
        isAiSearching: false,
        aiResults: results,
        savedAiJobIds: preSaved,
        hasSearchedAi: true,
      );
      return true;
    } else {
      state = state.copyWith(
        isAiSearching: false,
        aiSearchError: res.error ?? 'AI job search failed',
        hasSearchedAi: true,
      );
      return false;
    }
  }

  Future<bool> runRadar() async {
    state = state.copyWith(
      isAiSearching: true,
      aiSearchError: null,
      aiResults: const [],
      savingAiIndices: const {},
      savedAiJobIds: const {},
      radarRole: null,
      radarLocation: null,
      radarMessage: null,
    );

    final res = await _repository.getRadarJobs();
    if (!mounted) return res.success;

    if (res.success && res.data != null) {
      final radar = res.data!;
      final preSaved = <int, String>{};
      for (var i = 0; i < radar.jobs.length; i++) {
        if (radar.jobs[i].isSaved) {
          preSaved[i] = radar.jobs[i].id!;
        }
      }

      state = state.copyWith(
        isAiSearching: false,
        aiResults: radar.jobs,
        savedAiJobIds: preSaved,
        hasSearchedAi: true,
        radarRole: radar.role.isNotEmpty ? radar.role : null,
        radarLocation: radar.location.isNotEmpty ? radar.location : null,
        radarMessage: radar.message,
      );

      // Refresh directory because /api/jobs/radar persists discovered jobs.
      await loadJobs();
      return true;
    } else {
      state = state.copyWith(
        isAiSearching: false,
        aiSearchError: res.error ?? 'Profile Radar failed',
        hasSearchedAi: true,
      );
      return false;
    }
  }

  Future<JobModel?> saveAiResult(int index) async {
    if (index < 0 || index >= state.aiResults.length) return null;
    final item = state.aiResults[index];

    final existingId = state.savedAiJobIds[index] ?? (item.isSaved ? item.id : null);
    if (existingId != null && existingId.isNotEmpty) {
      final existing = state.jobs.where((j) => j.id == existingId).firstOrNull;
      return existing ?? item.toJobModel(overrideId: existingId);
    }

    if (state.savingAiIndices.contains(index)) return null;

    state = state.copyWith(
      savingAiIndices: {...state.savingAiIndices, index},
      aiSearchError: null,
    );

    final payload = item.toCreateJobPayload();
    final res = await _repository.createJob(
      title: payload['title'] as String,
      company: payload['company'] as String?,
      location: payload['location'] as String?,
      salary: payload['salary'] as String?,
      jobType: payload['jobType'] as String?,
      description: payload['description'] as String?,
      requirements: payload['requirements'] as String?,
      sourceUrl: payload['sourceUrl'] as String?,
      source: payload['source'] as String? ?? 'ai_search',
      matchScore: payload['matchScore'] as int?,
    );

    if (!mounted) return res.data;

    final nextSaving = {...state.savingAiIndices}..remove(index);
    if (res.success && res.data != null) {
      final savedJob = res.data!;
      final nextSavedIds = {...state.savedAiJobIds, index: savedJob.id};
      final deduped = state.jobs.where((j) => j.id != savedJob.id).toList();
      state = state.copyWith(
        savingAiIndices: nextSaving,
        savedAiJobIds: nextSavedIds,
        jobs: [savedJob, ...deduped],
      );
      return savedJob;
    } else {
      state = state.copyWith(
        savingAiIndices: nextSaving,
        aiSearchError: res.error ?? 'Failed to save job',
      );
      return null;
    }
  }

  Future<int> saveAllAiResults() async {
    var savedCount = 0;
    for (var i = 0; i < state.aiResults.length; i++) {
      final item = state.aiResults[i];
      if (state.savedAiJobIds.containsKey(i) || item.isSaved) continue;
      final saved = await saveAiResult(i);
      if (saved != null) savedCount++;
    }
    return savedCount;
  }
}
