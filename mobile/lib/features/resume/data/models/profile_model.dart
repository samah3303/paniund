class JobPreferencesModel {
  final List<String> platforms;
  final List<String> locations;
  final List<String> workModes;
  final String? minSalary;
  final String? experienceLevel;
  final String? preferredTone;

  const JobPreferencesModel({
    this.platforms = const [],
    this.locations = const [],
    this.workModes = const [],
    this.minSalary,
    this.experienceLevel,
    this.preferredTone,
  });

  factory JobPreferencesModel.fromJson(Map<String, dynamic> json) {
    List<String> parseStringList(dynamic val) {
      if (val == null) return const [];
      if (val is List) return val.map((e) => e.toString()).toList();
      return const [];
    }

    return JobPreferencesModel(
      platforms: parseStringList(json['platforms']),
      locations: parseStringList(json['locations']),
      workModes: parseStringList(json['workModes']),
      minSalary: json['minSalary']?.toString(),
      experienceLevel: json['experienceLevel']?.toString(),
      preferredTone: json['preferredTone']?.toString(),
    );
  }

  Map<String, dynamic> toJson() {
    final trimmedTone = preferredTone?.trim();
    return {
      'platforms': platforms,
      'locations': locations,
      'workModes': workModes,
      'minSalary': minSalary,
      'experienceLevel': experienceLevel,
      if (trimmedTone != null && trimmedTone.isNotEmpty)
        'preferredTone': trimmedTone,
    };
  }

  JobPreferencesModel copyWith({
    List<String>? platforms,
    List<String>? locations,
    List<String>? workModes,
    String? minSalary,
    String? experienceLevel,
    String? preferredTone,
  }) {
    return JobPreferencesModel(
      platforms: platforms ?? this.platforms,
      locations: locations ?? this.locations,
      workModes: workModes ?? this.workModes,
      minSalary: minSalary ?? this.minSalary,
      experienceLevel: experienceLevel ?? this.experienceLevel,
      preferredTone: preferredTone ?? this.preferredTone,
    );
  }

  static bool _stringListEquals(List<String> a, List<String> b) {
    if (identical(a, b)) return true;
    if (a.length != b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (a[i] != b[i]) return false;
    }
    return true;
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is JobPreferencesModel &&
        _stringListEquals(other.platforms, platforms) &&
        _stringListEquals(other.locations, locations) &&
        _stringListEquals(other.workModes, workModes) &&
        other.minSalary == minSalary &&
        other.experienceLevel == experienceLevel &&
        other.preferredTone == preferredTone;
  }

  @override
  int get hashCode => Object.hash(
        Object.hashAll(platforms),
        Object.hashAll(locations),
        Object.hashAll(workModes),
        minSalary,
        experienceLevel,
        preferredTone,
      );
}

class ProfileModel {
  final String id;
  final String? name;
  final String email;
  final String? phone;
  final String? location;
  final String? summary;
  final List<String> targetRoles;
  final List<String> skills;
  final List<Map<String, dynamic>> experience;
  final List<Map<String, dynamic>> education;
  final String? resumeFileName;
  final int? atsScore;
  final dynamic atsBreakdown;
  final List<String> recommendations;
  final String? jobType;
  final String? linkedinUrl;
  final String? portfolioUrl;
  final String? githubUrl;
  final JobPreferencesModel? preferences;
  final bool onboardingDone;
  final String? telegramChatId;
  final bool radarEnabled;

  const ProfileModel({
    required this.id,
    this.name,
    required this.email,
    this.phone,
    this.location,
    this.summary,
    this.targetRoles = const [],
    this.skills = const [],
    this.experience = const [],
    this.education = const [],
    this.resumeFileName,
    this.atsScore,
    this.atsBreakdown,
    this.recommendations = const [],
    this.jobType,
    this.linkedinUrl,
    this.portfolioUrl,
    this.githubUrl,
    this.preferences,
    this.onboardingDone = false,
    this.telegramChatId,
    this.radarEnabled = false,
  });

  factory ProfileModel.fromJson(Map<String, dynamic> json) {
    List<String> parseStringList(dynamic val) {
      if (val == null) return [];
      if (val is List) return val.map((e) => e.toString()).toList();
      return [];
    }

    List<Map<String, dynamic>> parseMapList(dynamic val) {
      if (val == null) return [];
      if (val is List) {
        return val
            .whereType<Map>()
            .map((e) => Map<String, dynamic>.from(e))
            .toList();
      }
      return [];
    }

    final rawPrefs = json['preferences'];
    final JobPreferencesModel? parsedPreferences = rawPrefs is Map
        ? JobPreferencesModel.fromJson(Map<String, dynamic>.from(rawPrefs))
        : null;

    return ProfileModel(
      id: json['id'] as String? ?? '',
      name: json['name'] as String?,
      email: json['email'] as String? ?? '',
      phone: json['phone'] as String?,
      location: json['location'] as String?,
      summary: json['summary'] as String?,
      targetRoles: parseStringList(json['targetRoles']),
      skills: parseStringList(json['skills']),
      experience: parseMapList(json['experience']),
      education: parseMapList(json['education']),
      resumeFileName: json['resumeFileName'] as String?,
      atsScore: (json['atsScore'] as num?)?.toInt(),
      atsBreakdown: json['atsBreakdown'],
      recommendations: parseStringList(json['recommendations']),
      jobType: json['jobType'] as String?,
      linkedinUrl: json['linkedinUrl'] as String?,
      portfolioUrl: json['portfolioUrl'] as String?,
      githubUrl: json['githubUrl'] as String?,
      preferences: parsedPreferences,
      onboardingDone: json['onboardingDone'] as bool? ?? false,
      telegramChatId: json['telegramChatId'] as String?,
      radarEnabled: json['radarEnabled'] as bool? ?? false,
    );
  }

