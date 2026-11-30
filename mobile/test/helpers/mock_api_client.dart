import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:paniund/core/constants/storage_keys.dart';
import 'package:paniund/core/network/api_client.dart';
import 'package:paniund/core/storage/secure_storage_service.dart';
import 'package:paniund/core/theme/nordic_theme.dart';
import 'package:paniund/core/theme/theme_mode_provider.dart';
import 'package:paniund/features/auth/data/auth_repository.dart';
import 'package:paniund/features/auth/data/models/user_model.dart';
import 'package:paniund/features/auth/domain/auth_state.dart';
import 'package:paniund/features/auth/presentation/controllers/auth_controller.dart';

/// Metadata for an uploaded file captured from a Dio [FormData] request.
class RecordedFormFile {
  final String field;
  final String? filename;
  final int length;
  final String? contentType;

  const RecordedFormFile({
    required this.field,
    this.filename,
    required this.length,
    this.contentType,
  });

  Map<String, dynamic> toMap() {
    return {
      'field': field,
      'filename': filename,
      'length': length,
      'contentType': contentType,
    };
  }
}

/// Snapshot of an HTTP request intercepted by [FakeHttpClientAdapter].
class RecordedRequest {
  final String method;
  final String path;
  final Map<String, dynamic> queryParameters;
  final Map<String, dynamic> headers;
  final dynamic data;
  final Duration? receiveTimeout;
  final bool isMultipart;
  final Map<String, String> formFields;
  final List<RecordedFormFile> formFiles;

  const RecordedRequest({
    required this.method,
    required this.path,
    required this.queryParameters,
    required this.headers,
    required this.data,
    required this.receiveTimeout,
    this.isMultipart = false,
    this.formFields = const {},
    this.formFiles = const [],
  });
}

typedef FakeRouteHandler = FutureOr<ResponseBody> Function(
  RequestOptions options,
);

typedef FakeRoutePredicate = bool Function(RequestOptions options);

class _FakeRouteEntry {
  final FakeRoutePredicate predicate;
  final FakeRouteHandler handler;

  const _FakeRouteEntry({
    required this.predicate,
    required this.handler,
  });
}

/// Pure-Dart [HttpClientAdapter] for deterministic Dio tests without network I/O.
///
/// Routes are evaluated in reverse registration order so per-test stubs override
/// shared `setUp` stubs cleanly.
class FakeHttpClientAdapter implements HttpClientAdapter {
  final List<_FakeRouteEntry> _routes = [];
  final List<RecordedRequest> _requests = [];
  bool isClosed = false;

  List<RecordedRequest> get requests => List.unmodifiable(_requests);

  /// Registers a handler matched by HTTP [method] (case-insensitive) and [path].
  void onRoute(String method, String path, FakeRouteHandler handler) {
    final normalizedMethod = method.toUpperCase();
    _routes.add(
      _FakeRouteEntry(
        predicate: (options) =>
            options.method.toUpperCase() == normalizedMethod &&
            options.path == path,
        handler: handler,
      ),
    );
  }

  /// Registers a handler matched by a custom [predicate].
  void onMatch(FakeRoutePredicate predicate, FakeRouteHandler handler) {
    _routes.add(_FakeRouteEntry(predicate: predicate, handler: handler));
  }

  void onGet(String path, FakeRouteHandler handler) =>
      onRoute('GET', path, handler);

  void onPost(String path, FakeRouteHandler handler) =>
      onRoute('POST', path, handler);

  void onPut(String path, FakeRouteHandler handler) =>
      onRoute('PUT', path, handler);

  void onPatch(String path, FakeRouteHandler handler) =>
      onRoute('PATCH', path, handler);

  void onDelete(String path, FakeRouteHandler handler) =>
      onRoute('DELETE', path, handler);

  /// Clears all recorded requests and registered route handlers.
  void reset() {
    _routes.clear();
    _requests.clear();
  }

  /// Clears only recorded requests while keeping registered routes intact.
  void clearRequests() {
    _requests.clear();
  }

  /// Builds a Next.js `apiSuccess` envelope `{ "success": true, "data": data }`.
  ResponseBody jsonSuccess(dynamic data, {int statusCode = 200}) {
    return jsonRaw(
      {'success': true, 'data': data},
      statusCode: statusCode,
    );
  }

  /// Builds a raw JSON response body without an envelope wrapper.
  ResponseBody jsonRaw(dynamic data, {int statusCode = 200}) {
    return ResponseBody.fromString(
      jsonEncode(data),
      statusCode,
      headers: {
        Headers.contentTypeHeader: [Headers.jsonContentType],
      },
    );
  }

