import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/ats_score_meter.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../controllers/job_detail_controller.dart';

class JobDetailsTab extends StatelessWidget {
  final JobDetailState state;
  final VoidCallback onSwitchToResumeTab;
  final ValueChanged<String> onAddSkill;

  const JobDetailsTab({
    super.key,
    required this.state,
    required this.onSwitchToResumeTab,
    required this.onAddSkill,
  });

  String _fitTierLabel(int score) {
    if (score >= 75) return 'High Fit';
    if (score >= 50) return 'Moderate Fit';
    return 'Low Fit';
  }

  @override
  Widget build(BuildContext context) {
    final job = state.job!;
    final isDark = NordicColors.isDark(context);
    final textPrimary = NordicColors.textPrimaryOf(context);
    final textSecondary = NordicColors.textSecondaryOf(context);
    final border = NordicColors.borderOf(context);
    final accent = NordicColors.accentOf(context);
    final score = job.matchScore;
    final matchedColor = isDark ? NordicColors.darkSuccess : NordicColors.success;
    final missingColor = isDark ? NordicColors.darkWarning : NordicColors.warning;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        NordicCard(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'MATCH ANALYSIS',
                          style: GoogleFonts.jetBrainsMono(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: accent,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          score != null
                              ? _fitTierLabel(score)
                              : 'Not Scored Yet',
                          style: NordicTypography.h3.copyWith(color: textPrimary),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          '${state.matchedSkills.length} matched • ${state.missingSkills.length} gap skills detected',
                          style: NordicTypography.bodySmallMuted(context),
                        ),
                      ],
                    ),
                  ),
                  if (score != null)
                    AtsScoreMeter(
                      score: score,
                      size: 84,
                      label: 'Match',
                      showTierLabel: false,
                    ),
                ],
              ),
              if (score != null) ...[
                const SizedBox(height: 12),
                ClipRRect(
                  borderRadius: BorderRadius.circular(2),
                  child: LinearProgressIndicator(
                    value: score.clamp(0, 100) / 100.0,
                    minHeight: 6,
                    backgroundColor: isDark
                        ? NordicColors.darkSurfaceElevated
                        : NordicColors.canvasLight,
                    valueColor: AlwaysStoppedAnimation<Color>(
                      NordicColors.getScoreColor(score, isDark: isDark),
                    ),
                  ),
                ),
              ],
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: isDark
                      ? NordicColors.darkSurfaceElevated
                      : NordicColors.yellowLight,
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(
                    color: isDark
                        ? NordicColors.darkBorderSubtle
                        : NordicColors.yellowHover,
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Pro Tip: Generate tailored bullet upgrades and summary fixes to lift your ATS match.',
                      style: NordicTypography.bodySmall.copyWith(
                        color: textPrimary,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 10),
                    NordicButton(
                      label: 'View Resume Fixes',
                      variant: NordicButtonVariant.primary,
                      height: 38,
                      icon: const Icon(Icons.auto_fix_high_rounded, size: 16),
                      onPressed: onSwitchToResumeTab,
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        NordicCard(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Skill Match Breakdown',
                style: NordicTypography.h3.copyWith(color: textPrimary),
              ),
              const SizedBox(height: 10),
              Text(
                'Matched Skills (${state.matchedSkills.length})',
                style: GoogleFonts.notoSans(
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: matchedColor,
                ),
              ),
              const SizedBox(height: 8),
              if (state.matchedSkills.isEmpty)
                Text(
                  'No overlapping skills detected against your current profile yet.',
                  style: NordicTypography.bodySmallMuted(context),
                )
              else
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: state.matchedSkills
                      .map(
                        (skill) => Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 5,
                          ),
                          decoration: BoxDecoration(
                            color: matchedColor.withValues(alpha: 0.14),
                            borderRadius: BorderRadius.circular(4),
                            border: Border.all(
                              color: matchedColor.withValues(alpha: 0.35),
                            ),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                Icons.check_rounded,
                                size: 14,
                                color: matchedColor,
                              ),
                              const SizedBox(width: 4),
                              Flexible(
                                child: Text(
                                  skill,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: GoogleFonts.jetBrainsMono(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                    color: matchedColor,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      )
                      .toList(),
                ),
              const SizedBox(height: 14),
              Text(
                'Missing / Target Skills (${state.missingSkills.length})',
                style: GoogleFonts.notoSans(
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: missingColor,
                ),
              ),
              const SizedBox(height: 8),
              if (state.missingSkills.isEmpty)
                Text(
                  'Great coverage — no obvious missing keywords found.',
                  style: NordicTypography.bodySmallMuted(context),
                )
              else
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: state.missingSkills.map((skill) {
                    final isAdding = state.addingSkills.contains(skill);
                    final isAdded = state.addedSkills.contains(skill);
                    final chipColor = isAdded ? matchedColor : missingColor;
                    return InkWell(
                      borderRadius: BorderRadius.circular(4),
                      onTap: (isAdding || isAdded)
                          ? null
                          : () => onAddSkill(skill),
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 5,
                        ),
                        decoration: BoxDecoration(
                          color: chipColor.withValues(alpha: 0.14),
                          borderRadius: BorderRadius.circular(4),
                          border: Border.all(
                            color: chipColor.withValues(alpha: 0.4),
                          ),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            if (isAdding)
                              SizedBox(
                                width: 12,
                                height: 12,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                  valueColor: AlwaysStoppedAnimation<Color>(
                                    chipColor,
                                  ),
                                ),
                              )
                            else
                              Icon(
                                isAdded
                                    ? Icons.check_rounded
                                    : Icons.add_rounded,
                                size: 14,
                                color: chipColor,
                              ),
                            const SizedBox(width: 4),
                            Flexible(
                              child: Text(
                                isAdded ? '$skill • Added' : '$skill • Add',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: GoogleFonts.jetBrainsMono(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w600,
                                  color: chipColor,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  }).toList(),
                ),
            ],
          ),
        ),
        if (job.skills.isNotEmpty) ...[
          const SizedBox(height: 14),
          NordicCard(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Role Keywords',
                  style: NordicTypography.h3.copyWith(color: textPrimary),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: job.skills
                      .map(
                        (s) => Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: isDark
                                ? NordicColors.darkSurfaceElevated
                                : NordicColors.canvasLight,
                            borderRadius: BorderRadius.circular(4),
                            border: Border.all(color: border),
                          ),
                          child: Text(
                            s,
                            style: NordicTypography.codeSnippet.copyWith(
                              color: textPrimary,
                            ),
                          ),
                        ),
                      )
                      .toList(),
                ),
              ],
            ),
          ),
        ],
        if (job.requirementsList.isNotEmpty) ...[
          const SizedBox(height: 14),
          NordicCard(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Key Requirements',
                  style: NordicTypography.h3.copyWith(color: textPrimary),
                ),
                const SizedBox(height: 10),
                ...job.requirementsList.map(
                  (req) => Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Padding(
                          padding: const EdgeInsets.only(top: 3),
                          child: Icon(
                            Icons.check_circle_outline_rounded,
                            size: 16,
                            color: accent,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            req,
                            style: NordicTypography.bodyMedium.copyWith(
                              color: textPrimary,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
        const SizedBox(height: 14),
        NordicCard(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Job Description',
                style: NordicTypography.h3.copyWith(color: textPrimary),
              ),
              const SizedBox(height: 10),
              SelectableText(
                job.description?.trim().isNotEmpty == true
                    ? job.description!.trim()
                    : 'No detailed job description provided.',
                style: NordicTypography.bodyMedium.copyWith(
                  color: textSecondary,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 24),
      ],
    );
  }
}
