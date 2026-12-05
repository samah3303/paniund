import 'dart:async';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/api_endpoints.dart';
import '../../../core/network/api_client.dart';
import '../../../core/network/api_response.dart';
import '../../tracker/data/models/job_model.dart';
import 'models/ai_job_search_result.dart';
import 'models/resume_updates_model.dart';

final jobsRepositoryProvider = Provider<JobsRepository>((ref) {
  final apiClient = ref.watch(apiClientProvider);
  return JobsRepository(apiClient: apiClient);
});

class JobsRepository {
  final ApiClient _apiClient;
  Future<void> _profileMutationLock = Future<void>.value();

  JobsRepository({required ApiClient apiClient}) : _apiClient = apiClient;

  Future<T> _serializeProfileMutation<T>(Future<T> Function() task) {
    final completer = Completer<T>();
    _profileMutationLock = _profileMutationLock.then((_) async {
      try {
        final result = await task();
        completer.complete(result);
      } catch (e, st) {
        completer.completeError(e, st);
      }
    });
    return completer.future;
  }

  Future<ApiResponse<List<JobModel>>> getJobs({bool? bookmarked}) async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.jobs,
        queryParameters: {
          if (bookmarked != null) 'bookmarked': bookmarked.toString(),
        },
        options: ApiClient.aiOptions(),
      );
      final data = ApiClient.unwrapData(response.data);
      if (data is List) {
        final jobs = data
            .whereType<Map>()
            .map((e) => JobModel.fromJson(Map<String, dynamic>.from(e)))
            .toList();
        return ApiResponse.success(jobs, response.statusCode ?? 200);
      }
      return ApiResponse.success(const [], response.statusCode ?? 200);
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(e.response?.data, 'Failed to load jobs'),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<JobModel>> getJobDetail(String jobId) async {
    try {
      final response = await _apiClient.get(ApiEndpoints.jobDetail(jobId));
      final data = ApiClient.unwrapData(response.data);
      if (data is Map) {
        return ApiResponse.success(
          JobModel.fromJson(Map<String, dynamic>.from(data)),
          response.statusCode ?? 200,
        );
      }
      return ApiResponse.error('Invalid job detail response');
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(
          e.response?.data,
          'Failed to load job details',
        ),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<JobModel>> createJob({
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
    try {
      final trimmedSource = source.trim();
      final trimmedUrl = sourceUrl?.trim();
      final payload = <String, dynamic>{
        'title': title.trim(),
        'source': trimmedSource.isNotEmpty ? trimmedSource : 'manual',
        if (company != null && company.trim().isNotEmpty)
          'company': company.trim(),
        if (location != null && location.trim().isNotEmpty)
          'location': location.trim(),
        if (salary != null && salary.trim().isNotEmpty) 'salary': salary.trim(),
        if (jobType != null && jobType.trim().isNotEmpty)
          'jobType': jobType.trim(),
        if (description != null && description.trim().isNotEmpty)
          'description': description.trim(),
        if (requirements != null && requirements.trim().isNotEmpty)
          'requirements': requirements.trim(),
        if (trimmedUrl != null && trimmedUrl.isNotEmpty)
          'sourceUrl': trimmedUrl,
        if (matchScore != null) 'matchScore': matchScore.clamp(0, 100),
      };

      final response = await _apiClient.post(
        ApiEndpoints.jobs,
        data: payload,
      );
      final data = ApiClient.unwrapData(response.data);
      if (data is Map) {
        return ApiResponse.success(
          JobModel.fromJson(Map<String, dynamic>.from(data)),
          response.statusCode ?? 201,
        );
      }
      return ApiResponse.error('Invalid create job response');
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(e.response?.data, 'Failed to save job'),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<JobModel>> updateJob(
    String id,
    Map<String, dynamic> data,
  ) async {
    try {
      final response = await _apiClient.put(
        ApiEndpoints.jobDetail(id),
        data: data,
      );
      final unwrapped = ApiClient.unwrapData(response.data);
      if (unwrapped is Map) {
        return ApiResponse.success(
          JobModel.fromJson(Map<String, dynamic>.from(unwrapped)),
          response.statusCode ?? 200,
        );
      }
      return ApiResponse.error('Invalid update job response');
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(e.response?.data, 'Failed to update job'),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<JobModel>> toggleBookmark(
    String id,
    bool isBookmarked,
  ) async {
    try {
      final response = await _apiClient.patch(
        ApiEndpoints.jobDetail(id),
        data: {'isBookmarked': isBookmarked},
      );
      final data = ApiClient.unwrapData(response.data);
      if (data is Map) {
        return ApiResponse.success(
          JobModel.fromJson(Map<String, dynamic>.from(data)),
          response.statusCode ?? 200,
        );
      }
      return ApiResponse.error('Invalid bookmark response');
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(
          e.response?.data,
          'Failed to update bookmark',
        ),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<bool>> deleteJob(String id) async {
    try {
      final response = await _apiClient.delete(ApiEndpoints.jobDetail(id));
      return ApiResponse.success(true, response.statusCode ?? 200);
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(e.response?.data, 'Failed to delete job'),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> parseJobUrl(String url) async {
    try {
      final response = await _apiClient.post(
        ApiEndpoints.jobsParseUrl,
        data: {'url': url.trim()},
        options: ApiClient.aiOptions(),
      );
      final data = ApiClient.unwrapData(response.data);
      if (data is Map) {
        return ApiResponse.success(
          Map<String, dynamic>.from(data),
          response.statusCode ?? 200,
        );
      }
      return ApiResponse.error('Could not extract job details from URL');
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(
          e.response?.data,
          'Failed to parse job URL',
        ),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<List<AiJobSearchResult>>> aiSearch({
    String? prompt,
    String? location,
  }) async {
    try {
      final body = <String, dynamic>{};
      if (prompt != null && prompt.trim().isNotEmpty) {
        body['prompt'] = prompt.trim();
      }
      if (location != null && location.trim().isNotEmpty) {
        body['location'] = location.trim();
      }

      final response = await _apiClient.post(
        ApiEndpoints.jobsAiSearch,
        data: body,
        options: ApiClient.aiOptions(),
      );
      final data = ApiClient.unwrapData(response.data);
      if (data is Map) {
        final rawJobs = data['jobs'];
        final results = rawJobs is List
            ? rawJobs
                .whereType<Map>()
                .map(
                  (e) => AiJobSearchResult.fromJson(
                    Map<String, dynamic>.from(e),
                  ),
                )
                .toList()
            : <AiJobSearchResult>[];
        return ApiResponse.success(results, response.statusCode ?? 200);
      }
      return ApiResponse.success(const [], response.statusCode ?? 200);
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(
          e.response?.data,
          'AI job search failed',
        ),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<AiRadarResult>> getRadarJobs() async {
    try {
      final response = await _apiClient.get(
        ApiEndpoints.jobsRadar,
        options: ApiClient.aiOptions(),
      );
      final data = ApiClient.unwrapData(response.data);
      if (data is Map) {
        return ApiResponse.success(
          AiRadarResult.fromJson(Map<String, dynamic>.from(data)),
          response.statusCode ?? 200,
        );
      }
      return ApiResponse.success(
        const AiRadarResult(),
        response.statusCode ?? 200,
      );
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(
          e.response?.data,
          'Failed to run Profile Radar',
        ),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> markApplied(
    String jobId, {
    String status = 'applied',
  }) async {
    try {
      final response = await _apiClient.post(
        ApiEndpoints.applications,
        data: {'jobId': jobId, 'status': status},
      );
      final data = ApiClient.unwrapData(response.data);
      if (data is Map) {
        return ApiResponse.success(
          Map<String, dynamic>.from(data),
          response.statusCode ?? 201,
        );
      }
      return ApiResponse.success(const {}, response.statusCode ?? 201);
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(
          e.response?.data,
          'Failed to mark job as applied',
        ),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<ResumeUpdatesModel>> generateResumeUpdates(
    String jobId, {
    String tone = 'professional',
  }) async {
    try {
      final response = await _apiClient.post(
        ApiEndpoints.generateResumeUpdates,
        data: {'jobId': jobId, 'tone': tone},
        options: ApiClient.aiOptions(),
      );
      final data = ApiClient.unwrapData(response.data);
      if (data is Map) {
        return ApiResponse.success(
          ResumeUpdatesModel.fromJson(Map<String, dynamic>.from(data)),
          response.statusCode ?? 201,
        );
      }
      return ApiResponse.error('Invalid resume updates response');
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(
          e.response?.data,
          'Failed to generate resume updates',
        ),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<String>> generateCoverLetter(
    String jobId, {
    String tone = 'professional',
  }) async {
    try {
      final response = await _apiClient.post(
        ApiEndpoints.generateCoverLetter,
        data: {'jobId': jobId, 'tone': tone},
        options: ApiClient.aiOptions(),
      );
      final data = ApiClient.unwrapData(response.data);
      if (data is Map) {
        final content =
            (data['content'] ?? data['coverLetter'] ?? '').toString();
        return ApiResponse.success(content, response.statusCode ?? 201);
      }
      return ApiResponse.error('Invalid cover letter response');
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(
          e.response?.data,
          'Failed to generate cover letter',
        ),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<String>> generateFollowupEmail(
    String jobId, {
    required String context,
    String tone = 'professional',
  }) async {
    try {
      final response = await _apiClient.post(
        ApiEndpoints.generateFollowupEmail,
        data: {'jobId': jobId, 'context': context, 'tone': tone},
        options: ApiClient.aiOptions(),
      );
      final data = ApiClient.unwrapData(response.data);
      if (data is Map) {
        final content = (data['content'] ?? data['email'] ?? '').toString();
        return ApiResponse.success(content, response.statusCode ?? 201);
      }
      return ApiResponse.error('Invalid follow-up email response');
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(
          e.response?.data,
          'Failed to generate follow-up email',
        ),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<String>> generateLinkedinMessage(
    String jobId, {
    required String messageType,
    String tone = 'professional',
  }) async {
    try {
      final response = await _apiClient.post(
        ApiEndpoints.generateLinkedinMessage,
        data: {
          'jobId': jobId,
          'type': messageType,
          'messageType': messageType,
          'tone': tone,
        },
        options: ApiClient.aiOptions(),
      );
      final data = ApiClient.unwrapData(response.data);
      if (data is Map) {
        final content = (data['content'] ?? data['message'] ?? '').toString();
        return ApiResponse.success(content, response.statusCode ?? 201);
      }
      return ApiResponse.error('Invalid LinkedIn message response');
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(
          e.response?.data,
          'Failed to generate LinkedIn message',
        ),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> getProfileRaw() async {
    try {
      final response = await _apiClient.get(ApiEndpoints.profile);
      final data = ApiClient.unwrapData(response.data);
      if (data is Map) {
        return ApiResponse.success(
          Map<String, dynamic>.from(data),
          response.statusCode ?? 200,
        );
      }
      return ApiResponse.error('Invalid profile response');
    } on DioException catch (e) {
      return ApiResponse.error(
        ApiClient.extractErrorMessage(
          e.response?.data,
          'Failed to fetch profile',
        ),
        e.response?.statusCode,
      );
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  static const Set<String> _validTones = {
    'professional',
    'conversational',
    'confident',
    'humble',
  };

  List<String> _coerceStringList(dynamic raw) {
    if (raw is! List) return <String>[];
    return raw
        .where((e) => e != null)
        .map((e) => e.toString().trim())
        .where((e) => e.isNotEmpty)
        .toList();
  }

  Map<String, dynamic>? _normalizePreferences(Map<String, dynamic>? rawPrefs) {
    if (rawPrefs == null) return null;
    final normalized = <String, dynamic>{
      'platforms': _coerceStringList(rawPrefs['platforms']),
      'locations': _coerceStringList(rawPrefs['locations']),
      'workModes': _coerceStringList(rawPrefs['workModes']),
      'minSalary': rawPrefs['minSalary']?.toString(),
      'experienceLevel': rawPrefs['experienceLevel']?.toString(),
    };
    final rawTone = rawPrefs['preferredTone']?.toString().trim().toLowerCase();
    if (rawTone != null && _validTones.contains(rawTone)) {
      normalized['preferredTone'] = rawTone;
    }
    return normalized;
  }

  List<Map<String, dynamic>> _normalizeExperience(dynamic raw) {
    if (raw is! List) return <Map<String, dynamic>>[];
    return raw.whereType<Map>().map((item) {
      final rawDesc = item['description']?.toString();
      final highlightsText = item['highlights'] is List
          ? (item['highlights'] as List)
              .where((e) => e != null)
              .map((e) => e.toString())
              .join('\n')
          : '';
      return <String, dynamic>{
        'title': (item['title'] ?? '').toString(),
        'company': (item['company'] ?? '').toString(),
        'startDate': (item['startDate'] ?? '').toString(),
        'endDate': (item['endDate'] ?? '').toString(),
        'description':
            (rawDesc != null && rawDesc.isNotEmpty) ? rawDesc : highlightsText,
      };
    }).toList();
  }

  List<Map<String, dynamic>> _normalizeEducation(dynamic raw) {
    if (raw is! List) return <Map<String, dynamic>>[];
    return raw.whereType<Map>().map((item) {
      return <String, dynamic>{
        'degree': (item['degree'] ?? '').toString(),
        'institution': (item['institution'] ?? '').toString(),
        'year': (item['year'] ?? '').toString(),
      };
    }).toList();
  }

  Map<String, dynamic> _buildFullProfilePutPayload(
    Map<String, dynamic> raw, {
    List<String>? overrideSkills,
    Map<String, dynamic>? overridePreferences,
  }) {
    final existingSkills = _coerceStringList(raw['skills']);
    final existingPrefs = raw['preferences'] is Map
        ? Map<String, dynamic>.from(raw['preferences'] as Map)
        : null;
    final normalizedPrefs =
        _normalizePreferences(overridePreferences ?? existingPrefs);
    final rawName = raw['name'] is String ? (raw['name'] as String).trim() : null;

    return <String, dynamic>{
      if (rawName != null && rawName.isNotEmpty) 'name': rawName,
      'phone': raw['phone']?.toString(),
      'location': raw['location']?.toString(),
      'targetRoles': _coerceStringList(raw['targetRoles']),
      'jobType': raw['jobType']?.toString(),
      'linkedinUrl': raw['linkedinUrl']?.toString(),
      'portfolioUrl': raw['portfolioUrl']?.toString(),
      'githubUrl': raw['githubUrl']?.toString(),
      'skills': overrideSkills ?? existingSkills,
      'experience': _normalizeExperience(raw['experience']),
      'education': _normalizeEducation(raw['education']),
      'summary': raw['summary']?.toString(),
      if (normalizedPrefs != null) 'preferences': normalizedPrefs,
      if (raw['onboardingDone'] is bool)
        'onboardingDone': raw['onboardingDone'],
    };
  }

  Future<ApiResponse<List<String>>> addSkillToProfile(String skill) {
    final trimmed = skill.trim();
    if (trimmed.isEmpty) {
      return Future.value(ApiResponse.error('Skill cannot be empty'));
    }

    return _serializeProfileMutation(() async {
      try {
        final profileRes = await getProfileRaw();
        if (!profileRes.success || profileRes.data == null) {
          return ApiResponse.error(
            profileRes.error ?? 'Failed to load profile before adding skill',
            profileRes.statusCode,
          );
        }

        final raw = profileRes.data!;
        final currentSkills = _coerceStringList(raw['skills']);

        final alreadyPresent = currentSkills.any(
          (s) => s.toLowerCase() == trimmed.toLowerCase(),
        );
        if (alreadyPresent) {
          return ApiResponse.success(currentSkills, 200);
        }

        final updatedSkills = [...currentSkills, trimmed];
        final putBody = _buildFullProfilePutPayload(
          raw,
          overrideSkills: updatedSkills,
        );

        final putRes = await _apiClient.put(
          ApiEndpoints.profile,
          data: putBody,
        );
        return ApiResponse.success(updatedSkills, putRes.statusCode ?? 200);
      } on DioException catch (e) {
        return ApiResponse.error(
          ApiClient.extractErrorMessage(
            e.response?.data,
            'Failed to add skill to profile',
          ),
          e.response?.statusCode,
        );
      } catch (e) {
        return ApiResponse.error(e.toString());
      }
    });
  }

  Future<ApiResponse<void>> updatePreferredTone(String tone) {
    return _serializeProfileMutation(() async {
      try {
        final profileRes = await getProfileRaw();
        if (!profileRes.success || profileRes.data == null) {
          return ApiResponse.error(
            profileRes.error ?? 'Failed to load profile before saving tone',
            profileRes.statusCode,
          );
        }

        final raw = profileRes.data!;
        final prefs = raw['preferences'] is Map
            ? Map<String, dynamic>.from(raw['preferences'] as Map)
            : <String, dynamic>{};
        prefs['preferredTone'] = tone;

        final putBody = _buildFullProfilePutPayload(
          raw,
          overridePreferences: prefs,
        );

        final putRes = await _apiClient.put(
          ApiEndpoints.profile,
          data: putBody,
        );
        return ApiResponse.success(null, putRes.statusCode ?? 200);
      } on DioException catch (e) {
        return ApiResponse.error(
          ApiClient.extractErrorMessage(
            e.response?.data,
            'Failed to save preferred tone',
          ),
          e.response?.statusCode,
        );
      } catch (e) {
        return ApiResponse.error(e.toString());
      }
    });
  }
}
