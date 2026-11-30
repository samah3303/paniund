import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../core/theme/nordic_colors.dart';

class StatusPill extends StatelessWidget {
  final String status;
  final VoidCallback? onTap;

  const StatusPill({
    super.key,
    required this.status,
    this.onTap,
  });

  static ({Color fg, Color bg, String label}) getStatusMeta(
    String rawStatus, {
    bool isDark = false,
  }) {
    final s = rawStatus.toLowerCase().trim();
    switch (s) {
      case "saved":
      case "wishlist":
        final fg = isDark ? NordicColors.darkTextSecondary : NordicColors.statusSaved;
        return (
          fg: fg,
          bg: isDark ? fg.withValues(alpha: 0.14) : const Color(0xFFF3F4F6),
          label: "Saved",
        );
      case "applied":
        final fg = isDark ? NordicColors.darkAccentCyan : NordicColors.statusApplied;
        return (
          fg: fg,
          bg: isDark ? fg.withValues(alpha: 0.14) : const Color(0xFFE0F2FE),
          label: "Applied",
        );
      case "screening":
      case "phone_screen":
      case "review":
        final fg = isDark ? const Color(0xFFA78BFA) : NordicColors.statusScreening;
        return (
          fg: fg,
          bg: isDark ? fg.withValues(alpha: 0.14) : const Color(0xFFF3E8FF),
          label: s == "phone_screen" ? "Phone Screen" : "Screening",
        );
      case "interviewing":
      case "interview":
      case "tech_screen":
        final fg = isDark ? NordicColors.darkWarning : NordicColors.statusInterviewing;
        return (
          fg: fg,
          bg: isDark ? fg.withValues(alpha: 0.14) : const Color(0xFFFEF3C7),
          label: s == "tech_screen" ? "Tech Screen" : "Interviewing",
        );
      case "offer":
      case "offered":
      case "accepted":
        final fg = isDark ? NordicColors.darkSuccess : NordicColors.statusOffer;
        return (
          fg: fg,
          bg: isDark ? fg.withValues(alpha: 0.14) : const Color(0xFFDCFCE7),
          label: s == "accepted" ? "Accepted" : "Offer",
        );
      case "rejected":
      case "declined":
        final fg = isDark ? NordicColors.darkError : NordicColors.statusRejected;
        return (
          fg: fg,
          bg: isDark ? fg.withValues(alpha: 0.14) : const Color(0xFFFEE2E2),
          label: s == "declined" ? "Declined" : "Rejected",
        );
      case "archived":
        final fg = isDark ? NordicColors.darkTextMuted : NordicColors.neutral;
        return (
          fg: fg,
          bg: isDark ? fg.withValues(alpha: 0.14) : const Color(0xFFF3F4F6),
          label: "Archived",
        );
      default:
        final fg = isDark ? NordicColors.darkTextSecondary : NordicColors.textSecondary;
        return (
          fg: fg,
          bg: isDark
              ? NordicColors.darkSurfaceElevated
              : NordicColors.borderDefault,
          label: rawStatus,
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final meta = getStatusMeta(status, isDark: isDark);

    Widget pill = Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: meta.bg,
        borderRadius: BorderRadius.circular(4),
        border: Border.all(
          color: meta.fg.withValues(alpha: isDark ? 0.35 : 0.25),
          width: 1,
        ),
      ),
      child: Text(
        meta.label,
        style: GoogleFonts.jetBrainsMono(
          fontSize: 10.5,
          fontWeight: FontWeight.w700,
          color: meta.fg,
          letterSpacing: 0.1,
        ),
      ),
    );

    if (onTap != null) {
      return GestureDetector(
        onTap: onTap,
        child: pill,
      );
    }

    return pill;
  }
}
