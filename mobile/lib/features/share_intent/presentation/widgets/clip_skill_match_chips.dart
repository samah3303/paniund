import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/nordic_colors.dart';

class ClipSkillMatchChips extends StatelessWidget {
  final List<String> matchedSkills;
  final List<String> missingSkills;

  const ClipSkillMatchChips({
    super.key,
    required this.matchedSkills,
    required this.missingSkills,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final highFg = isDark ? NordicColors.darkSuccess : NordicColors.scoreHigh;
    final highBg = isDark ? NordicColors.darkScoreHighBg : NordicColors.scoreHighBg;
    final medFg = isDark ? NordicColors.darkWarning : NordicColors.scoreMed;
    final medBg = isDark ? NordicColors.darkScoreMedBg : NordicColors.scoreMedBg;
    final titleColor = NordicColors.textPrimaryOf(context);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (matchedSkills.isNotEmpty) ...[
          Row(
            children: [
              Icon(Icons.check_circle_outline_rounded, size: 14, color: highFg),
              const SizedBox(width: 6),
              Text(
                "Matched Resume Skills (${matchedSkills.length})",
                style: GoogleFonts.notoSans(
                  fontSize: 12.5,
                  fontWeight: FontWeight.w600,
                  color: titleColor,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: matchedSkills.map((skill) {
              return Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: highBg,
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(color: highFg.withValues(alpha: 0.3)),
                ),
                child: Text(
                  skill,
                  style: GoogleFonts.jetBrainsMono(
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                    color: highFg,
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 14),
        ],

        if (missingSkills.isNotEmpty) ...[
          Row(
            children: [
              Icon(Icons.warning_amber_rounded, size: 14, color: medFg),
              const SizedBox(width: 6),
              Text(
                "Missing Keywords in Resume (${missingSkills.length})",
                style: GoogleFonts.notoSans(
                  fontSize: 12.5,
                  fontWeight: FontWeight.w600,
                  color: titleColor,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: missingSkills.map((skill) {
              return Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: medBg,
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(color: medFg.withValues(alpha: 0.3)),
                ),
                child: Text(
                  skill,
                  style: GoogleFonts.jetBrainsMono(
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                    color: medFg,
                  ),
                ),
              );
            }).toList(),
          ),
        ],
      ],
    );
  }
}
