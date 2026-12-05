import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../resume/data/models/profile_model.dart';
import '../../data/profile_repository.dart';

class ProfileState {
  final bool isLoading;
  final bool isUpdating;
  final bool isRegeneratingToken;
  final ProfileModel? profile;
  final String? apiToken;
  final String? errorMessage;

  const ProfileState({
    this.isLoading = false,
    this.isUpdating = false,
    this.isRegeneratingToken = false,
    this.profile,
    this.apiToken,
    this.errorMessage,
  });

  ProfileState copyWith({
    bool? isLoading,
    bool? isUpdating,
    bool? isRegeneratingToken,
    ProfileModel? profile,
    String? apiToken,
    String? errorMessage,
  }) {
    return ProfileState(
      isLoading: isLoading ?? this.isLoading,
      isUpdating: isUpdating ?? this.isUpdating,
      isRegeneratingToken: isRegeneratingToken ?? this.isRegeneratingToken,
      profile: profile ?? this.profile,
      apiToken: apiToken ?? this.apiToken,
      errorMessage: errorMessage,
    );
  }
}

final profileControllerProvider =
    StateNotifierProvider<ProfileController, ProfileState>((ref) {
  final repository = ref.watch(profileRepositoryProvider);
  return ProfileController(repository: repository)..load();
});

class ProfileController extends StateNotifier<ProfileState> {
  final ProfileRepository _repository;

  ProfileController({required ProfileRepository repository})
      : _repository = repository,
        super(const ProfileState());

  Future<void> load() async {
    state = state.copyWith(isLoading: true, errorMessage: null);

    final results = await Future.wait([
      _repository.getProfile(),
      _repository.getApiToken(),
    ]);

    final profileRes = results[0];
    final tokenRes = results[1];

    state = state.copyWith(
      isLoading: false,
      profile: profileRes.success ? profileRes.data as ProfileModel? : state.profile,
      apiToken: tokenRes.success ? tokenRes.data as String? : state.apiToken,
      errorMessage: !profileRes.success ? profileRes.error : null,
    );
  }

  Future<bool> saveProfile(ProfileModel updated) async {
    state = state.copyWith(isUpdating: true, errorMessage: null);
    final res = await _repository.updateProfile(updated.toPutJson());

    if (res.success && res.data != null) {
      final base = state.profile ?? updated;
      final merged = base.mergeFromPutResponse(
        res.data!,
        submittedName: updated.name,
      );
      state = state.copyWith(
        isUpdating: false,
        profile: merged,
        errorMessage: null,
      );
      return true;
    } else {
      state = state.copyWith(
        isUpdating: false,
        errorMessage: res.error ?? "Failed to update profile",
      );
      return false;
    }
  }

  ProfileModel? _requireLoadedProfile() {
    final current = state.profile;
    if (current == null) {
      state = state.copyWith(
        errorMessage:
            'Profile not loaded yet. Please pull to refresh and try again.',
      );
      return null;
    }
    return current;
  }

  Future<bool> updateRoles(List<String> targetRoles) async {
    final current = _requireLoadedProfile();
    if (current == null) return false;
    return saveProfile(current.copyWith(targetRoles: targetRoles));
  }

  Future<bool> updatePersonalInfo({
    required String name,
    String? phone,
    String? location,
    String? jobType,
    String? linkedinUrl,
    String? portfolioUrl,
    String? githubUrl,
    String? summary,
  }) async {
    final current = _requireLoadedProfile();
    if (current == null) return false;
    return saveProfile(
      current.copyWith(
        name: name.trim(),
        phone: phone?.trim() ?? '',
        location: location?.trim() ?? '',
        jobType: jobType?.trim() ?? '',
        linkedinUrl: linkedinUrl?.trim() ?? '',
        portfolioUrl: portfolioUrl?.trim() ?? '',
        githubUrl: githubUrl?.trim() ?? '',
        summary: summary?.trim() ?? '',
      ),
    );
  }

  Future<bool> updateSkills(List<String> skills) async {
    final current = _requireLoadedProfile();
    if (current == null) return false;
    return saveProfile(current.copyWith(skills: skills));
  }

  Future<bool> addSkill(String skill) async {
    final trimmed = skill.trim();
    if (trimmed.isEmpty) return false;
    final current = _requireLoadedProfile();
    if (current == null) return false;
    final exists = current.skills.any(
      (s) => s.toLowerCase() == trimmed.toLowerCase(),
    );
    if (exists) return true;
    return updateSkills([...current.skills, trimmed]);
  }

  Future<bool> removeSkill(String skill) async {
    final current = _requireLoadedProfile();
    if (current == null) return false;
    return updateSkills(
      current.skills.where((s) => s != skill).toList(),
    );
  }

  Future<bool> updateExperience(List<Map<String, dynamic>> experience) async {
    final current = _requireLoadedProfile();
    if (current == null) return false;
    return saveProfile(current.copyWith(experience: experience));
  }

  Future<bool> updateEducation(List<Map<String, dynamic>> education) async {
    final current = _requireLoadedProfile();
    if (current == null) return false;
    return saveProfile(current.copyWith(education: education));
  }

  Future<bool> updatePreferences(JobPreferencesModel preferences) async {
    final current = _requireLoadedProfile();
    if (current == null) return false;
    return saveProfile(current.copyWith(preferences: preferences));
  }

  Future<bool> regenerateToken() async {
    state = state.copyWith(isRegeneratingToken: true, errorMessage: null);
    final res = await _repository.regenerateApiToken();

    if (res.success && res.data != null) {
      state = state.copyWith(
        isRegeneratingToken: false,
        apiToken: res.data,
        errorMessage: null,
      );
      return true;
    } else {
      state = state.copyWith(
        isRegeneratingToken: false,
        errorMessage: res.error ?? "Failed to regenerate token",
      );
      return false;
    }
  }
}
