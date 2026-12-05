import 'dart:convert';

class BulletUpgrade {
  final String section;
  final String original;
  final String updated;
  final String reason;
  final List<String> keywordsAdded;

  const BulletUpgrade({
    required this.section,
    required this.original,
    required this.updated,
    required this.reason,
    this.keywordsAdded = const [],
  });

  BulletUpgrade copyWith({
    String? section,
    String? original,
    String? updated,
    String? reason,
    List<String>? keywordsAdded,
  }) {
    return BulletUpgrade(
      section: section ?? this.section,
      original: original ?? this.original,
      updated: updated ?? this.updated,
      reason: reason ?? this.reason,
      keywordsAdded: keywordsAdded ?? this.keywordsAdded,
    );
  }

  factory BulletUpgrade.fromJson(Map<String, dynamic> json) {
    final rawKeywords = json['keywordsAdded'];
    final keywords = rawKeywords is List
        ? rawKeywords
            .map((e) => e.toString().trim())
            .where((e) => e.isNotEmpty)
            .toList()
        : const <String>[];

    return BulletUpgrade(
      section: json['section']?.toString().trim().isNotEmpty == true
          ? json['section'].toString().trim()
          : 'Experience',
      original: json['original']?.toString() ?? '',
      updated: json['updated']?.toString() ?? '',
      reason: json['reason']?.toString() ?? '',
      keywordsAdded: keywords,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'section': section,
      'original': original,
      'updated': updated,
      'reason': reason,
      'keywordsAdded': keywordsAdded,
    };
  }
}

class NewPointToAdd {
  final String section;
  final String suggestedBullet;
  final String targetedRequirement;
  final String reason;

  const NewPointToAdd({
    required this.section,
    required this.suggestedBullet,
    required this.targetedRequirement,
    required this.reason,
  });

  factory NewPointToAdd.fromJson(Map<String, dynamic> json) {
    return NewPointToAdd(
      section: json['section']?.toString().trim().isNotEmpty == true
          ? json['section'].toString().trim()
          : 'Experience',
      suggestedBullet: json['suggestedBullet']?.toString() ?? '',
      targetedRequirement: json['targetedRequirement']?.toString() ?? '',
      reason: json['reason']?.toString() ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'section': section,
      'suggestedBullet': suggestedBullet,
      'targetedRequirement': targetedRequirement,
      'reason': reason,
    };
  }
}

class SummaryUpgrade {
  final String suggestedSummary;
  final String reason;

  const SummaryUpgrade({
    required this.suggestedSummary,
    required this.reason,
  });

  SummaryUpgrade copyWith({
    String? suggestedSummary,
    String? reason,
  }) {
    return SummaryUpgrade(
      suggestedSummary: suggestedSummary ?? this.suggestedSummary,
      reason: reason ?? this.reason,
    );
  }

  factory SummaryUpgrade.fromJson(Map<String, dynamic> json) {
    return SummaryUpgrade(
      suggestedSummary: json['suggestedSummary']?.toString() ?? '',
      reason: json['reason']?.toString() ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'suggestedSummary': suggestedSummary,
      'reason': reason,
    };
  }
}

class ResumeSuggestion {
  final String section;
  final String current;
  final String suggested;
  final String reason;

  const ResumeSuggestion({
    required this.section,
    required this.current,
    required this.suggested,
    required this.reason,
  });

  factory ResumeSuggestion.fromJson(Map<String, dynamic> json) {
    return ResumeSuggestion(
      section: json['section']?.toString().trim().isNotEmpty == true
          ? json['section'].toString().trim()
          : 'Experience',
      current: json['current']?.toString() ?? '',
      suggested: json['suggested']?.toString() ?? '',
      reason: json['reason']?.toString() ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'section': section,
      'current': current,
      'suggested': suggested,
      'reason': reason,
    };
  }
}

class ResumeUpdatesModel {
  final int atsScoreForJob;
  final List<String> missingSkills;
  final List<BulletUpgrade> bulletUpgrades;
  final List<NewPointToAdd> newPointsToAdd;
  final SummaryUpgrade? summaryUpgrade;
  final List<ResumeSuggestion> suggestions;

  const ResumeUpdatesModel({
    this.atsScoreForJob = 65,
    this.missingSkills = const [],
    this.bulletUpgrades = const [],
    this.newPointsToAdd = const [],
    this.summaryUpgrade,
    this.suggestions = const [],
  });

