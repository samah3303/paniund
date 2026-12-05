import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../core/theme/theme_mode_provider.dart';
import '../../../../shared/widgets/nordic_card.dart';

class ThemeModeCard extends ConsumerWidget {
  const ThemeModeCard({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final currentMode = ref.watch(themeModeProvider);
    final isDark = NordicColors.isDark(context);
    final accentColor = NordicColors.accentOf(context);

    final options = <({ThemeMode mode, String label, IconData icon})>[
      (mode: ThemeMode.system, label: "System", icon: Icons.brightness_auto_rounded),
      (mode: ThemeMode.light, label: "Light", icon: Icons.light_mode_rounded),
      (mode: ThemeMode.dark, label: "Dark", icon: Icons.dark_mode_rounded),
    ];

    return NordicCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.palette_outlined, size: 18, color: accentColor),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  "Appearance",
                  style: NordicTypography.h3,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            "Choose between System default, Light Nordic Yellow, or Obsidian Dark.",
            style: NordicTypography.bodySmallMuted(context),
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(3),
            decoration: BoxDecoration(
              color: isDark
                  ? NordicColors.darkSurfaceElevated
                  : NordicColors.canvasLight,
              borderRadius: BorderRadius.circular(4),
              border: Border.all(color: NordicColors.borderOf(context)),
            ),
            child: Row(
              children: options.map((opt) {
                final selected = currentMode == opt.mode;
                final selectedBg = isDark
                    ? NordicColors.darkAccentCyan
                    : NordicColors.primary;
                final selectedFg = isDark
                    ? NordicColors.darkCanvas
                    : NordicColors.textInverse;
                final unselectedFg = NordicColors.textSecondaryOf(context);

                return Expanded(
                  child: GestureDetector(
                    onTap: () => ref
                        .read(themeModeProvider.notifier)
                        .setThemeMode(opt.mode),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 150),
                      padding: const EdgeInsets.symmetric(vertical: 9),
                      decoration: BoxDecoration(
                        color: selected ? selectedBg : Colors.transparent,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(
                            opt.icon,
                            size: 16,
                            color: selected ? selectedFg : unselectedFg,
                          ),
                          const SizedBox(width: 6),
                          Flexible(
                            child: Text(
                              opt.label,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: GoogleFonts.notoSans(
                                fontSize: 12.5,
                                fontWeight:
                                    selected ? FontWeight.w700 : FontWeight.w500,
                                color: selected ? selectedFg : unselectedFg,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
        ],
      ),
    );
  }
}
