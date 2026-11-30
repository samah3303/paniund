import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../core/theme/nordic_colors.dart';

enum NordicButtonVariant {
  primary, // Warm yellow accent with dark text
  navy, // Deep navy with white text
  outline, // Navy border with navy text
  ghost, // No border, muted or navy text
}

class NordicButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final NordicButtonVariant variant;
  final bool isLoading;
  final Widget? icon;
  final bool fullWidth;
  final double height;

  const NordicButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.variant = NordicButtonVariant.primary,
    this.isLoading = false,
    this.icon,
    this.fullWidth = false,
    this.height = 44.0,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    Color backgroundColor;
    Color foregroundColor;
    BorderSide borderSide = BorderSide.none;

    switch (variant) {
      case NordicButtonVariant.primary:
        backgroundColor =
            isDark ? NordicColors.darkAccentCyan : NordicColors.yellow;
        foregroundColor =
            isDark ? NordicColors.darkCanvas : NordicColors.textPrimary;
        break;
      case NordicButtonVariant.navy:
        backgroundColor =
            isDark ? NordicColors.darkSurfaceElevated : NordicColors.primary;
        foregroundColor =
            isDark ? NordicColors.darkTextPrimary : NordicColors.textInverse;
        if (isDark) {
          borderSide = BorderSide(
            color: NordicColors.darkAccentCyan.withValues(alpha: 0.45),
            width: 1,
          );
        }
        break;
      case NordicButtonVariant.outline:
        backgroundColor = Colors.transparent;
        foregroundColor =
            isDark ? NordicColors.darkAccentCyan : NordicColors.primary;
        borderSide = BorderSide(
          color: isDark ? NordicColors.darkAccentCyan : NordicColors.primary,
          width: 1.5,
        );
        break;
      case NordicButtonVariant.ghost:
        backgroundColor = Colors.transparent;
        foregroundColor =
            isDark ? NordicColors.darkAccentCyan : NordicColors.primary;
        break;
    }

    final isDisabled = onPressed == null || isLoading;
    final disabledForegroundColor =
        isDark ? NordicColors.darkTextMuted : NordicColors.neutral;
    final effectiveForegroundColor =
        isDisabled ? disabledForegroundColor : foregroundColor;

    final buttonStyle = ElevatedButton.styleFrom(
      backgroundColor: backgroundColor,
      foregroundColor: foregroundColor,
      elevation: variant == NordicButtonVariant.primary ? 1 : 0,
      shadowColor: Colors.black.withValues(alpha: isDark ? 0.35 : 0.1),
      padding: const EdgeInsets.symmetric(horizontal: 20),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(4),
        side: borderSide,
      ),
      disabledBackgroundColor:
          isDark ? NordicColors.darkSurfaceElevated : NordicColors.borderDefault,
      disabledForegroundColor: disabledForegroundColor,
    );

    final labelStyle = GoogleFonts.notoSans(
      fontSize: 15,
      fontWeight: FontWeight.w700,
      color: effectiveForegroundColor,
    );

    Widget content;
    if (isLoading) {
      content = SizedBox(
        height: 20,
        width: 20,
        child: CircularProgressIndicator(
          strokeWidth: 2,
          valueColor: AlwaysStoppedAnimation<Color>(effectiveForegroundColor),
        ),
      );
    } else if (icon != null) {
      content = Row(
        mainAxisSize: MainAxisSize.min,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          IconTheme.merge(
            data: IconThemeData(color: effectiveForegroundColor),
            child: icon!,
          ),
          const SizedBox(width: 8),
          Flexible(
            child: Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: labelStyle,
            ),
          ),
        ],
      );
    } else {
      content = Text(
        label,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: labelStyle,
      );
    }

    final button = SizedBox(
      height: height,
      child: ElevatedButton(
        style: buttonStyle,
        onPressed: isLoading ? null : onPressed,
        child: content,
      ),
    );

    if (fullWidth) {
      return SizedBox(
        width: double.infinity,
        child: button,
      );
    }

    return button;
  }
}