  ResumeUpdatesModel copyWith({
    int? atsScoreForJob,
    List<String>? missingSkills,
    List<BulletUpgrade>? bulletUpgrades,
    List<NewPointToAdd>? newPointsToAdd,
    SummaryUpgrade? summaryUpgrade,
    List<ResumeSuggestion>? suggestions,
  }) {
    return ResumeUpdatesModel(
      atsScoreForJob: atsScoreForJob ?? this.atsScoreForJob,
      missingSkills: missingSkills ?? this.missingSkills,
      bulletUpgrades: bulletUpgrades ?? this.bulletUpgrades,
      newPointsToAdd: newPointsToAdd ?? this.newPointsToAdd,
      summaryUpgrade: summaryUpgrade ?? this.summaryUpgrade,
      suggestions: suggestions ?? this.suggestions,
    );
  }

  static String _stripMarkdownFences(String raw) {
    final trimmed = raw.trim();
    final fenceMatch = RegExp(
      r'```(?:[a-zA-Z0-9_-]*)?\s*([\s\S]*?)```',
      caseSensitive: false,
    ).firstMatch(trimmed);
    if (fenceMatch != null) {
      return fenceMatch.group(1)!.trim();
    }
    if (trimmed.startsWith('```')) {
      var stripped = trimmed.replaceFirst(RegExp(r'^```[a-zA-Z0-9_-]*\r?\n?'), '');
      if (stripped.endsWith('```')) {
        stripped = stripped.substring(0, stripped.length - 3);
      }
      return stripped.trim();
    }
    return trimmed;
  }

  static Map<String, dynamic>? _decodeJsonMap(String raw) {
    final cleaned = _stripMarkdownFences(raw);
    if (cleaned.isEmpty) return null;
    try {
      final decoded = jsonDecode(cleaned);
      if (decoded is Map) {
        return Map<String, dynamic>.from(decoded);
      }
    } catch (_) {}

    final firstBrace = raw.indexOf('{');
    final lastBrace = raw.lastIndexOf('}');
    if (firstBrace != -1 && lastBrace > firstBrace) {
      final candidate = raw.substring(firstBrace, lastBrace + 1);
      try {
        final decoded = jsonDecode(candidate);
        if (decoded is Map) {
          return Map<String, dynamic>.from(decoded);
        }
      } catch (_) {}
    }
    return null;
  }

  static ResumeUpdatesModel? tryParse(dynamic raw) {
    if (raw == null) return null;
    if (raw is String) {
      final decoded = _decodeJsonMap(raw);
      if (decoded == null) return null;
      return ResumeUpdatesModel.fromJson(decoded);
    }
    if (raw is Map) {
      return ResumeUpdatesModel.fromJson(Map<String, dynamic>.from(raw));
    }
    return null;
  }

