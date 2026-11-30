import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'nordic_colors.dart';

class NordicTypography {
  // Heading styles (Noto Sans, color inherited from ThemeData.textTheme)
  static TextStyle get display => GoogleFonts.notoSans(
        fontSize: 40,
        fontWeight: FontWeight.w700,
        height: 1.3,
        letterSpacing: 0,
      );

  static TextStyle get h1 => GoogleFonts.notoSans(
        fontSize: 32,
        fontWeight: FontWeight.w700,
        height: 1.3,
        letterSpacing: 0,
      );

  static TextStyle get h2 => GoogleFonts.notoSans(
        fontSize: 24,
        fontWeight: FontWeight.w700,
        height: 1.3,
        letterSpacing: 0,
      );

  static TextStyle get h3 => GoogleFonts.notoSans(
        fontSize: 18,
        fontWeight: FontWeight.w700,
        height: 1.3,
        letterSpacing: 0,
      );

  // Body styles (Noto Sans, color inherited from ThemeData.textTheme)
  static TextStyle get bodyLarge => GoogleFonts.notoSans(
        fontSize: 16,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: 0,
      );

  static TextStyle get bodyMedium => GoogleFonts.notoSans(
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: 0,
      );

  static TextStyle get bodySmall => GoogleFonts.notoSans(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: 0,
      );

  static TextStyle get caption => bodySmall;

  static TextStyle bodySmallMuted(BuildContext context) => bodySmall.copyWith(
        color: NordicColors.textSecondaryOf(context),
      );

  // Monospace styles for ATS Scores, Keywords & Metrics (JetBrains Mono)
  static TextStyle get scoreMetric => GoogleFonts.jetBrainsMono(
        fontSize: 32,
        fontWeight: FontWeight.w800,
        letterSpacing: -1.0,
      );

  static TextStyle get scoreSmall => GoogleFonts.jetBrainsMono(
        fontSize: 14,
        fontWeight: FontWeight.w700,
      );

  static TextStyle get mono => GoogleFonts.jetBrainsMono(
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: 0,
      );

  static TextStyle get codeSnippet => GoogleFonts.jetBrainsMono(
        fontSize: 12,
        fontWeight: FontWeight.w500,
      );

  static TextStyle get pillLabel => GoogleFonts.jetBrainsMono(
        fontSize: 11,
        fontWeight: FontWeight.w600,
        letterSpacing: 0.2,
      );
}
