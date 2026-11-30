import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'nordic_colors.dart';

class NordicTheme {
  static const double standardRadius = 4.0;

  static ThemeData get lightTheme {
    final baseTextTheme = GoogleFonts.notoSansTextTheme().apply(
      bodyColor: NordicColors.textPrimary,
      displayColor: NordicColors.textPrimary,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      primaryColor: NordicColors.primary,
      scaffoldBackgroundColor: NordicColors.canvasLight,
      dividerColor: NordicColors.borderDefault,
      colorScheme: const ColorScheme.light(
        primary: NordicColors.primary,
        onPrimary: NordicColors.textInverse,
        secondary: NordicColors.yellow,
        onSecondary: NordicColors.textPrimary,
        surface: NordicColors.surfaceWhite,
        onSurface: NordicColors.textPrimary,
        onSurfaceVariant: NordicColors.textSecondary,
        surfaceContainerHighest: NordicColors.surfaceSecondary,
        outline: NordicColors.borderDefault,
        error: NordicColors.error,
        onError: NordicColors.textInverse,
      ),
      textTheme: baseTextTheme.copyWith(
        displayLarge: GoogleFonts.notoSans(
          fontSize: 40,
          fontWeight: FontWeight.w700,
          height: 1.3,
          letterSpacing: 0,
          color: NordicColors.textPrimary,
        ),
        headlineLarge: GoogleFonts.notoSans(
          fontSize: 32,
          fontWeight: FontWeight.w700,
          height: 1.3,
          letterSpacing: 0,
          color: NordicColors.textPrimary,
        ),
        headlineMedium: GoogleFonts.notoSans(
          fontSize: 24,
          fontWeight: FontWeight.w700,
          height: 1.3,
          letterSpacing: 0,
          color: NordicColors.textPrimary,
        ),
        titleLarge: GoogleFonts.notoSans(
          fontSize: 18,
          fontWeight: FontWeight.w700,
          height: 1.3,
          letterSpacing: 0,
          color: NordicColors.textPrimary,
        ),
        bodyLarge: GoogleFonts.notoSans(
          fontSize: 16,
          fontWeight: FontWeight.w400,
          height: 1.5,
          letterSpacing: 0,
          color: NordicColors.textPrimary,
        ),
        bodyMedium: GoogleFonts.notoSans(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          height: 1.5,
          letterSpacing: 0,
          color: NordicColors.textPrimary,
        ),
        bodySmall: GoogleFonts.notoSans(
          fontSize: 12,
          fontWeight: FontWeight.w400,
          height: 1.5,
          letterSpacing: 0,
          color: NordicColors.textSecondary,
        ),
      ),
      appBarTheme: AppBarTheme(
        backgroundColor: NordicColors.primary,
        foregroundColor: NordicColors.textInverse,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: GoogleFonts.notoSans(
          fontSize: 18,
          fontWeight: FontWeight.w700,
          color: NordicColors.textInverse,
          letterSpacing: 0,
        ),
        iconTheme: const IconThemeData(color: NordicColors.textInverse),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: NordicColors.surfaceWhite,
        selectedItemColor: NordicColors.primary,
        unselectedItemColor: NordicColors.neutral,
        selectedLabelStyle: TextStyle(fontWeight: FontWeight.w600, fontSize: 11),
        unselectedLabelStyle: TextStyle(fontWeight: FontWeight.w400, fontSize: 11),
        type: BottomNavigationBarType.fixed,
        elevation: 8,
      ),
      cardTheme: CardThemeData(
        color: NordicColors.surfaceWhite,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(standardRadius),
          side: const BorderSide(color: NordicColors.borderDefault, width: 1),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: NordicColors.primary,
          foregroundColor: NordicColors.textInverse,
          elevation: 0,
          minimumSize: const Size(0, 44),
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(standardRadius),
          ),
          textStyle: GoogleFonts.notoSans(
            fontSize: 15,
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: NordicColors.primary,
          minimumSize: const Size(0, 44),
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
          side: const BorderSide(color: NordicColors.primary, width: 1.5),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(standardRadius),
          ),
          textStyle: GoogleFonts.notoSans(
            fontSize: 15,
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: NordicColors.primary,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(standardRadius),
          ),
          textStyle: GoogleFonts.notoSans(
            fontSize: 14,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      chipTheme: ChipThemeData(
        backgroundColor: NordicColors.canvasLight,
        selectedColor: NordicColors.primary,
        labelStyle: GoogleFonts.notoSans(
          fontSize: 12,
          fontWeight: FontWeight.w600,
          color: NordicColors.textPrimary,
        ),
        side: const BorderSide(color: NordicColors.borderDefault, width: 1),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(standardRadius),
        ),
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: NordicColors.surfaceWhite,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        hintStyle: GoogleFonts.notoSans(
          fontSize: 14,
          color: NordicColors.neutral,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(standardRadius),
          borderSide: const BorderSide(color: NordicColors.borderDefault, width: 1),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(standardRadius),
          borderSide: const BorderSide(color: NordicColors.borderDefault, width: 1),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(standardRadius),
          borderSide: const BorderSide(color: NordicColors.primary, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(standardRadius),
          borderSide: const BorderSide(color: NordicColors.error, width: 1),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(standardRadius),
          borderSide: const BorderSide(color: NordicColors.error, width: 2),
        ),
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: NordicColors.surfaceWhite,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(standardRadius),
        ),
      ),
      dividerTheme: const DividerThemeData(
        color: NordicColors.borderDefault,
        thickness: 1,
        space: 1,
      ),
    );
  }