  /// Builds a Next.js `apiError` envelope:
  /// `{ "success": false, "error": { "code": code, "message": message, ... } }`.
  ResponseBody apiError(
    String message, {
    int statusCode = 400,
    String code = 'BAD_REQUEST',
    dynamic details,
  }) {
    final errorPayload = <String, dynamic>{
      'code': code,
      'message': message,
      if (details != null) 'details': details,
    };
    return jsonRaw(
      {
        'success': false,
        'error': errorPayload,
      },
      statusCode: statusCode,
    );
  }

  /// Builds a raw JSON error payload `{ "error": message }`.
  ResponseBody rawError(String message, {int statusCode = 401}) {
    return jsonRaw(
      {'error': message},
      statusCode: statusCode,
    );
  }

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    if (requestStream != null) {
      await requestStream.drain<void>();
    }

    final rawData = options.data;
    final isMultipart = rawData is FormData;
    var formFields = const <String, String>{};
    var formFiles = const <RecordedFormFile>[];
    dynamic recordedData = rawData;

    if (rawData is FormData) {
      formFields = {
        for (final entry in rawData.fields) entry.key: entry.value,
      };
      formFiles = rawData.files
          .map(
            (entry) => RecordedFormFile(
              field: entry.key,
              filename: entry.value.filename,
              length: entry.value.length,
              contentType: entry.value.contentType?.toString(),
            ),
          )
          .toList(growable: false);
      recordedData = {
        'fields': formFields,
        'files': formFiles.map((f) => f.toMap()).toList(growable: false),
      };
    } else if (rawData is String) {
      try {
        recordedData = jsonDecode(rawData);
      } catch (_) {
        recordedData = rawData;
      }
    }

    _requests.add(
      RecordedRequest(
        method: options.method.toUpperCase(),
        path: options.path,
        queryParameters: Map<String, dynamic>.from(options.queryParameters),
        headers: Map<String, dynamic>.from(options.headers),
        data: recordedData,
        receiveTimeout: options.receiveTimeout,
        isMultipart: isMultipart,
        formFields: formFields,
        formFiles: formFiles,
      ),
    );

    for (var i = _routes.length - 1; i >= 0; i--) {
      final entry = _routes[i];
      if (entry.predicate(options)) {
        return await entry.handler(options);
      }
    }

    return apiError(
      'No mock handler registered for ${options.method.toUpperCase()} ${options.path}',
      statusCode: 404,
      code: 'NOT_FOUND',
    );
  }

  @override
  void close({bool force = false}) {
    isClosed = true;
  }
}

/// In-memory [SecureStorageService] avoiding platform channel calls in tests.
class FakeSecureStorageService extends SecureStorageService {
  final Map<String, String> _store;

  FakeSecureStorageService({
    Map<String, String>? initialValues,
    String? token,
    String? userId,
    String? userEmail,
    String? userName,
    String? userRole,
    String? themeMode,
  }) : _store = Map<String, String>.from(initialValues ?? const {}) {
    if (token != null) _store[StorageKeys.jwtToken] = token;
    if (userId != null) _store[StorageKeys.userId] = userId;
    if (userEmail != null) _store[StorageKeys.userEmail] = userEmail;
    if (userName != null) _store[StorageKeys.userName] = userName;
    if (userRole != null) _store[StorageKeys.userRole] = userRole;
    if (themeMode != null) _store[StorageKeys.themeMode] = themeMode;
  }

  Map<String, String> get store => Map.unmodifiable(_store);

  String? readRaw(String key) => _store[key];

  void writeRaw(String key, String value) {
    _store[key] = value;
  }

  @override
  Future<void> saveToken(String token) async {
    _store[StorageKeys.jwtToken] = token;
  }

  @override
  Future<String?> getToken() async {
    return _store[StorageKeys.jwtToken];
  }

  @override
  Future<void> deleteToken() async {
    _store.remove(StorageKeys.jwtToken);
  }

  @override
  Future<void> saveUserData({
    required String id,
    required String email,
    String? name,
    String? role,
  }) async {
    _store[StorageKeys.userId] = id;
    _store[StorageKeys.userEmail] = email;
    if (name != null) _store[StorageKeys.userName] = name;
    if (role != null) _store[StorageKeys.userRole] = role;
  }

  @override
  Future<Map<String, String?>> getUserData() async {
    return {
      'id': _store[StorageKeys.userId],
      'email': _store[StorageKeys.userEmail],
      'name': _store[StorageKeys.userName],
      'role': _store[StorageKeys.userRole],
    };
  }

  @override
  Future<void> cacheApplications(String jsonString) async {
    _store[StorageKeys.cachedApplications] = jsonString;
  }

