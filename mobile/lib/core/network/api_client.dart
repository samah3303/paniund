import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../constants/api_endpoints.dart';
import '../storage/secure_storage_service.dart';
import 'auth_interceptor.dart';

final apiClientProvider = Provider<ApiClient>((ref) {
  final storage = ref.watch(secureStorageServiceProvider);
  return ApiClient(storageService: storage);
});

class ApiClient {
  static const Duration aiReceiveTimeout = Duration(seconds: 60);

  static Options aiOptions([Options? base]) {
    return (base ?? Options()).copyWith(receiveTimeout: aiReceiveTimeout);
  }

  /// Unwraps `{ "success": true, "data": <T> }` envelopes while preserving
  /// raw JSON endpoints (`/api/dashboard/stats`, `/api/user/api-token`,
  /// `/api/extension/clip`).
  static dynamic unwrapData(dynamic raw) {
    if (raw is Map && raw['success'] == true && raw.containsKey('data')) {
      return raw['data'];
    }
    return raw;
  }

  /// Extracts a human-readable error message from `{ success: false, error: { message } }`,
  /// `{ error: "..." }`, or `{ message: "..." }`, falling back to [fallback].
  static String extractErrorMessage(
    dynamic raw, [
    String fallback = 'Request failed',
  ]) {
    if (raw is Map) {
      final error = raw['error'];
      if (error is Map) {
        final msg = error['message']?.toString().trim();
        if (msg != null && msg.isNotEmpty) return msg;
      } else if (error is String && error.trim().isNotEmpty) {
        return error.trim();
      }
      final topMsg = raw['message']?.toString().trim();
      if (topMsg != null && topMsg.isNotEmpty) return topMsg;
    }
    return fallback;
  }

  late final Dio dio;

  ApiClient({
    required SecureStorageService storageService,
    String? baseUrl,
    void Function()? onUnauthorized,
  }) {
    final effectiveBaseUrl = baseUrl ?? ApiEndpoints.baseUrl;

    dio = Dio(
      BaseOptions(
        baseUrl: effectiveBaseUrl,
        connectTimeout: const Duration(seconds: 15),
        receiveTimeout: const Duration(seconds: 15),
        sendTimeout: const Duration(seconds: 15),
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
      ),
    );

    dio.interceptors.add(
      AuthInterceptor(
        storageService: storageService,
        onUnauthorized: onUnauthorized,
      ),
    );

    if (kDebugMode) {
      dio.interceptors.add(
        LogInterceptor(
          requestBody: true,
          responseBody: true,
          logPrint: (obj) => debugPrint("[Dio] $obj"),
        ),
      );
    }
  }

  Future<Response<T>> get<T>(
    String path, {
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await dio.get<T>(path, queryParameters: queryParameters, options: options);
  }

  Future<Response<T>> post<T>(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await dio.post<T>(path, data: data, queryParameters: queryParameters, options: options);
  }

  Future<Response<T>> put<T>(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await dio.put<T>(path, data: data, queryParameters: queryParameters, options: options);
  }

  Future<Response<T>> patch<T>(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await dio.patch<T>(path, data: data, queryParameters: queryParameters, options: options);
  }

  Future<Response<T>> delete<T>(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    return await dio.delete<T>(path, data: data, queryParameters: queryParameters, options: options);
  }
}
