import 'package:flutter/material.dart';

/// Nordic Yellow Design System Color Palette (Light & Dark)
class NordicColors {
  // Canonical Light Brand Colors (nordic-yellow-DESIGN.md)
  static const Color primary = Color(0xFF003399); // Primary Deep Blue
  static const Color primaryHover = Color(0xFF002B80); // Primary Hover / Active
  static const Color navyLight = Color(0xFF1A4DB8); // Accent Navy
  static const Color yellow = Color(0xFFFFDA1A); // Secondary Warm Yellow
  static const Color yellowHover = Color(0xFFECC400); // Yellow pressed / hover
  static const Color yellowLight = Color(0xFFFFF9DB); // Subtle yellow tint
  static const Color neutral = Color(0xFF767676); // Neutral icons & captions

  // Canonical Light Surfaces & Borders
  static const Color canvasLight = Color(0xFFF5F5F5); // Background Light
  static const Color surfaceWhite = Color(0xFFFFFFFF); // Card / Sheet surface
  static const Color surfaceSecondary = Color(0xFFFAFAFA); // Muted surface
  static const Color borderDefault = Color(0xFFDFDFDF); // Standard border
  static const Color borderSubtle = Color(0xFFD1D5DB); // Neutral subtle border

  // Canonical Light Text
  static const Color textPrimary = Color(0xFF111111); // Primary Near Black
  static const Color textSecondary = Color(0xFF484848); // Secondary / descriptions
  static const Color textInverse = Color(0xFFFFFFFF); // On Primary text

  // Canonical Light Semantic / ATS Score Colors
  static const Color success = Color(0xFF0A8A00); // Score >= 80 (Green)
  static const Color warning = Color(0xFFE87400); // Score 60-79 (Warning Orange)
  static const Color error = Color(0xFFCC0008); // Score < 60 / Error (Red)
  static const Color scoreHighBg = Color(0xFFE8F5E9);
  static const Color scoreMedBg = Color(0xFFFEF3C7);
  static const Color scoreLowBg = Color(0xFFFEE2E2);

  // Dark Mode Tokens (src/app/globals.css)
  static const Color darkCanvas = Color(0xFF090D16); // Deep Obsidian canvas
  static const Color darkSurface = Color(0xFF0F172A); // Surface slate
  static const Color darkSurfaceElevated = Color(0xFF1E293B); // Elevated slate
  static const Color darkAccentCyan = Color(0xFF22D3EE); // Neon Cyan primary
  static const Color darkAccentCyanHover = Color(0xFF67E8F9);
  static const Color darkAccentCyanActive = Color(0xFF06B6D4);
  static const Color darkTextPrimary = Color(0xFFF8FAFC);
  static const Color darkTextSecondary = Color(0xFFCBD5E1);
  static const Color darkTextMuted = Color(0xFF64748B);
  static const Color darkBorder = Color(0x14FFFFFF); // rgba(255,255,255,0.08)
  static const Color darkBorderSubtle = Color(0xFF334155);
  static const Color darkSuccess = Color(0xFF34D399);
  static const Color darkWarning = Color(0xFFFBBF24);
  static const Color darkError = Color(0xFFF87171);
  static const Color darkScoreHighBg = Color(0x2634D399);
  static const Color darkScoreMedBg = Color(0x26FBBF24);
  static const Color darkScoreLowBg = Color(0x26F87171);

  // Backward-Compatible Aliases (const-safe for existing callers)
  static const Color navy = primary;
  static const Color navyDark = primaryHover;
  static const Color textDark = textPrimary;
  static const Color textMuted = textSecondary;
  static const Color textLight = neutral;
  static const Color borderLight = borderDefault;
  static const Color scoreHigh = success;
  static const Color scoreMed = warning;
  static const Color scoreLow = error;

  // Status Colors for Job Tracker CRM
  static const Color statusSaved = neutral;
  static const Color statusApplied = Color(0xFF0284C7);
  static const Color statusScreening = Color(0xFF7C3AED);
  static const Color statusInterviewing = warning;
  static const Color statusOffer = success;
  static const Color statusRejected = error;

  static Color getScoreColor(int score, {bool isDark = false}) {
    if (score >= 80) return isDark ? darkSuccess : scoreHigh;
    if (score >= 60) return isDark ? darkWarning : scoreMed;
    return isDark ? darkError : scoreLow;
  }

  static Color getScoreBgColor(int score, {bool isDark = false}) {
    if (score >= 80) return isDark ? darkScoreHighBg : scoreHighBg;
    if (score >= 60) return isDark ? darkScoreMedBg : scoreMedBg;
    return isDark ? darkScoreLowBg : scoreLowBg;
  }

  // Context-aware theme helpers
  static bool isDark(BuildContext context) =>
      Theme.of(context).brightness == Brightness.dark;

  static Color textPrimaryOf(BuildContext context) =>
      isDark(context) ? darkTextPrimary : textPrimary;

  static Color textSecondaryOf(BuildContext context) =>
      isDark(context) ? darkTextSecondary : textSecondary;

  static Color surfaceOf(BuildContext context) =>
      isDark(context) ? darkSurface : surfaceWhite;

  static Color canvasOf(BuildContext context) =>
      isDark(context) ? darkCanvas : canvasLight;

  static Color borderOf(BuildContext context) =>
      isDark(context) ? darkBorder : borderDefault;

  static Color accentOf(BuildContext context) =>
      isDark(context) ? darkAccentCyan : primary;
}