  @override
  Future<String?> getCachedApplications() async {
    return _store[StorageKeys.cachedApplications];
  }

  @override
  Future<void> cacheProfile(String jsonString) async {
    _store[StorageKeys.cachedProfile] = jsonString;
  }

  @override
  Future<String?> getCachedProfile() async {
    return _store[StorageKeys.cachedProfile];
  }

  @override
  Future<void> saveThemeMode(String mode) async {
    _store[StorageKeys.themeMode] = mode;
  }

  @override
  Future<String?> getThemeMode() async {
    return _store[StorageKeys.themeMode];
  }

  @override
  Future<void> clearAll() async {
    _store.clear();
  }
}

/// Creates an [ApiClient] wired to [storage] and [adapter] for tests.
ApiClient createTestApiClient({
  required FakeSecureStorageService storage,
  required FakeHttpClientAdapter adapter,
  VoidCallback? onUnauthorized,
}) {
  final client = ApiClient(
    storageService: storage,
    baseUrl: 'http://localhost:3000',
    onUnauthorized: onUnauthorized,
  );
  client.dio.httpClientAdapter = adapter;
  return client;
}

/// Test-friendly [AuthController] whose [initialize] is a no-op.
class FakeAuthController extends AuthController {
  static const UserModel defaultUser = UserModel(
    id: 'user-1',
    email: 'alex.mercer@example.com',
    name: 'Alex Mercer',
    role: 'user',
  );

  FakeAuthController({
    required super.repository,
    required super.storage,
    required super.apiClient,
    AuthState? initialState,
  }) {
    state = initialState ??
        const AuthState.authenticated(
          user: defaultUser,
          token: 'test-jwt-token',
        );
  }

  @override
  Future<void> initialize() async {
    // Intentionally a no-op so widget tests control auth state explicitly.
  }

  void setAuthState(AuthState nextState) {
    state = nextState;
  }
}

/// Bundle returned by [pumpTestApp] for inspecting recorded network/storage state.
class TestAppHarness {
  final FakeHttpClientAdapter adapter;
  final FakeSecureStorageService storage;
  final ApiClient apiClient;
  final FakeAuthController authController;

  const TestAppHarness({
    required this.adapter,
    required this.storage,
    required this.apiClient,
    required this.authController,
  });
}

/// Pumps [child] inside a [ProviderScope] + [MaterialApp] configured with
/// [FakeHttpClientAdapter], [FakeSecureStorageService], and [FakeAuthController].
Future<TestAppHarness> pumpTestApp(
  WidgetTester tester, {
  required Widget child,
  FakeHttpClientAdapter? adapter,
  FakeSecureStorageService? storage,
  AuthState? authState,
  List<Override> extraOverrides = const [],
  ThemeMode? themeMode,
  VoidCallback? onUnauthorized,
  Widget Function(Widget child)? appBuilder,
}) async {
  GoogleFonts.config.allowRuntimeFetching = false;

  final effectiveAdapter = adapter ?? FakeHttpClientAdapter();
  final effectiveStorage = storage ??
      FakeSecureStorageService(
        token: 'test-jwt-token',
        userId: FakeAuthController.defaultUser.id,
        userEmail: FakeAuthController.defaultUser.email,
        userName: FakeAuthController.defaultUser.name,
        userRole: FakeAuthController.defaultUser.role,
      );
  final apiClient = createTestApiClient(
    storage: effectiveStorage,
    adapter: effectiveAdapter,
    onUnauthorized: onUnauthorized,
  );
  final authRepo = AuthRepository(apiClient: apiClient);
  final authController = FakeAuthController(
    repository: authRepo,
    storage: effectiveStorage,
    apiClient: apiClient,
    initialState: authState,
  );

  await tester.pumpWidget(
    ProviderScope(
      overrides: [
        secureStorageServiceProvider.overrideWithValue(effectiveStorage),
        apiClientProvider.overrideWithValue(apiClient),
        authControllerProvider.overrideWith((ref) => authController),
        ...extraOverrides,
      ],
      child: appBuilder != null
          ? appBuilder(child)
          : Consumer(
              builder: (context, ref, _) {
                final resolvedThemeMode =
                    themeMode ?? ref.watch(themeModeProvider);
                return MaterialApp(
                  debugShowCheckedModeBanner: false,
                  theme: NordicTheme.lightTheme,
                  darkTheme: NordicTheme.darkTheme,
                  themeMode: resolvedThemeMode,
                  home: child,
                );
              },
            ),
    ),
  );

  return TestAppHarness(
    adapter: effectiveAdapter,
    storage: effectiveStorage,
    apiClient: apiClient,
    authController: authController,
  );
}
