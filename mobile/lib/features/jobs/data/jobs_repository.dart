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

  JobsRepository({required ApiClient apiClient}) : _apiClient = apiClient;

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

  Map<String, dynamic> _buildFullProfilePutPayload(
    Map<String, dynamic> raw, {
    List<String>? overrideSkills,
    Map<String, dynamic>? overridePreferences,
  }) {
    final existingSkills = raw['skills'] is List
        ? (raw['skills'] as List).map((e) => e.toString()).toList()
        : <String>[];

    final existingPrefs = raw['preferences'] is Map
        ? Map<String, dynamic>.from(raw['preferences'] as Map)
        : null;

    return <String, dynamic>{
      if (raw['name'] is String) 'name': raw['name'],
      'phone': raw['phone'] is String ? raw['phone'] : null,
      'location': raw['location'] is String ? raw['location'] : null,
      'targetRoles': raw['targetRoles'] is List
          ? List<dynamic>.from(raw['targetRoles'] as List)
          : <dynamic>[],
      'jobType': raw['jobType'] is String ? raw['jobType'] : null,
      'linkedinUrl': raw['linkedinUrl'] is String ? raw['linkedinUrl'] : null,
      'portfolioUrl':
          raw['portfolioUrl'] is String ? raw['portfolioUrl'] : null,
      'githubUrl': raw['githubUrl'] is String ? raw['githubUrl'] : null,
      'skills': overrideSkills ?? existingSkills,
      'experience': raw['experience'] is List
          ? List<dynamic>.from(raw['experience'] as List)
          : <dynamic>[],
      'education': raw['education'] is List
          ? List<dynamic>.from(raw['education'] as List)
          : <dynamic>[],
      'summary': raw['summary'] is String ? raw['summary'] : null,
      'preferences': overridePreferences ?? existingPrefs,
      if (raw['onboardingDone'] is bool)
        'onboardingDone': raw['onboardingDone'],
    };
  }

  Future<ApiResponse<List<String>>> addSkillToProfile(String skill) async {
    final trimmed = skill.trim();
    if (trimmed.isEmpty) {
      return ApiResponse.error('Skill cannot be empty');
    }

    try {
      final profileRes = await getProfileRaw();
      if (!profileRes.success || profileRes.data == null) {
        return ApiResponse.error(
          profileRes.error ?? 'Failed to load profile before adding skill',
          profileRes.statusCode,
        );
      }

      final raw = profileRes.data!;
      final currentSkills = raw['skills'] is List
          ? (raw['skills'] as List)
              .map((e) => e.toString().trim())
              .where((e) => e.isNotEmpty)
              .toList()
          : <String>[];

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
  }

  Future<ApiResponse<void>> updatePreferredTone(String tone) async {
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
  }
}
