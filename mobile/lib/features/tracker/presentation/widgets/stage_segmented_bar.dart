import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/nordic_colors.dart';

class StageSegmentedBar extends StatelessWidget {
  final int selectedIndex;
  final List<String> stageLabels;
  final List<int> counts;
  final ValueChanged<int> onStageSelected;

  const StageSegmentedBar({
    super.key,
    required this.selectedIndex,
    required this.stageLabels,
    required this.counts,
    required this.onStageSelected,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final selectedBg = isDark ? NordicColors.darkAccentCyan : NordicColors.primary;
    final unselectedBg = NordicColors.surfaceOf(context);
    final unselectedBorder = NordicColors.borderOf(context);
    final selectedText = isDark ? NordicColors.darkCanvas : NordicColors.textInverse;
    final unselectedText = NordicColors.textPrimaryOf(context);
    final selectedBadgeBg = isDark ? NordicColors.darkSurface : NordicColors.yellow;
    final unselectedBadgeBg =
        isDark ? NordicColors.darkSurfaceElevated : NordicColors.canvasLight;
    final selectedBadgeText =
        isDark ? NordicColors.darkAccentCyan : NordicColors.textPrimary;
    final unselectedBadgeText = NordicColors.textSecondaryOf(context);

    return SizedBox(
      height: 42,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 16),
        itemCount: stageLabels.length,
        separatorBuilder: (_, __) => const SizedBox(width: 8),
        itemBuilder: (context, index) {
          final isSelected = selectedIndex == index;
          final count = counts[index];

          return GestureDetector(
            onTap: () => onStageSelected(index),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              decoration: BoxDecoration(
                color: isSelected ? selectedBg : unselectedBg,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(
                  color: isSelected ? selectedBg : unselectedBorder,
                  width: 1,
                ),
                boxShadow: isSelected
                    ? [
                        BoxShadow(
                          color: selectedBg.withValues(alpha: 0.2),
                          blurRadius: 6,
                          offset: const Offset(0, 2),
                        ),
                      ]
                    : null,
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    stageLabels[index],
                    style: GoogleFonts.notoSans(
                      fontSize: 12.5,
                      fontWeight: isSelected ? FontWeight.w600 : FontWeight.w500,
                      color: isSelected ? selectedText : unselectedText,
                    ),
                  ),
                  const SizedBox(width: 6),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
                    decoration: BoxDecoration(
                      color: isSelected ? selectedBadgeBg : unselectedBadgeBg,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      "$count",
                      style: GoogleFonts.jetBrainsMono(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w700,
                        color: isSelected ? selectedBadgeText : unselectedBadgeText,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
