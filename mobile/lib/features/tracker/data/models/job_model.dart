class JobModel {
  final String id;
  final String title;
  final String? company;
  final String? location;
  final String? salary;
  final String? jobType;
  final String? description;
  final String? requirements;
  final String? sourceUrl;
  final int? matchScore;
  final bool isBookmarked;
  final DateTime? createdAt;

  // Extended fields for Jobs & Detail modules
  final String? source;
  final DateTime? updatedAt;
  final List<Map<String, dynamic>> applications;
  final List<Map<String, dynamic>> generatedContents;
  final int applicationsCount;
  final List<String> skills;

  const JobModel({
    required this.id,
    required this.title,
    this.company,
    this.location,
    this.salary,
    this.jobType,
    this.description,
    this.requirements,
    this.sourceUrl,
    this.matchScore,
    this.isBookmarked = false,
    this.createdAt,
    this.source,
    this.updatedAt,
    this.applications = const [],
    this.generatedContents = const [],
    this.applicationsCount = 0,
    this.skills = const [],
  });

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

  bool get isApplied => applications.any((a) {
        final s = a['status']?.toString().toLowerCase().trim() ?? '';
        return _appliedStatuses.contains(s);
      });

  String? get latestApplicationStatus =>
      applications.isNotEmpty ? applications.first['status']?.toString() : null;

  List<String> get requirementsList {
    final raw = requirements?.trim();
    if (raw == null || raw.isEmpty) return const [];

    final List<String> parts;
    if (raw.startsWith('[') && raw.endsWith(']') && !raw.contains('\n')) {
      parts = raw.substring(1, raw.length - 1).split(',');
    } else {
      parts = raw.split('\n');
    }

    return parts
        .map((line) => line.replaceFirst(RegExp(r'^\s*[•\-\*]\s*'), '').trim())
        .where((line) => line.isNotEmpty)
        .toList();
  }

  static List<Map<String, dynamic>> _parseMapList(dynamic raw) {
    if (raw is! List) return const [];
    return raw
        .whereType<Map>()
        .map((e) => Map<String, dynamic>.from(e))
        .toList();
  }

  static List<String> _parseSkills(dynamic rawSkills, dynamic rawRequirements) {
    final seen = <String>{};
    final result = <String>[];

    void addToken(String token) {
      final cleaned = token.replaceFirst(RegExp(r'^\s*[•\-\*]\s*'), '').trim();
      if (cleaned.isEmpty) return;
      final lower = cleaned.toLowerCase();
      if (seen.add(lower)) {
        result.add(cleaned);
      }
    }

    if (rawSkills is List && rawSkills.isNotEmpty) {
      for (final item in rawSkills) {
        addToken(item.toString());
      }
      return result;
    }

    if (rawRequirements is List) {
      for (final item in rawRequirements) {
        final s = item.toString().trim();
        if (s.length <= 45) addToken(s);
      }
      return result;
    }

    if (rawRequirements is String && rawRequirements.trim().isNotEmpty) {
      var text = rawRequirements.trim();
      if (text.startsWith('[') && text.endsWith(']') && !text.contains('\n')) {
        text = text.substring(1, text.length - 1);
      }
      final tokens = text.split(RegExp(r'[\n,;]+'));
      for (final t in tokens) {
        final cleaned = t.replaceFirst(RegExp(r'^\s*[•\-\*]\s*'), '').trim();
        if (cleaned.isNotEmpty && cleaned.length <= 45) {
          addToken(cleaned);
        }
      }
    }

    return result;
  }

  factory JobModel.fromJson(Map<String, dynamic> json) {
    final parsedApplications = _parseMapList(json['applications']);
    final parsedGenerated = _parseMapList(json['generatedContents']);
    final countMap = json['_count'];
    final parsedCount = (countMap is Map
            ? (countMap['applications'] as num?)?.toInt()
            : null) ??
        (json['applicationsCount'] as num?)?.toInt() ??
        parsedApplications.length;

    return JobModel(
      id: json['id'] as String,
      title: json['title'] as String? ?? 'Untitled Role',
      company: json['company'] as String?,
      location: json['location'] as String?,
      salary: json['salary'] as String?,
      jobType: json['jobType'] as String?,
      description: json['description'] as String?,
      requirements: json['requirements'] is String
          ? json['requirements'] as String
          : json['requirements']?.toString(),
      sourceUrl: json['sourceUrl'] as String?,
      matchScore: (json['matchScore'] as num?)?.toInt(),
      isBookmarked: json['isBookmarked'] as bool? ?? false,
      createdAt: json['createdAt'] is String
          ? DateTime.tryParse(json['createdAt'] as String)
          : null,
      source: json['source'] as String?,
      updatedAt: json['updatedAt'] is String
          ? DateTime.tryParse(json['updatedAt'] as String)
          : null,
      applications: parsedApplications,
      generatedContents: parsedGenerated,
      applicationsCount: parsedCount,
      skills: _parseSkills(json['skills'], json['requirements']),
    );
  }

  JobModel copyWith({
    String? id,
    String? title,
    String? company,
    String? location,
    String? salary,
    String? jobType,
    String? description,
    String? requirements,
    String? sourceUrl,
    int? matchScore,
    bool? isBookmarked,
    DateTime? createdAt,
    String? source,
    DateTime? updatedAt,
    List<Map<String, dynamic>>? applications,
    List<Map<String, dynamic>>? generatedContents,
    int? applicationsCount,
    List<String>? skills,
  }) {
    return JobModel(
      id: id ?? this.id,
      title: title ?? this.title,
      company: company ?? this.company,
      location: location ?? this.location,
      salary: salary ?? this.salary,
      jobType: jobType ?? this.jobType,
      description: description ?? this.description,
      requirements: requirements ?? this.requirements,
      sourceUrl: sourceUrl ?? this.sourceUrl,
      matchScore: matchScore ?? this.matchScore,
      isBookmarked: isBookmarked ?? this.isBookmarked,
      createdAt: createdAt ?? this.createdAt,
      source: source ?? this.source,
      updatedAt: updatedAt ?? this.updatedAt,
      applications: applications ?? this.applications,
      generatedContents: generatedContents ?? this.generatedContents,
      applicationsCount: applicationsCount ?? this.applicationsCount,
      skills: skills ?? this.skills,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'company': company,
      'location': location,
      'salary': salary,
      'jobType': jobType,
      'description': description,
      'requirements': requirements,
      'sourceUrl': sourceUrl,
      'matchScore': matchScore,
      'isBookmarked': isBookmarked,
      if (createdAt != null) 'createdAt': createdAt!.toIso8601String(),
      if (source != null) 'source': source,
      if (updatedAt != null) 'updatedAt': updatedAt!.toIso8601String(),
      if (applications.isNotEmpty) 'applications': applications,
      if (generatedContents.isNotEmpty) 'generatedContents': generatedContents,
      if (applicationsCount > 0) 'applicationsCount': applicationsCount,
      if (skills.isNotEmpty) 'skills': skills,
    };
  }
}
