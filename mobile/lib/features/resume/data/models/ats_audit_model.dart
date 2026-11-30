class AtsAuditModel {
  final int overallScore;
  final int formatScore;
  final int keywordScore;
  final int impactScore;
  final int quantificationScore;
  final List<String> recommendations;
  final List<String> keywordsFound;
  final List<String> missingKeywords;
  final String? formattingNotes;
  final List<String> details;

  const AtsAuditModel({
    required this.overallScore,
    required this.formatScore,
    required this.keywordScore,
    required this.impactScore,
    required this.quantificationScore,
    this.recommendations = const [],
    this.keywordsFound = const [],
    this.missingKeywords = const [],
    this.formattingNotes,
    this.details = const [],
  });

  static List<String> _parseStringList(dynamic raw) {
    if (raw == null) return const [];
    if (raw is List) return raw.map((e) => e.toString()).toList();
    return const [];
  }

  static ({
    List<String> details,
    List<String> keywordsFound,
    List<String> missingKeywords,
    String? formattingNotes,
  }) _parseDetails(dynamic rawDetails, Map<String, dynamic> parent) {
    if (rawDetails is List) {
      return (
        details: _parseStringList(rawDetails),
        keywordsFound: _parseStringList(parent['keywordsFound']),
        missingKeywords: _parseStringList(parent['missingKeywords']),
        formattingNotes: parent['formattingNotes'] as String?,
      );
    }

    if (rawDetails is Map) {
      final detailsMap = Map<String, dynamic>.from(rawDetails);
      return (
        details: const [],
        keywordsFound: _parseStringList(detailsMap['keywordsFound']),
        missingKeywords: _parseStringList(detailsMap['missingKeywords']),
        formattingNotes: detailsMap['formattingNotes'] as String?,
      );
    }

    return (
      details: const [],
      keywordsFound: _parseStringList(parent['keywordsFound']),
      missingKeywords: _parseStringList(parent['missingKeywords']),
      formattingNotes: parent['formattingNotes'] as String?,
    );
  }

  factory AtsAuditModel.fromJson(Map<String, dynamic> json) {
    final parsedDetails = _parseDetails(json['details'], json);

    return AtsAuditModel(
      overallScore: (json['overallScore'] as num?)?.toInt() ?? 0,
      formatScore: (json['formatScore'] as num?)?.toInt() ?? 0,
      keywordScore: (json['keywordScore'] as num?)?.toInt() ?? 0,
      impactScore: (json['impactScore'] as num?)?.toInt() ?? 0,
      quantificationScore: (json['quantificationScore'] as num?)?.toInt() ?? 0,
      recommendations: _parseStringList(json['recommendations']),
      keywordsFound: parsedDetails.keywordsFound,
      missingKeywords: parsedDetails.missingKeywords,
      formattingNotes: parsedDetails.formattingNotes,
      details: parsedDetails.details,
    );
  }

  factory AtsAuditModel.fromProfileData({
    required int? atsScore,
    required dynamic atsBreakdown,
    required dynamic recommendations,
  }) {
    Map<String, dynamic> breakdownMap = {};
    if (atsBreakdown is Map) {
      breakdownMap = Map<String, dynamic>.from(atsBreakdown);
    }

    final overall =
        atsScore ?? (breakdownMap['overallScore'] as num?)?.toInt() ?? 0;
    final format = (breakdownMap['formatScore'] as num?)?.toInt() ??
        (overall > 0 ? (overall * 0.95).toInt() : 0);
    final keyword = (breakdownMap['keywordScore'] as num?)?.toInt() ??
        (overall > 0 ? (overall * 0.9).toInt() : 0);
    final impact = (breakdownMap['impactScore'] as num?)?.toInt() ??
        (overall > 0 ? (overall * 0.85).toInt() : 0);
    final quant = (breakdownMap['quantificationScore'] as num?)?.toInt() ??
        (overall > 0 ? (overall * 0.8).toInt() : 0);

    final parsedDetails =
        _parseDetails(breakdownMap['details'], breakdownMap);

    return AtsAuditModel(
      overallScore: overall,
      formatScore: format,
      keywordScore: keyword,
      impactScore: impact,
      quantificationScore: quant,
      recommendations: _parseStringList(recommendations),
      keywordsFound: parsedDetails.keywordsFound,
      missingKeywords: parsedDetails.missingKeywords,
      formattingNotes: parsedDetails.formattingNotes,
      details: parsedDetails.details,
    );
  }
}