  ProfileModel copyWith({
    String? id,
    String? name,
    String? email,
    String? phone,
    String? location,
    String? summary,
    List<String>? targetRoles,
    List<String>? skills,
    List<Map<String, dynamic>>? experience,
    List<Map<String, dynamic>>? education,
    String? resumeFileName,
    int? atsScore,
    dynamic atsBreakdown,
    List<String>? recommendations,
    String? jobType,
    String? linkedinUrl,
    String? portfolioUrl,
    String? githubUrl,
    JobPreferencesModel? preferences,
    bool? onboardingDone,
    String? telegramChatId,
    bool? radarEnabled,
  }) {
    return ProfileModel(
      id: id ?? this.id,
      name: name ?? this.name,
      email: email ?? this.email,
      phone: phone ?? this.phone,
      location: location ?? this.location,
      summary: summary ?? this.summary,
      targetRoles: targetRoles ?? this.targetRoles,
      skills: skills ?? this.skills,
      experience: experience ?? this.experience,
      education: education ?? this.education,
      resumeFileName: resumeFileName ?? this.resumeFileName,
      atsScore: atsScore ?? this.atsScore,
      atsBreakdown: atsBreakdown ?? this.atsBreakdown,
      recommendations: recommendations ?? this.recommendations,
      jobType: jobType ?? this.jobType,
      linkedinUrl: linkedinUrl ?? this.linkedinUrl,
      portfolioUrl: portfolioUrl ?? this.portfolioUrl,
      githubUrl: githubUrl ?? this.githubUrl,
      preferences: preferences ?? this.preferences,
      onboardingDone: onboardingDone ?? this.onboardingDone,
      telegramChatId: telegramChatId ?? this.telegramChatId,
      radarEnabled: radarEnabled ?? this.radarEnabled,
    );
  }

  /// Builds the full 14-field payload required by `PUT /api/profile`
  /// (`updateProfileSchema`) so omitted arrays/nullable scalars are never
  /// overwritten with `[]` or `null` in PostgreSQL.
  Map<String, dynamic> toPutJson() {
    final normalizedExperience = experience.map((item) {
      final rawDesc = item['description']?.toString();
      final highlightsText = item['highlights'] is List
          ? (item['highlights'] as List).map((e) => e.toString()).join('\n')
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

    final normalizedEducation = education.map((item) {
      return <String, dynamic>{
        'degree': (item['degree'] ?? '').toString(),
        'institution': (item['institution'] ?? '').toString(),
        'year': (item['year'] ?? '').toString(),
      };
    }).toList();

    final trimmedName = name?.trim();

    return {
      if (trimmedName != null && trimmedName.isNotEmpty) 'name': trimmedName,
      'phone': phone ?? '',
      'location': location ?? '',
      'targetRoles': targetRoles,
      'jobType': jobType ?? '',
      'linkedinUrl': linkedinUrl ?? '',
      'portfolioUrl': portfolioUrl ?? '',
      'githubUrl': githubUrl ?? '',
      'skills': skills,
      'experience': normalizedExperience,
      'education': normalizedEducation,
      'summary': summary ?? '',
      if (preferences != null) 'preferences': preferences!.toJson(),
      'onboardingDone': onboardingDone,
    };
  }

  /// Merges the 14-field response returned by `PUT /api/profile` with
  /// read-only/user fields (`name`, `email`, `atsScore`, `atsBreakdown`,
  /// `recommendations`, `resumeFileName`, `telegramChatId`, `radarEnabled`)
  /// omitted by the backend PUT route.
  ProfileModel mergeFromPutResponse(
    ProfileModel updated, {
    String? submittedName,
  }) {
    final effectiveSubmittedName = submittedName?.trim();
    final resolvedName = (updated.name != null && updated.name!.isNotEmpty)
        ? updated.name
        : (effectiveSubmittedName != null && effectiveSubmittedName.isNotEmpty
            ? effectiveSubmittedName
            : name);

    final hasPutTelegram = updated.telegramChatId != null &&
        updated.telegramChatId!.isNotEmpty;

    return updated.copyWith(
      id: updated.id.isNotEmpty ? updated.id : id,
      name: resolvedName,
      email: updated.email.isNotEmpty ? updated.email : email,
      resumeFileName: updated.resumeFileName ?? resumeFileName,
      atsScore: updated.atsScore ?? atsScore,
      atsBreakdown: updated.atsBreakdown ?? atsBreakdown,
      recommendations: updated.recommendations.isNotEmpty
          ? updated.recommendations
          : recommendations,
      telegramChatId:
          hasPutTelegram ? updated.telegramChatId : telegramChatId,
      radarEnabled: hasPutTelegram ? updated.radarEnabled : radarEnabled,
    );
  }
}
