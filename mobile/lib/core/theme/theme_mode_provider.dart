import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../storage/secure_storage_service.dart';

final themeModeProvider =
    StateNotifierProvider<ThemeModeController, ThemeMode>((ref) {
  return ThemeModeController(ref.watch(secureStorageServiceProvider));
});

class ThemeModeController extends StateNotifier<ThemeMode> {
  final SecureStorageService _storage;
  bool _hasUserOverride = false;

  ThemeModeController(this._storage) : super(ThemeMode.system) {
    _loadThemeMode();
  }

  Future<void> _loadThemeMode() async {
    try {
      final raw = await _storage.getThemeMode();
      if (!mounted || _hasUserOverride || raw == null) return;
      state = _parseThemeMode(raw);
    } catch (_) {
      // Ignore storage errors (e.g., headless tests without platform channel).
    }
  }

  Future<void> setThemeMode(ThemeMode mode) async {
    _hasUserOverride = true;
    state = mode;
    try {
      await _storage.saveThemeMode(mode.name);
    } catch (_) {
      // Keep in-memory state updated even if secure storage is unavailable.
    }
  }

  static ThemeMode _parseThemeMode(String raw) {
    switch (raw.toLowerCase().trim()) {
      case 'light':
        return ThemeMode.light;
      case 'dark':
        return ThemeMode.dark;
      case 'system':
      default:
        return ThemeMode.system;
    }
  }
}
