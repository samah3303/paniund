import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/api_endpoints.dart';
import '../../../core/network/api_client.dart';
import '../../../core/network/api_response.dart';
import 'models/ats_audit_model.dart';
import 'models/profile_model.dart';

final resumeRepositoryProvider = Provider<ResumeRepository>((ref) {
  final apiClient = ref.watch(apiClientProvider);
  return ResumeRepository(apiClient: apiClient);
});

class ResumeRepository {
  final ApiClient _apiClient;

  ResumeRepository({required ApiClient apiClient}) : _apiClient = apiClient;

  Future<ApiResponse<ProfileModel>> getProfile() async {
    try {
      final response = await _apiClient.get(ApiEndpoints.profile);
      final raw = ApiClient.unwrapData(response.data);
      final map = raw is Map
          ? Map<String, dynamic>.from(raw)
          : <String, dynamic>{};
      final profile = ProfileModel.fromJson(map);
      return ApiResponse.success(profile);
    } on DioException catch (e) {
      final msg = ApiClient.extractErrorMessage(
        e.response?.data,
        e.message ?? 'Failed to fetch candidate profile.',
      );
      return ApiResponse.error(msg, e.response?.statusCode);
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<({ProfileModel profile, AtsAuditModel audit})>> uploadResume({
    String? filePath,
    List<int>? fileBytes,
    required String fileName,
    ProgressCallback? onSendProgress,
  }) async {
    try {
      final MultipartFile multipartFile;
      if (fileBytes != null && fileBytes.isNotEmpty) {
        multipartFile = MultipartFile.fromBytes(
          fileBytes,
          filename: fileName,
        );
      } else if (filePath != null && filePath.isNotEmpty) {
        multipartFile = await MultipartFile.fromFile(
          filePath,
          filename: fileName,
        );
      } else {
        return ApiResponse.error('No resume file data available.');
      }

      final formData = FormData.fromMap({
        'file': multipartFile,
      });

      final response = await _apiClient.dio.post(
        ApiEndpoints.resumeUpload,
        data: formData,
        options: ApiClient.aiOptions(),
        onSendProgress: onSendProgress,
      );

      final raw = ApiClient.unwrapData(response.data);
      final data = raw is Map
          ? Map<String, dynamic>.from(raw)
          : <String, dynamic>{};
      final rawProfile = data['profile'];
      final profileData = rawProfile is Map
          ? Map<String, dynamic>.from(rawProfile)
          : <String, dynamic>{};

      if (data['userId'] is String && (data['userId'] as String).isNotEmpty) {
        profileData['id'] = data['userId'];
      }
      if (profileData['email'] == null && data['email'] != null) {
        profileData['email'] = data['email'];
      }
      if (profileData['name'] == null && data['name'] != null) {
        profileData['name'] = data['name'];
      }

      final profile = ProfileModel.fromJson(profileData);

      final rawAnalysis = data['analysis'];
      final AtsAuditModel audit;
      if (rawAnalysis is Map) {
        audit = AtsAuditModel.fromJson(Map<String, dynamic>.from(rawAnalysis));
      } else {
        audit = AtsAuditModel.fromProfileData(
          atsScore: profile.atsScore,
          atsBreakdown: profile.atsBreakdown,
          recommendations: profile.recommendations,
        );
      }

      return ApiResponse.success((profile: profile, audit: audit));
    } on DioException catch (e) {
      final msg = ApiClient.extractErrorMessage(
        e.response?.data,
        e.message ?? 'Failed to upload and parse resume.',
      );
      return ApiResponse.error(msg, e.response?.statusCode);
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<AtsAuditModel>> analyzeCurrentResume() async {
    try {
      final response = await _apiClient.post(
        ApiEndpoints.resumeAnalyze,
        options: ApiClient.aiOptions(),
      );
      final raw = ApiClient.unwrapData(response.data);
      final data = raw is Map
          ? Map<String, dynamic>.from(raw)
          : <String, dynamic>{};
      final audit = AtsAuditModel.fromJson(data);
      return ApiResponse.success(audit);
    } on DioException catch (e) {
      final msg = ApiClient.extractErrorMessage(
        e.response?.data,
        e.message ?? 'Failed to re-analyze resume.',
      );
      return ApiResponse.error(msg, e.response?.statusCode);
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }
}