  factory ResumeUpdatesModel.fromJson(Map<String, dynamic> json) {
    Map<String, dynamic> resolved = Map<String, dynamic>.from(json);

    const structuredKeys = {
      'atsScoreForJob',
      'missingSkills',
      'bulletUpgrades',
      'newPointsToAdd',
      'summaryUpgrade',
      'suggestions',
    };

    final hasTopLevelStructured =
        structuredKeys.any((k) => resolved.containsKey(k) && resolved[k] != null);

    if (resolved.containsKey('content') && resolved['content'] != null) {
      final rawContent = resolved['content'];
      Map<String, dynamic>? contentMap;
      if (rawContent is Map) {
        contentMap = Map<String, dynamic>.from(rawContent);
      } else if (rawContent is String) {
        contentMap = _decodeJsonMap(rawContent);
      }

      if (contentMap != null) {
        if (!hasTopLevelStructured) {
          resolved = contentMap;
        } else {
          for (final entry in contentMap.entries) {
            resolved.putIfAbsent(entry.key, () => entry.value);
          }
        }
      }
    }

    final atsScore =
        (resolved['atsScoreForJob'] as num?)?.toInt().clamp(0, 100) ?? 65;

    final rawMissing = resolved['missingSkills'];
    final missingSkills = rawMissing is List
        ? rawMissing
            .map((e) => e.toString().trim())
            .where((e) => e.isNotEmpty)
            .toList()
        : const <String>[];

    final rawSuggestions = resolved['suggestions'];
    final suggestions = rawSuggestions is List
        ? rawSuggestions
            .whereType<Map>()
            .map((e) => ResumeSuggestion.fromJson(Map<String, dynamic>.from(e)))
            .toList()
        : const <ResumeSuggestion>[];

    final rawBullets = resolved['bulletUpgrades'];
    var bulletUpgrades = rawBullets is List
        ? rawBullets
            .whereType<Map>()
            .map((e) => BulletUpgrade.fromJson(Map<String, dynamic>.from(e)))
            .toList()
        : const <BulletUpgrade>[];

    if (bulletUpgrades.isEmpty && suggestions.isNotEmpty) {
      bulletUpgrades = suggestions
          .map(
            (s) => BulletUpgrade(
              section: s.section,
              original: s.current,
              updated: s.suggested,
              reason: s.reason,
            ),
          )
          .toList();
    }

    final rawNewPoints = resolved['newPointsToAdd'];
    final newPointsToAdd = rawNewPoints is List
        ? rawNewPoints
            .whereType<Map>()
            .map((e) => NewPointToAdd.fromJson(Map<String, dynamic>.from(e)))
            .toList()
        : const <NewPointToAdd>[];

    SummaryUpgrade? summaryUpgrade;
    final rawSummary = resolved['summaryUpgrade'];
    if (rawSummary is Map && rawSummary['suggestedSummary'] is String) {
      summaryUpgrade =
          SummaryUpgrade.fromJson(Map<String, dynamic>.from(rawSummary));
    }

    return ResumeUpdatesModel(
      atsScoreForJob: atsScore,
      missingSkills: missingSkills,
      bulletUpgrades: bulletUpgrades,
      newPointsToAdd: newPointsToAdd,
      summaryUpgrade: summaryUpgrade,
      suggestions: suggestions,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'atsScoreForJob': atsScoreForJob,
      'missingSkills': missingSkills,
      'bulletUpgrades': bulletUpgrades.map((e) => e.toJson()).toList(),
      'newPointsToAdd': newPointsToAdd.map((e) => e.toJson()).toList(),
      if (summaryUpgrade != null) 'summaryUpgrade': summaryUpgrade!.toJson(),
      'suggestions': suggestions.map((e) => e.toJson()).toList(),
    };
  }

  String toMarkdown({required String jobTitle, String? company}) {
    final buffer = StringBuffer();
    final targetLabel = (company != null && company.trim().isNotEmpty)
        ? '$jobTitle at $company'
        : jobTitle;
    buffer.writeln('# Resume Optimization Plan — $targetLabel');
    buffer.writeln('**ATS Match Potential:** $atsScoreForJob%');
    buffer.writeln();

    if (missingSkills.isNotEmpty) {
      buffer.writeln('## Missing Target Keywords');
      buffer.writeln(missingSkills.map((s) => '- $s').join('\n'));
      buffer.writeln();
    }

    if (summaryUpgrade != null &&
        summaryUpgrade!.suggestedSummary.trim().isNotEmpty) {
      buffer.writeln('## Tailored Professional Summary');
      buffer.writeln(summaryUpgrade!.suggestedSummary.trim());
      if (summaryUpgrade!.reason.trim().isNotEmpty) {
        buffer.writeln('_Why this works: ${summaryUpgrade!.reason.trim()}_');
      }
      buffer.writeln();
    }

    if (bulletUpgrades.isNotEmpty) {
      buffer.writeln('## Bullet Point Upgrades');
      for (final b in bulletUpgrades) {
        buffer.writeln('### ${b.section}');
        if (b.original.trim().isNotEmpty) {
          buffer.writeln('- **Old:** ~~${b.original.trim()}~~');
        }
        buffer.writeln('- **Updated:** ${b.updated.trim()}');
        if (b.keywordsAdded.isNotEmpty) {
          buffer.writeln('- **Keywords:** ${b.keywordsAdded.join(', ')}');
        }
        if (b.reason.trim().isNotEmpty) {
          buffer.writeln('- **Why:** ${b.reason.trim()}');
        }
        buffer.writeln();
      }
    }

    if (newPointsToAdd.isNotEmpty) {
      buffer.writeln('## New Points to Add');
      for (final n in newPointsToAdd) {
        buffer.writeln('- **[${n.section}]** ${n.suggestedBullet.trim()}');
        if (n.targetedRequirement.trim().isNotEmpty) {
          buffer.writeln('  - Target: ${n.targetedRequirement.trim()}');
        }
        if (n.reason.trim().isNotEmpty) {
          buffer.writeln('  - Strategy: ${n.reason.trim()}');
        }
      }
    }

    return buffer.toString().trim();
  }
}
