import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../ai_generator/data/models/generation_request_model.dart';

class ToneSelectorBar extends StatelessWidget {
  final GenerationTone selectedTone;
  final ValueChanged<GenerationTone> onChanged;
  final bool enabled;

  const ToneSelectorBar({
    super.key,
    required this.selectedTone,
    required this.onChanged,
    this.enabled = true,
  });

  static String labelFor(GenerationTone tone) {
    switch (tone) {
      case GenerationTone.professional:
        return 'Professional';
      case GenerationTone.confident:
        return 'Confident';
      case GenerationTone.conversational:
        return 'Conversational';
      case GenerationTone.humble:
        return 'Humble';
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final accent = NordicColors.accentOf(context);
    final surface = NordicColors.surfaceOf(context);
    final border = NordicColors.borderOf(context);
    final textPrimary = NordicColors.textPrimaryOf(context);

    return SizedBox(
      height: 34,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: GenerationTone.values.length,
        separatorBuilder: (_, __) => const SizedBox(width: 8),
        itemBuilder: (context, index) {
          final tone = GenerationTone.values[index];
          final isSelected = tone == selectedTone;
          return InkWell(
            borderRadius: BorderRadius.circular(4),
            onTap: enabled ? () => onChanged(tone) : null,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: isSelected ? accent : surface,
                borderRadius: BorderRadius.circular(4),
                border: Border.all(color: isSelected ? accent : border),
              ),
              child: Center(
                child: Text(
                  labelFor(tone),
                  style: GoogleFonts.notoSans(
                    fontSize: 12,
                    fontWeight: isSelected ? FontWeight.w700 : FontWeight.w600,
                    color: isSelected
                        ? (isDark
                            ? NordicColors.darkCanvas
                            : NordicColors.textInverse)
                        : textPrimary,
                  ),
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