  static ThemeData get darkTheme {
    final baseTextTheme = GoogleFonts.notoSansTextTheme(
      ThemeData.dark().textTheme,
    ).apply(
      bodyColor: NordicColors.darkTextPrimary,
      displayColor: NordicColors.darkTextPrimary,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      primaryColor: NordicColors.darkAccentCyan,
      scaffoldBackgroundColor: NordicColors.darkCanvas,
      dividerColor: NordicColors.darkBorder,
      colorScheme: const ColorScheme.dark(
        primary: NordicColors.darkAccentCyan,
        onPrimary: NordicColors.darkCanvas,
        secondary: NordicColors.darkSurfaceElevated,
        onSecondary: NordicColors.darkTextPrimary,
        surface: NordicColors.darkSurface,
        onSurface: NordicColors.darkTextPrimary,
        onSurfaceVariant: NordicColors.darkTextSecondary,
        surfaceContainerHighest: NordicColors.darkSurfaceElevated,
        outline: NordicColors.darkBorder,
        error: NordicColors.darkError,
        onError: NordicColors.darkCanvas,
      ),
      textTheme: baseTextTheme.copyWith(
        displayLarge: GoogleFonts.notoSans(
          fontSize: 40,
          fontWeight: FontWeight.w700,
          height: 1.3,
          letterSpacing: 0,
          color: NordicColors.darkTextPrimary,
        ),
        headlineLarge: GoogleFonts.notoSans(
          fontSize: 32,
          fontWeight: FontWeight.w700,
          height: 1.3,
          letterSpacing: 0,
          color: NordicColors.darkTextPrimary,
        ),
        headlineMedium: GoogleFonts.notoSans(
          fontSize: 24,
          fontWeight: FontWeight.w700,
          height: 1.3,
          letterSpacing: 0,
          color: NordicColors.darkTextPrimary,
        ),
        titleLarge: GoogleFonts.notoSans(
          fontSize: 18,
          fontWeight: FontWeight.w700,
          height: 1.3,
          letterSpacing: 0,
          color: NordicColors.darkTextPrimary,
        ),
        bodyLarge: GoogleFonts.notoSans(
          fontSize: 16,
          fontWeight: FontWeight.w400,
          height: 1.5,
          letterSpacing: 0,
          color: NordicColors.darkTextPrimary,
        ),
        bodyMedium: GoogleFonts.notoSans(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          height: 1.5,
          letterSpacing: 0,
          color: NordicColors.darkTextPrimary,
        ),
        bodySmall: GoogleFonts.notoSans(
          fontSize: 12,
          fontWeight: FontWeight.w400,
          height: 1.5,
          letterSpacing: 0,
          color: NordicColors.darkTextSecondary,
        ),
      ),
      appBarTheme: AppBarTheme(
        backgroundColor: NordicColors.darkSurface,
        foregroundColor: NordicColors.darkTextPrimary,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: GoogleFonts.notoSans(
          fontSize: 18,
          fontWeight: FontWeight.w700,
          color: NordicColors.darkTextPrimary,
          letterSpacing: 0,
        ),
        iconTheme: const IconThemeData(color: NordicColors.darkTextPrimary),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: NordicColors.darkSurface,
        selectedItemColor: NordicColors.darkAccentCyan,
        unselectedItemColor: NordicColors.darkTextMuted,
        selectedLabelStyle: TextStyle(fontWeight: FontWeight.w600, fontSize: 11),
        unselectedLabelStyle: TextStyle(fontWeight: FontWeight.w400, fontSize: 11),
        type: BottomNavigationBarType.fixed,
        elevation: 8,
      ),
      cardTheme: CardThemeData(
        color: NordicColors.darkSurface,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(standardRadius),
          side: const BorderSide(color: NordicColors.darkBorder, width: 1),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: NordicColors.darkAccentCyan,
          foregroundColor: NordicColors.darkCanvas,
          elevation: 0,
          minimumSize: const Size(0, 44),
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(standardRadius),
          ),
          textStyle: GoogleFonts.notoSans(
            fontSize: 15,
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: NordicColors.darkAccentCyan,
          minimumSize: const Size(0, 44),
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
          side: const BorderSide(color: NordicColors.darkAccentCyan, width: 1.5),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(standardRadius),
          ),
          textStyle: GoogleFonts.notoSans(
            fontSize: 15,
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: NordicColors.darkAccentCyan,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(standardRadius),
          ),
          textStyle: GoogleFonts.notoSans(
            fontSize: 14,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      chipTheme: ChipThemeData(
        backgroundColor: NordicColors.darkSurfaceElevated,
        selectedColor: NordicColors.darkAccentCyan,
        labelStyle: GoogleFonts.notoSans(
          fontSize: 12,
          fontWeight: FontWeight.w600,
          color: NordicColors.darkTextPrimary,
        ),
        side: const BorderSide(color: NordicColors.darkBorder, width: 1),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(standardRadius),
        ),
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: NordicColors.darkSurface,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        hintStyle: GoogleFonts.notoSans(
          fontSize: 14,
          color: NordicColors.darkTextMuted,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(standardRadius),
          borderSide: const BorderSide(color: NordicColors.darkBorder, width: 1),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(standardRadius),
          borderSide: const BorderSide(color: NordicColors.darkBorder, width: 1),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(standardRadius),
          borderSide: const BorderSide(color: NordicColors.darkAccentCyan, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(standardRadius),
          borderSide: const BorderSide(color: NordicColors.darkError, width: 1),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(standardRadius),
          borderSide: const BorderSide(color: NordicColors.darkError, width: 2),
        ),
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: NordicColors.darkSurface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(standardRadius),
        ),
      ),
      dividerTheme: const DividerThemeData(
        color: NordicColors.darkBorder,
        thickness: 1,
        space: 1,
      ),
    );
  }
}
