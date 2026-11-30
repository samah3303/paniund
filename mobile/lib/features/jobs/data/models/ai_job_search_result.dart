import '../../../tracker/data/models/job_model.dart';

class AiJobSearchResult {
  final String? id;
  final String title;
  final String company;
  final String location;
  final String? salary;
  final String jobType;
  final String description;
  final String requirements;
  final String sourceUrl;
  final String source;
  final int matchScore;
  final String? postedDate;
  final List<String> matchedSkills;
  final List<String> missingSkills;
  final String? fitReason;

  const AiJobSearchResult({
    this.id,
    required this.title,
    required this.company,
    required this.location,
    this.salary,
    this.jobType = 'Full-time',
    this.description = '',
    this.requirements = '',
    this.sourceUrl = '',
    this.source = 'ai_search',
    this.matchScore = 70,
    this.postedDate,
    this.matchedSkills = const [],
    this.missingSkills = const [],
    this.fitReason,
  });

  bool get isSaved => id != null && id!.trim().isNotEmpty;

  AiJobSearchResult copyWith({
    String? id,
    String? title,
    String? company,
    String? location,
    String? salary,
    String? jobType,
    String? description,
    String? requirements,
    String? sourceUrl,
    String? source,
    int? matchScore,
    String? postedDate,
    List<String>? matchedSkills,
    List<String>? missingSkills,
    String? fitReason,
  }) {
    return AiJobSearchResult(
      id: id ?? this.id,
      title: title ?? this.title,
      company: company ?? this.company,
      location: location ?? this.location,
      salary: salary ?? this.salary,
      jobType: jobType ?? this.jobType,
      description: description ?? this.description,
      requirements: requirements ?? this.requirements,
      sourceUrl: sourceUrl ?? this.sourceUrl,
      source: source ?? this.source,
      matchScore: matchScore ?? this.matchScore,
      postedDate: postedDate ?? this.postedDate,
      matchedSkills: matchedSkills ?? this.matchedSkills,
      missingSkills: missingSkills ?? this.missingSkills,
      fitReason: fitReason ?? this.fitReason,
    );
  }

  static List<String> _parseStringList(dynamic raw) {
    if (raw is! List) return const [];
    return raw
        .map((e) => e.toString().trim())
        .where((e) => e.isNotEmpty)
        .toList();
  }

  factory AiJobSearchResult.fromJson(Map<String, dynamic> json) {
    final reqRaw = json['requirements'];
    final reqText = reqRaw is List
        ? reqRaw.map((e) => e.toString().trim()).where((e) => e.isNotEmpty).join('\n')
        : (reqRaw?.toString() ?? '');

    return AiJobSearchResult(
      id: json['id']?.toString(),
      title: json['title']?.toString().trim().isNotEmpty == true
          ? json['title'].toString().trim()
          : 'Untitled Role',
      company: json['company']?.toString().trim().isNotEmpty == true
          ? json['company'].toString().trim()
          : 'Enterprise Employer',
      location: json['location']?.toString().trim().isNotEmpty == true
          ? json['location'].toString().trim()
          : 'Remote',
      salary: json['salary']?.toString(),
      jobType: json['jobType']?.toString().trim().isNotEmpty == true
          ? json['jobType'].toString().trim()
          : 'Full-time',
      description: json['description']?.toString() ?? '',
      requirements: reqText,
      sourceUrl: json['sourceUrl']?.toString() ?? '',
      source: json['source']?.toString().trim().isNotEmpty == true
          ? json['source'].toString().trim()
          : 'ai_search',
      matchScore: (json['matchScore'] as num?)?.toInt().clamp(0, 100) ?? 70,
      postedDate: json['postedDate']?.toString(),
      matchedSkills: _parseStringList(json['matchedSkills']),
      missingSkills: _parseStringList(json['missingSkills']),
      fitReason: json['fitReason']?.toString(),
    );
  }

  Map<String, dynamic> toCreateJobPayload() {
    final trimmedSalary = salary?.trim();
    final trimmedReq = requirements.trim();
    final trimmedUrl = sourceUrl.trim();
    final trimmedSource = source.trim();

    return {
      'title': title.trim(),
      'company': company.trim(),
      'location': location.trim(),
      if (trimmedSalary != null && trimmedSalary.isNotEmpty)
        'salary': trimmedSalary,
      'jobType': jobType.trim(),
      'description': description.trim(),
      if (trimmedReq.isNotEmpty) 'requirements': trimmedReq,
      if (trimmedUrl.isNotEmpty) 'sourceUrl': trimmedUrl,
      'source': trimmedSource.isNotEmpty ? trimmedSource : 'ai_search',
      'matchScore': matchScore,
    };
  }

  JobModel toJobModel({String? overrideId}) {
    return JobModel(
      id: overrideId ?? id ?? '',
      title: title,
      company: company,
      location: location,
      salary: salary,
      jobType: jobType,
      description: description,
      requirements: requirements.isNotEmpty ? requirements : null,
      sourceUrl: sourceUrl.isNotEmpty ? sourceUrl : null,
      source: source,
      matchScore: matchScore,
      createdAt: DateTime.now(),
      skills: [...matchedSkills, ...missingSkills],
    );
  }
}

class AiRadarResult {
  final String role;
  final String location;
  final int skillsCount;
  final String? message;
  final List<AiJobSearchResult> jobs;

  const AiRadarResult({
    this.role = '',
    this.location = '',
    this.skillsCount = 0,
    this.message,
    this.jobs = const [],
  });

  factory AiRadarResult.fromJson(Map<String, dynamic> json) {
    final rawJobs = json['jobs'];
    final jobs = rawJobs is List
        ? rawJobs
            .whereType<Map>()
            .map((e) => AiJobSearchResult.fromJson(Map<String, dynamic>.from(e)))
            .toList()
        : const <AiJobSearchResult>[];

    return AiRadarResult(
      role: json['role']?.toString() ?? '',
      location: json['location']?.toString() ?? '',
      skillsCount: (json['skillsCount'] as num?)?.toInt() ?? 0,
      message: json['message']?.toString(),
      jobs: jobs,
    );
  }
}
