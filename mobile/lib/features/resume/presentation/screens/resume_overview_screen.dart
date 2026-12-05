import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/router/route_names.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/ats_score_meter.dart';
import '../../../../shared/widgets/loading_indicator.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../controllers/resume_controller.dart';
import '../widgets/dimensional_score_bar.dart';
import '../widgets/recommendation_card.dart';
import '../widgets/skills_wrap.dart';

class ResumeOverviewScreen extends ConsumerWidget {
  const ResumeOverviewScreen({super.key});

  Widget _buildErrorBanner(BuildContext context, String message, bool isDark) {
    final errorColor = isDark ? NordicColors.darkError : NordicColors.error;
    final errorBg =
        isDark ? NordicColors.darkScoreLowBg : NordicColors.scoreLowBg;
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: errorBg,
        borderRadius: BorderRadius.circular(4),
        border: Border.all(color: errorColor.withValues(alpha: 0.35)),
      ),
      child: Row(
        children: [
          Icon(Icons.error_outline_rounded, size: 18, color: errorColor),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              message,
              style: TextStyle(
                fontSize: 12,
                color: errorColor,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final resumeState = ref.watch(resumeControllerProvider);
    final audit = resumeState.audit;
    final profile = resumeState.profile;
    final isDark = NordicColors.isDark(context);
    final accentColor = NordicColors.accentOf(context);

    ref.listen<ResumeState>(resumeControllerProvider, (previous, next) {
      final err = next.errorMessage;
      if (!next.isLoading &&
          err != null &&
          err.isNotEmpty &&
          err != previous?.errorMessage &&
          next.audit != null &&
          next.audit!.overallScore > 0 &&
          context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(err),
            backgroundColor: isDark ? NordicColors.darkError : NordicColors.error,
            duration: const Duration(seconds: 3),
          ),
        );
      }
    });

    if (resumeState.isLoading && audit == null) {
      return Scaffold(
        backgroundColor: NordicColors.canvasOf(context),
        appBar: AppBar(title: const Text("ATS Resume Audit")),
        body: const LoadingIndicator(message: "Loading ATS analysis..."),
      );
    }

    if (audit == null || audit.overallScore == 0) {
      return Scaffold(
        backgroundColor: NordicColors.canvasOf(context),
        appBar: AppBar(title: const Text("ATS Resume Audit")),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                if (resumeState.errorMessage != null &&
                    resumeState.errorMessage!.isNotEmpty) ...[
                  _buildErrorBanner(context, resumeState.errorMessage!, isDark),
                  const SizedBox(height: 16),
                ],
                Icon(
                  Icons.description_outlined,
                  size: 56,
                  color: NordicColors.textSecondaryOf(context),
                ),
                const SizedBox(height: 16),
                Text("No Resume Uploaded", style: NordicTypography.h2),
                const SizedBox(height: 6),
                Text(
                  "Upload your resume to receive a comprehensive ATS match audit and algorithmic optimization tips.",
                  style: NordicTypography.bodySmallMuted(context),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 24),
                NordicButton(
                  label: "Upload Resume Now",
                  variant: NordicButtonVariant.primary,
                  onPressed: () => context.push(RouteNames.resumeUpload),
                ),
              ],
            ),
          ),
        ),
      );
    }

    return Scaffold(
      backgroundColor: NordicColors.canvasOf(context),
      appBar: AppBar(
        title: const Text("ATS Audit Report"),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded),
            tooltip: "Re-analyze",
            onPressed: resumeState.isLoading
                ? null
                : () => ref.read(resumeControllerProvider.notifier).reAnalyze(),
          ),
        ],
      ),
      body: Column(
        children: [
          if (resumeState.isLoading)
            LinearProgressIndicator(
              minHeight: 3,
              backgroundColor: NordicColors.borderOf(context),
              valueColor: AlwaysStoppedAnimation<Color>(accentColor),
            ),
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (resumeState.errorMessage != null &&
                      resumeState.errorMessage!.isNotEmpty) ...[
                    _buildErrorBanner(
                      context,
                      resumeState.errorMessage!,
                      isDark,
                    ),
                    const SizedBox(height: 16),
                  ],
                  // Master ATS Score Gauge Card
                  NordicCard(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 22,
                    ),
                    leftAccentColor: NordicColors.getScoreColor(
                      audit.overallScore,
                      isDark: isDark,
                    ),
                    child: Column(
                      children: [
                        AtsScoreMeter(
                          score: audit.overallScore,
                          size: 150,
                        ),
                        const SizedBox(height: 14),
                        if (profile?.resumeFileName != null)
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: isDark
                                  ? NordicColors.darkSurfaceElevated
                                  : NordicColors.surfaceSecondary,
                              borderRadius: BorderRadius.circular(4),
                              border: Border.all(
                                color: NordicColors.borderOf(context),
                              ),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  Icons.attach_file_rounded,
                                  size: 14,
                                  color: accentColor,
                                ),
                                const SizedBox(width: 4),
                                Flexible(
                                  child: Text(
                                    profile!.resumeFileName!,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w600,
                                      color: accentColor,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                      ],
                    ),
                  ),
            const SizedBox(height: 20),

            // Dimensional Breakdown
            Text("Dimensional Breakdown", style: NordicTypography.h3),
            const SizedBox(height: 10),
            NordicCard(
              child: Column(
                children: [
                  DimensionalScoreBar(
                    label: "Domain Keywords & Coverage",
                    score: audit.keywordScore,
                    weightDescription:
                        "35% of overall score • Industry-specific terminology",
                    icon: Icons.key_rounded,
                  ),
                  const SizedBox(height: 14),
                  Divider(color: NordicColors.borderOf(context)),
                  const SizedBox(height: 14),
                  DimensionalScoreBar(
                    label: "Structural & Format Compliance",
                    score: audit.formatScore,
                    weightDescription:
                        "25% of overall score • Parser readability & standard headers",
                    icon: Icons.view_headline_rounded,
                  ),
                  const SizedBox(height: 14),
                  Divider(color: NordicColors.borderOf(context)),
                  const SizedBox(height: 14),
                  DimensionalScoreBar(
                    label: "Action Verbs & Seniority Impact",
                    score: audit.impactScore,
                    weightDescription:
                        "25% of overall score • Dynamic verbs & leadership syntax",
                    icon: Icons.bolt_rounded,
                  ),
                  const SizedBox(height: 14),
                  Divider(color: NordicColors.borderOf(context)),
                  const SizedBox(height: 14),
                  DimensionalScoreBar(
                    label: "Quantification & Measurable Metrics",
                    score: audit.quantificationScore,
                    weightDescription:
                        r"15% of overall score • Data-backed results ($/%, counts)",
                    icon: Icons.query_stats_rounded,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Key ATS Observations (`audit.details`)
            if (audit.details.isNotEmpty) ...[
              Text("Key ATS Observations", style: NordicTypography.h3),
              const SizedBox(height: 10),
              NordicCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: audit.details.map((obs) {
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Padding(
                            padding: const EdgeInsets.only(top: 3),
                            child: Icon(
                              Icons.insights_rounded,
                              size: 15,
                              color: accentColor,
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              obs,
                              style: NordicTypography.bodyMedium.copyWith(
                                fontSize: 13,
                                color: NordicColors.textPrimaryOf(context),
                              ),
                            ),
                          ),
                        ],
                      ),
                    );
                  }).toList(),
                ),
              ),
              const SizedBox(height: 20),
            ],

            // Actionable Recommendations
            if (audit.recommendations.isNotEmpty) ...[
              Text("Prioritized Recommendations", style: NordicTypography.h3),
              const SizedBox(height: 10),
              ...audit.recommendations.asMap().entries.map(
                    (entry) => Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: RecommendationCard(
                        text: entry.value,
                        index: entry.key,
                      ),
                    ),
                  ),
              const SizedBox(height: 10),
            ],

            // Skills & Keywords Cloud
            if (profile != null && profile.skills.isNotEmpty) ...[
              NordicCard(
                child: SkillsWrap(
                  skills: profile.skills,
                  title: "Extracted Candidate Skills",
                ),
              ),
              const SizedBox(height: 16),
            ],

            if (audit.missingKeywords.isNotEmpty) ...[
              NordicCard(
                child: SkillsWrap(
                  skills: audit.missingKeywords,
                  title: "Missing High-Value Keywords",
                  isMissing: true,
                ),
              ),
              const SizedBox(height: 20),
            ],

            // Bottom Action Bar
            Row(
              children: [
                Expanded(
                  child: NordicButton(
                    label: "Upload New Version",
                    variant: NordicButtonVariant.outline,
                    icon: const Icon(Icons.upload_rounded, size: 18),
                    onPressed: () => context.push(RouteNames.resumeUpload),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: NordicButton(
                    label: "Optimize with AI",
                    variant: NordicButtonVariant.primary,
                    icon: const Icon(Icons.auto_awesome_rounded, size: 18),
                    onPressed: () => context.go(RouteNames.generator),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 20),
          ],
        ),
      ),
          ),
        ],
      ),
    );
  }
}
