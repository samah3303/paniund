import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/ats_score_meter.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../../../tracker/data/models/job_model.dart';

class JobCard extends StatelessWidget {
  final JobModel job;
  final VoidCallback onTap;
  final VoidCallback onToggleBookmark;
  final VoidCallback onMarkApplied;
  final VoidCallback? onDelete;

  const JobCard({
    super.key,
    required this.job,
    required this.onTap,
    required this.onToggleBookmark,
    required this.onMarkApplied,
    this.onDelete,
  });

  static ({String label, Color color})? _sourceMeta(
    String? rawSource, {
    required bool isDark,
  }) {
    final s = rawSource?.toLowerCase().trim() ?? '';
    if (s.isEmpty) return null;
    if (s.contains('naukri')) {
      return (
        label: 'NAUKRI GULF',
        color: isDark ? const Color(0xFF38BDF8) : const Color(0xFF0284C7),
      );
    }
    if (s.contains('indeed')) {
      return (
        label: 'INDEED',
        color: isDark ? NordicColors.darkAccentCyan : NordicColors.primary,
      );
    }
    if (s.contains('linkedin')) {
      return (
        label: 'LINKEDIN',
        color: isDark ? const Color(0xFF60A5FA) : const Color(0xFF0A66C2),
      );
    }
    if (s.contains('greenhouse') || s.contains('lever')) {
      return (
        label: 'DIRECT PORTAL',
        color: isDark ? NordicColors.darkSuccess : NordicColors.success,
      );
    }
    if (s.contains('radar')) {
      return (
        label: 'RADAR',
        color: isDark ? NordicColors.darkWarning : NordicColors.warning,
      );
    }
    if (s.contains('ai')) {
      return (
        label: 'AI SEARCH',
        color: isDark ? const Color(0xFFA78BFA) : const Color(0xFF6D28D9),
      );
    }
    if (s.contains('url')) {
      return (
        label: 'URL IMPORT',
        color: isDark ? NordicColors.darkTextSecondary : NordicColors.textSecondary,
      );
    }
    return (
      label: 'MANUAL',
      color: isDark ? NordicColors.darkTextMuted : NordicColors.neutral,
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final accentColor = job.matchScore != null
        ? NordicColors.getScoreColor(job.matchScore!, isDark: isDark)
        : null;
    final sourceMeta = _sourceMeta(job.source, isDark: isDark);
    final textPrimary = NordicColors.textPrimaryOf(context);
    final textSecondary = NordicColors.textSecondaryOf(context);
    final borderColor = NordicColors.borderOf(context);
    final primaryAccent = NordicColors.accentOf(context);
    final appliedColor = isDark ? NordicColors.darkSuccess : NordicColors.success;

    return NordicCard(
      padding: const EdgeInsets.all(14),
      leftAccentColor: accentColor,
      onTap: onTap,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Expanded(
                child: Row(
                  children: [
                    if (sourceMeta != null) ...[
                      Flexible(
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 6,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: sourceMeta.color
                                .withValues(alpha: isDark ? 0.16 : 0.1),
                            borderRadius: BorderRadius.circular(4),
                            border: Border.all(
                              color: sourceMeta.color.withValues(alpha: 0.35),
                            ),
                          ),
                          child: Text(
                            sourceMeta.label,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.jetBrainsMono(
                              fontSize: 10,
                              fontWeight: FontWeight.w700,
                              color: sourceMeta.color,
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                    ],
                    Expanded(
                      flex: 2,
                      child: Text(
                        (job.company?.trim().isNotEmpty == true
                                ? job.company!
                                : 'Unknown Company')
                            .toUpperCase(),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.notoSans(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 0.4,
                          color: textSecondary,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              if (job.matchScore != null) ...[
                const SizedBox(width: 6),
                ScoreBadge(score: job.matchScore!, compact: true),
              ],
              const SizedBox(width: 4),
              InkWell(
                borderRadius: BorderRadius.circular(4),
                onTap: onToggleBookmark,
                child: Padding(
                  padding: const EdgeInsets.all(4),
                  child: Icon(
                    job.isBookmarked
                        ? Icons.bookmark_rounded
                        : Icons.bookmark_border_rounded,
                    size: 20,
                    color: job.isBookmarked
                        ? (isDark
                            ? NordicColors.darkAccentCyan
                            : NordicColors.primary)
                        : textSecondary,
                  ),
                ),
              ),
              if (onDelete != null)
                PopupMenuButton<String>(
                  padding: EdgeInsets.zero,
                  tooltip: 'Job actions',
                  onSelected: (value) {
                    if (value == 'delete') onDelete!();
                  },
                  itemBuilder: (context) => [
                    PopupMenuItem<String>(
                      value: 'delete',
                      child: Row(
                        children: [
                          Icon(
                            Icons.delete_outline_rounded,
                            size: 18,
                            color: isDark
                                ? NordicColors.darkError
                                : NordicColors.error,
                          ),
                          const SizedBox(width: 8),
                          Text(
                            'Delete job',
                            style: GoogleFonts.notoSans(
                              fontSize: 13,
                              color: isDark
                                  ? NordicColors.darkError
                                  : NordicColors.error,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                  child: Padding(
                    padding: const EdgeInsets.all(4),
                    child: Icon(
                      Icons.more_vert_rounded,
                      size: 18,
                      color: textSecondary,
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            job.title,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: NordicTypography.h3.copyWith(color: textPrimary),
          ),
          if (job.description != null && job.description!.trim().isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              job.description!.trim(),
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: NordicTypography.bodySmallMuted(context),
            ),
          ],
          const SizedBox(height: 10),
          Wrap(
            spacing: 12,
            runSpacing: 6,
            children: [
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    Icons.location_on_outlined,
                    size: 14,
                    color: textSecondary,
                  ),
                  const SizedBox(width: 4),
                  Flexible(
                    child: Text(
                      job.location?.trim().isNotEmpty == true
                          ? job.location!
                          : 'Remote / Flexible',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: NordicTypography.bodySmall.copyWith(
                        color: textSecondary,
                      ),
                    ),
                  ),
                ],
              ),
              if (job.salary != null && job.salary!.trim().isNotEmpty)
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      Icons.payments_outlined,
                      size: 14,
                      color: textSecondary,
                    ),
                    const SizedBox(width: 4),
                    Flexible(
                      child: Text(
                        job.salary!,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: NordicTypography.codeSnippet.copyWith(
                          color: textPrimary,
                        ),
                      ),
                    ),
                  ],
                ),
              if (job.jobType != null && job.jobType!.trim().isNotEmpty)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 6,
                    vertical: 2,
                  ),
                  decoration: BoxDecoration(
                    color: isDark
                        ? NordicColors.darkSurfaceElevated
                        : NordicColors.canvasLight,
                    borderRadius: BorderRadius.circular(4),
                    border: Border.all(color: borderColor),
                  ),
                  child: Text(
                    job.jobType!,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: NordicTypography.pillLabel.copyWith(
                      color: textSecondary,
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 12),
          Divider(height: 1, color: borderColor),
          const SizedBox(height: 10),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Flexible(
                child: job.isApplied
                    ? Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 5,
                        ),
                        decoration: BoxDecoration(
                          color: appliedColor.withValues(
                            alpha: isDark ? 0.16 : 0.12,
                          ),
                          borderRadius: BorderRadius.circular(4),
                          border: Border.all(
                            color: appliedColor.withValues(alpha: 0.4),
                          ),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.check_circle_outline_rounded,
                              size: 14,
                              color: appliedColor,
                            ),
                            const SizedBox(width: 5),
                            Flexible(
                              child: Text(
                                'Applied',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: GoogleFonts.jetBrainsMono(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: appliedColor,
                                ),
                              ),
                            ),
                          ],
                        ),
                      )
                    : OutlinedButton(
                        onPressed: onMarkApplied,
                        style: OutlinedButton.styleFrom(
                          minimumSize: const Size(0, 34),
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 6,
                          ),
                          side: BorderSide(color: borderColor, width: 1),
                          foregroundColor: textPrimary,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(4),
                          ),
                        ),
                        child: Text(
                          'Mark Applied',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.notoSans(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
              ),
              const SizedBox(width: 8),
              InkWell(
                borderRadius: BorderRadius.circular(4),
                onTap: onTap,
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 6,
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        'View',
                        style: GoogleFonts.notoSans(
                          fontSize: 13,
                          fontWeight: FontWeight.w700,
                          color: primaryAccent,
                        ),
                      ),
                      const SizedBox(width: 4),
                      Icon(
                        Icons.arrow_forward_rounded,
                        size: 15,
                        color: primaryAccent,
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
