import 'dart:async';

// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:paniund/core/constants/storage_keys.dart';
import 'package:paniund/core/storage/secure_storage_service.dart';
import 'package:paniund/core/theme/nordic_colors.dart';
import 'package:paniund/core/theme/nordic_theme.dart';
import 'package:paniund/core/theme/nordic_typography.dart';
import 'package:paniund/core/theme/theme_mode_provider.dart';
import 'package:paniund/shared/widgets/nordic_button.dart';
import 'package:paniund/shared/widgets/nordic_card.dart';
import 'package:paniund/shared/widgets/nordic_text_field.dart';
import 'package:paniund/shared/widgets/status_pill.dart';

import '../helpers/mock_api_client.dart';

class _DelayedThemeStorage extends FakeSecureStorageService {
  final Completer<String?> completer = Completer<String?>();

  @override
  Future<String?> getThemeMode() => completer.future;
}

void main() {
  setUpAll(() {
    GoogleFonts.config.allowRuntimeFetching = false;
  });

  group('NordicColors', () {
    test('exposes exact Light Mode canonical palette values', () {
      expect(NordicColors.primary, const Color(0xFF003399));
      expect(NordicColors.primaryHover, const Color(0xFF002B80));
      expect(NordicColors.yellow, const Color(0xFFFFDA1A));
      expect(NordicColors.yellowHover, const Color(0xFFECC400));
      expect(NordicColors.neutral, const Color(0xFF767676));
      expect(NordicColors.canvasLight, const Color(0xFFF5F5F5));
      expect(NordicColors.surfaceWhite, const Color(0xFFFFFFFF));
      expect(NordicColors.textPrimary, const Color(0xFF111111));
      expect(NordicColors.textSecondary, const Color(0xFF484848));
      expect(NordicColors.borderDefault, const Color(0xFFDFDFDF));
      expect(NordicColors.success, const Color(0xFF0A8A00));
      expect(NordicColors.warning, const Color(0xFFE87400));
      expect(NordicColors.error, const Color(0xFFCC0008));
    });

    test('exposes exact Dark Mode canonical palette values', () {
      expect(NordicColors.darkCanvas, const Color(0xFF090D16));
      expect(NordicColors.darkSurface, const Color(0xFF0F172A));
      expect(NordicColors.darkSurfaceElevated, const Color(0xFF1E293B));
      expect(NordicColors.darkAccentCyan, const Color(0xFF22D3EE));
      expect(NordicColors.darkTextPrimary, const Color(0xFFF8FAFC));
      expect(NordicColors.darkTextSecondary, const Color(0xFFCBD5E1));
      expect(NordicColors.darkTextMuted, const Color(0xFF64748B));
      expect(NordicColors.darkSuccess, const Color(0xFF34D399));
      expect(NordicColors.darkWarning, const Color(0xFFFBBF24));
      expect(NordicColors.darkError, const Color(0xFFF87171));
    });

    test('preserves backward-compatible aliases mapped to canonical values', () {
      expect(NordicColors.navy, NordicColors.primary);
      expect(NordicColors.navyDark, NordicColors.primaryHover);
      expect(NordicColors.textDark, NordicColors.textPrimary);
      expect(NordicColors.textMuted, NordicColors.textSecondary);
      expect(NordicColors.textLight, NordicColors.neutral);
      expect(NordicColors.borderLight, NordicColors.borderDefault);
      expect(NordicColors.scoreHigh, NordicColors.success);
      expect(NordicColors.scoreMed, NordicColors.warning);
      expect(NordicColors.scoreLow, NordicColors.error);
    });

    test('getScoreColor and getScoreBgColor handle thresholds in Light & Dark',
        () {
      expect(NordicColors.getScoreColor(80), NordicColors.success);
      expect(NordicColors.getScoreColor(100), NordicColors.success);
      expect(NordicColors.getScoreColor(79), NordicColors.warning);
      expect(NordicColors.getScoreColor(60), NordicColors.warning);
      expect(NordicColors.getScoreColor(59), NordicColors.error);
      expect(NordicColors.getScoreColor(0), NordicColors.error);

      expect(
        NordicColors.getScoreColor(85, isDark: true),
        NordicColors.darkSuccess,
      );
      expect(
        NordicColors.getScoreColor(65, isDark: true),
        NordicColors.darkWarning,
      );
      expect(
        NordicColors.getScoreColor(40, isDark: true),
        NordicColors.darkError,
      );

      expect(NordicColors.getScoreBgColor(80), NordicColors.scoreHighBg);
      expect(NordicColors.getScoreBgColor(60), NordicColors.scoreMedBg);
      expect(NordicColors.getScoreBgColor(59), NordicColors.scoreLowBg);
      expect(
        NordicColors.getScoreBgColor(80, isDark: true),
        NordicColors.darkScoreHighBg,
      );
      expect(
        NordicColors.getScoreBgColor(60, isDark: true),
        NordicColors.darkScoreMedBg,
      );
      expect(
        NordicColors.getScoreBgColor(59, isDark: true),
        NordicColors.darkScoreLowBg,
      );
    });

    testWidgets('context-aware color helpers resolve Light and Dark tokens',
        (tester) async {
      late BuildContext lightContext;
      late BuildContext darkContext;

      await tester.pumpWidget(
        Column(
          children: [
            Theme(
              data: NordicTheme.lightTheme,
              child: Builder(
                builder: (context) {
                  lightContext = context;
                  return const SizedBox.shrink();
                },
              ),
            ),
            Theme(
              data: NordicTheme.darkTheme,
              child: Builder(
                builder: (context) {
                  darkContext = context;
                  return const SizedBox.shrink();
                },
              ),
            ),
          ],
        ),
      );
      await tester.pump();

      expect(NordicColors.isDark(lightContext), isFalse);
      expect(NordicColors.textPrimaryOf(lightContext), NordicColors.textPrimary);
      expect(
        NordicColors.textSecondaryOf(lightContext),
        NordicColors.textSecondary,
      );
      expect(NordicColors.surfaceOf(lightContext), NordicColors.surfaceWhite);
      expect(NordicColors.canvasOf(lightContext), NordicColors.canvasLight);
      expect(NordicColors.borderOf(lightContext), NordicColors.borderDefault);
      expect(NordicColors.accentOf(lightContext), NordicColors.primary);

      expect(NordicColors.isDark(darkContext), isTrue);
      expect(
        NordicColors.textPrimaryOf(darkContext),
        NordicColors.darkTextPrimary,
      );
      expect(
        NordicColors.textSecondaryOf(darkContext),
        NordicColors.darkTextSecondary,
      );
      expect(NordicColors.surfaceOf(darkContext), NordicColors.darkSurface);
      expect(NordicColors.canvasOf(darkContext), NordicColors.darkCanvas);
      expect(NordicColors.borderOf(darkContext), NordicColors.darkBorder);
      expect(NordicColors.accentOf(darkContext), NordicColors.darkAccentCyan);
    });
  });

  group('NordicTheme & NordicTypography', () {
    testWidgets('lightTheme configures Light palette and strict 4.0px radius',
        (tester) async {
      final theme = NordicTheme.lightTheme;

      await tester.pumpWidget(
        MaterialApp(
          theme: theme,
          home: const Scaffold(body: Text('Light Theme')),
        ),
      );
      await tester.pump();

      expect(NordicTheme.standardRadius, 4.0);
      expect(theme.brightness, Brightness.light);
      expect(theme.primaryColor, NordicColors.primary);
      expect(theme.scaffoldBackgroundColor, NordicColors.canvasLight);
      expect(theme.dividerColor, NordicColors.borderDefault);

      expect(theme.colorScheme.brightness, Brightness.light);
      expect(theme.colorScheme.primary, NordicColors.primary);
      expect(theme.colorScheme.onPrimary, NordicColors.textInverse);
      expect(theme.colorScheme.secondary, NordicColors.yellow);
      expect(theme.colorScheme.onSecondary, NordicColors.textPrimary);
      expect(theme.colorScheme.surface, NordicColors.surfaceWhite);
      expect(theme.colorScheme.onSurface, NordicColors.textPrimary);
      expect(theme.colorScheme.onSurfaceVariant, NordicColors.textSecondary);
      expect(theme.colorScheme.outline, NordicColors.borderDefault);
      expect(theme.colorScheme.error, NordicColors.error);

      final expectedRadius = BorderRadius.circular(4.0);

      final cardShape = theme.cardTheme.shape as RoundedRectangleBorder;
      expect(theme.cardTheme.color, NordicColors.surfaceWhite);
      expect(cardShape.borderRadius, expectedRadius);
      expect(cardShape.side.color, NordicColors.borderDefault);

      final elevatedShape =
          theme.elevatedButtonTheme.style!.shape!.resolve({})!
              as RoundedRectangleBorder;
      expect(elevatedShape.borderRadius, expectedRadius);
      expect(
        theme.elevatedButtonTheme.style!.minimumSize!.resolve({}),
        const Size(0, 44),
      );

      final outlinedShape =
          theme.outlinedButtonTheme.style!.shape!.resolve({})!
              as RoundedRectangleBorder;
      expect(outlinedShape.borderRadius, expectedRadius);
      expect(
        theme.outlinedButtonTheme.style!.minimumSize!.resolve({}),
        const Size(0, 44),
      );

      final textButtonShape =
          theme.textButtonTheme.style!.shape!.resolve({})!
              as RoundedRectangleBorder;
      expect(textButtonShape.borderRadius, expectedRadius);

      final chipShape = theme.chipTheme.shape as RoundedRectangleBorder;
      expect(chipShape.borderRadius, expectedRadius);

      final dialogShape = theme.dialogTheme.shape as RoundedRectangleBorder;
      expect(dialogShape.borderRadius, expectedRadius);

      final inputTheme = theme.inputDecorationTheme;
      expect(
        (inputTheme.border! as OutlineInputBorder).borderRadius,
        expectedRadius,
      );
      expect(
        (inputTheme.enabledBorder! as OutlineInputBorder).borderRadius,
        expectedRadius,
      );
      final focusedBorder = inputTheme.focusedBorder! as OutlineInputBorder;
      expect(focusedBorder.borderRadius, expectedRadius);
      expect(focusedBorder.borderSide.color, NordicColors.primary);
      expect(focusedBorder.borderSide.width, 2);

      final errorBorder = inputTheme.errorBorder! as OutlineInputBorder;
      expect(errorBorder.borderRadius, expectedRadius);
      expect(errorBorder.borderSide.color, NordicColors.error);

      final focusedErrorBorder =
          inputTheme.focusedErrorBorder! as OutlineInputBorder;
      expect(focusedErrorBorder.borderRadius, expectedRadius);
      expect(focusedErrorBorder.borderSide.color, NordicColors.error);
      expect(focusedErrorBorder.borderSide.width, 2);
    });

    testWidgets('darkTheme configures Dark palette and strict 4.0px radius',
        (tester) async {
      final theme = NordicTheme.darkTheme;

      await tester.pumpWidget(
        MaterialApp(
          theme: NordicTheme.lightTheme,
          darkTheme: theme,
          themeMode: ThemeMode.dark,
          home: const Scaffold(body: Text('Dark Theme')),
        ),
      );
      await tester.pump();

      expect(theme.brightness, Brightness.dark);
      expect(theme.primaryColor, NordicColors.darkAccentCyan);
      expect(theme.scaffoldBackgroundColor, NordicColors.darkCanvas);
      expect(theme.dividerColor, NordicColors.darkBorder);

      expect(theme.colorScheme.brightness, Brightness.dark);
      expect(theme.colorScheme.primary, NordicColors.darkAccentCyan);
      expect(theme.colorScheme.onPrimary, NordicColors.darkCanvas);
      expect(theme.colorScheme.surface, NordicColors.darkSurface);
      expect(theme.colorScheme.onSurface, NordicColors.darkTextPrimary);
      expect(theme.colorScheme.onSurfaceVariant, NordicColors.darkTextSecondary);
      expect(
        theme.colorScheme.surfaceContainerHighest,
        NordicColors.darkSurfaceElevated,
      );
      expect(theme.colorScheme.outline, NordicColors.darkBorder);
      expect(theme.colorScheme.error, NordicColors.darkError);

      final expectedRadius = BorderRadius.circular(4.0);

      final cardShape = theme.cardTheme.shape as RoundedRectangleBorder;
      expect(theme.cardTheme.color, NordicColors.darkSurface);
      expect(cardShape.borderRadius, expectedRadius);
      expect(cardShape.side.color, NordicColors.darkBorder);

      final elevatedShape =
          theme.elevatedButtonTheme.style!.shape!.resolve({})!
              as RoundedRectangleBorder;
      expect(elevatedShape.borderRadius, expectedRadius);

      final outlinedShape =
          theme.outlinedButtonTheme.style!.shape!.resolve({})!
              as RoundedRectangleBorder;
      expect(outlinedShape.borderRadius, expectedRadius);

      final chipShape = theme.chipTheme.shape as RoundedRectangleBorder;
      expect(chipShape.borderRadius, expectedRadius);
      expect(theme.chipTheme.backgroundColor, NordicColors.darkSurfaceElevated);

      final inputTheme = theme.inputDecorationTheme;
      expect(
        (inputTheme.border! as OutlineInputBorder).borderRadius,
        expectedRadius,
      );
      expect(
        (inputTheme.focusedBorder! as OutlineInputBorder).borderSide.color,
        NordicColors.darkAccentCyan,
      );
      expect(
        (inputTheme.errorBorder! as OutlineInputBorder).borderSide.color,
        NordicColors.darkError,
      );
    });

    testWidgets(
        'NordicTypography defines 40/32/24/18/16/14/12 scale and mono helpers in Light & Dark',
        (tester) async {
      late BuildContext lightContext;
      late BuildContext darkContext;

      await tester.pumpWidget(
        Column(
          children: [
            Theme(
              data: NordicTheme.lightTheme,
              child: Builder(
                builder: (context) {
                  lightContext = context;
                  return const SizedBox.shrink();
                },
              ),
            ),
            Theme(
              data: NordicTheme.darkTheme,
              child: Builder(
                builder: (context) {
                  darkContext = context;
                  return const SizedBox.shrink();
                },
              ),
            ),
          ],
        ),
      );
      await tester.pump();

      expect(NordicTypography.display.fontSize, 40);
      expect(NordicTypography.display.fontWeight, FontWeight.w700);
      expect(NordicTypography.display.height, 1.3);

      expect(NordicTypography.h1.fontSize, 32);
      expect(NordicTypography.h1.fontWeight, FontWeight.w700);
      expect(NordicTypography.h1.height, 1.3);

      expect(NordicTypography.h2.fontSize, 24);
      expect(NordicTypography.h2.fontWeight, FontWeight.w700);

      expect(NordicTypography.h3.fontSize, 18);
      expect(NordicTypography.h3.fontWeight, FontWeight.w700);

      expect(NordicTypography.bodyLarge.fontSize, 16);
      expect(NordicTypography.bodyLarge.fontWeight, FontWeight.w400);
      expect(NordicTypography.bodyLarge.height, 1.5);

      expect(NordicTypography.bodyMedium.fontSize, 14);
      expect(NordicTypography.bodyMedium.fontWeight, FontWeight.w400);
      expect(NordicTypography.bodyMedium.height, 1.5);

      expect(NordicTypography.bodySmall.fontSize, 12);
      expect(NordicTypography.bodySmall.fontWeight, FontWeight.w400);
      expect(NordicTypography.bodySmall.height, 1.5);
      expect(NordicTypography.caption.fontSize, 12);

      // Mono styles
      expect(NordicTypography.mono.fontSize, 14);
      expect(NordicTypography.mono.fontWeight, FontWeight.w400);
      expect(NordicTypography.mono.height, 1.5);
      expect(NordicTypography.mono.fontFamily, contains('JetBrainsMono'));
      expect(NordicTypography.scoreMetric.fontSize, 32);
      expect(NordicTypography.scoreMetric.fontWeight, FontWeight.w800);
      expect(NordicTypography.scoreSmall.fontSize, 14);
      expect(NordicTypography.scoreSmall.fontWeight, FontWeight.w700);
      expect(NordicTypography.codeSnippet.fontSize, 12);
      expect(NordicTypography.pillLabel.fontSize, 11);

      // Theme textTheme scale & colors in Light
      final lightText = Theme.of(lightContext).textTheme;
      expect(lightText.displayLarge?.fontSize, 40);
      expect(lightText.headlineLarge?.fontSize, 32);
      expect(lightText.headlineMedium?.fontSize, 24);
      expect(lightText.titleLarge?.fontSize, 18);
      expect(lightText.bodyLarge?.fontSize, 16);
      expect(lightText.bodyMedium?.fontSize, 14);
      expect(lightText.bodySmall?.fontSize, 12);
      expect(lightText.bodyLarge?.color, NordicColors.textPrimary);
      expect(lightText.bodySmall?.color, NordicColors.textSecondary);
      expect(
        NordicTypography.bodySmallMuted(lightContext).color,
        NordicColors.textSecondary,
      );

      // Theme textTheme scale & colors in Dark
      final darkText = Theme.of(darkContext).textTheme;
      expect(darkText.displayLarge?.fontSize, 40);
      expect(darkText.headlineLarge?.fontSize, 32);
      expect(darkText.headlineMedium?.fontSize, 24);
      expect(darkText.titleLarge?.fontSize, 18);
      expect(darkText.bodyLarge?.fontSize, 16);
      expect(darkText.bodyMedium?.fontSize, 14);
      expect(darkText.bodySmall?.fontSize, 12);
      expect(darkText.bodyLarge?.color, NordicColors.darkTextPrimary);
      expect(darkText.bodySmall?.color, NordicColors.darkTextSecondary);
      expect(
        NordicTypography.bodySmallMuted(darkContext).color,
        NordicColors.darkTextSecondary,
      );
    });
  });

  group('Shared Nordic Widgets (Light & Dark)', () {
    testWidgets('NordicButton renders all variants with 4px geometry in Light & Dark',
        (tester) async {
      var tapped = 0;

      Future<void> pumpButtons(ThemeData theme) async {
        await tester.pumpWidget(
          MaterialApp(
            key: ValueKey(theme.brightness),
            theme: theme,
            home: Scaffold(
              body: Column(
                children: [
                  NordicButton(
                    label: 'Primary Action',
                    variant: NordicButtonVariant.primary,
                    onPressed: () => tapped++,
                  ),
                  NordicButton(
                    label: 'Navy Action',
                    variant: NordicButtonVariant.navy,
                    icon: const Icon(Icons.work_outline, size: 18),
                    onPressed: () => tapped++,
                  ),
                  NordicButton(
                    label: 'Outline Action',
                    variant: NordicButtonVariant.outline,
                    onPressed: () => tapped++,
                  ),
                  NordicButton(
                    label: 'Ghost Action',
                    variant: NordicButtonVariant.ghost,
                    onPressed: () => tapped++,
                  ),
                  const NordicButton(
                    label: 'Loading Action',
                    isLoading: true,
                    onPressed: null,
                  ),
                  const NordicButton(
                    label: 'Disabled Action',
                    onPressed: null,
                  ),
                ],
              ),
            ),
          ),
        );
        await tester.pump();
      }

      // Light mode verification
      await pumpButtons(NordicTheme.lightTheme);
      final lightButtons = tester
          .widgetList<ElevatedButton>(find.byType(ElevatedButton))
          .toList();
      expect(lightButtons, hasLength(6));

      for (final btn in lightButtons) {
        final shape =
            btn.style!.shape!.resolve({})! as RoundedRectangleBorder;
        expect(shape.borderRadius, BorderRadius.circular(4.0));
      }

      expect(
        lightButtons[0].style!.backgroundColor!.resolve({}),
        NordicColors.yellow,
      );
      expect(
        lightButtons[0].style!.foregroundColor!.resolve({}),
        NordicColors.textPrimary,
      );
      expect(
        lightButtons[1].style!.backgroundColor!.resolve({}),
        NordicColors.primary,
      );
      expect(
        lightButtons[1].style!.foregroundColor!.resolve({}),
        NordicColors.textInverse,
      );
      expect(
        tester.getSize(find.byType(ElevatedButton).first).height,
        44.0,
      );
      expect(find.byType(CircularProgressIndicator), findsOneWidget);

      await tester.tap(find.text('Primary Action'));
      expect(tapped, 1);

      // Dark mode verification
      await pumpButtons(NordicTheme.darkTheme);
      final darkButtons = tester
          .widgetList<ElevatedButton>(find.byType(ElevatedButton))
          .toList();

      expect(
        darkButtons[0].style!.backgroundColor!.resolve({}),
        NordicColors.darkAccentCyan,
      );
      expect(
        darkButtons[0].style!.foregroundColor!.resolve({}),
        NordicColors.darkCanvas,
      );
      expect(
        darkButtons[1].style!.backgroundColor!.resolve({}),
        NordicColors.darkSurfaceElevated,
      );
      expect(
        darkButtons[1].style!.foregroundColor!.resolve({}),
        NordicColors.darkTextPrimary,
      );
      expect(
        darkButtons[2].style!.foregroundColor!.resolve({}),
        NordicColors.darkAccentCyan,
      );
    });

    testWidgets('NordicCard renders 4px geometry, surface/border, and onTap',
        (tester) async {
      var tapped = false;

      await tester.pumpWidget(
        MaterialApp(
          theme: NordicTheme.lightTheme,
          home: Scaffold(
            body: NordicCard(
              leftAccentColor: NordicColors.primary,
              onTap: () => tapped = true,
              child: const Text('Card Body'),
            ),
          ),
        ),
      );
      await tester.pump();

      final lightContainers = tester.widgetList<Container>(
        find.descendant(
          of: find.byType(NordicCard),
          matching: find.byType(Container),
        ),
      );
      final lightCardBox = lightContainers
          .map((c) => c.decoration)
          .whereType<BoxDecoration>()
          .first;
      expect(lightCardBox.color, NordicColors.surfaceWhite);
      expect(lightCardBox.borderRadius, BorderRadius.circular(4.0));
      expect(
        (lightCardBox.border! as Border).top.color,
        NordicColors.borderDefault,
      );

      await tester.tap(find.text('Card Body'));
      expect(tapped, isTrue);

      await tester.pumpWidget(
        MaterialApp(
          key: const ValueKey('dark-card'),
          theme: NordicTheme.darkTheme,
          home: const Scaffold(
            body: NordicCard(
              child: Text('Dark Card Body'),
            ),
          ),
        ),
      );
      await tester.pump();

      final darkCardBox = tester
          .widget<Container>(
            find.descendant(
              of: find.byType(NordicCard),
              matching: find.byType(Container),
            ),
          )
          .decoration! as BoxDecoration;
      expect(darkCardBox.color, NordicColors.darkSurface);
      expect(darkCardBox.borderRadius, BorderRadius.circular(4.0));
      expect(
        (darkCardBox.border! as Border).top.color,
        NordicColors.darkBorder,
      );
    });

    testWidgets(
        'NordicTextField renders 4px borders and #CC0008 error border in Light & Dark',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: NordicTheme.lightTheme,
          home: const Scaffold(
            body: NordicTextField(
              label: 'Email',
              hint: 'you@example.com',
              errorText: 'Invalid email',
            ),
          ),
        ),
      );
      await tester.pump();

      expect(find.text('Email'), findsOneWidget);
      expect(find.text('Invalid email'), findsOneWidget);

      final lightField = tester.widget<TextField>(find.byType(TextField));
      final lightDec = lightField.decoration!;
      expect(lightDec.fillColor, NordicColors.surfaceWhite);
      expect(
        (lightDec.border! as OutlineInputBorder).borderRadius,
        BorderRadius.circular(4.0),
      );
      expect(
        (lightDec.enabledBorder! as OutlineInputBorder).borderSide.color,
        NordicColors.borderDefault,
      );
      expect(
        (lightDec.focusedBorder! as OutlineInputBorder).borderSide.color,
        NordicColors.primary,
      );
      final lightErrorBorder = lightDec.errorBorder! as OutlineInputBorder;
      expect(lightErrorBorder.borderRadius, BorderRadius.circular(4.0));
      expect(lightErrorBorder.borderSide.color, const Color(0xFFCC0008));
      expect(
        (lightDec.focusedErrorBorder! as OutlineInputBorder).borderSide.color,
        const Color(0xFFCC0008),
      );

      // Dark theme + disabled state
      await tester.pumpWidget(
        MaterialApp(
          key: const ValueKey('dark-text-field'),
          theme: NordicTheme.darkTheme,
          home: const Scaffold(
            body: NordicTextField(
              label: 'Email',
              errorText: 'Invalid email',
              enabled: false,
            ),
          ),
        ),
      );
      await tester.pump();

      final darkField = tester.widget<TextField>(find.byType(TextField));
      final darkDec = darkField.decoration!;
      expect(darkDec.fillColor, NordicColors.darkSurfaceElevated);
      expect(
        (darkDec.errorBorder! as OutlineInputBorder).borderSide.color,
        NordicColors.darkError,
      );
      expect(
        (darkDec.focusedBorder! as OutlineInputBorder).borderSide.color,
        NordicColors.darkAccentCyan,
      );
    });

    testWidgets('StatusPill renders statuses cleanly with 4px radius in Light & Dark',
        (tester) async {
      const statuses = [
        'saved',
        'applied',
        'phone_screen',
        'interview',
        'offer',
        'accepted',
        'rejected',
        'archived',
        'custom_status',
      ];
      var tapped = false;

      for (final theme in [NordicTheme.lightTheme, NordicTheme.darkTheme]) {
        await tester.pumpWidget(
          MaterialApp(
            key: ValueKey(theme.brightness),
            theme: theme,
            home: Scaffold(
              body: Wrap(
                children: [
                  for (final status in statuses)
                    StatusPill(
                      status: status,
                      onTap: status == 'applied' ? () => tapped = true : null,
                    ),
                ],
              ),
            ),
          ),
        );
        await tester.pump();

        expect(find.text('Saved'), findsOneWidget);
        expect(find.text('Applied'), findsOneWidget);
        expect(find.text('Phone Screen'), findsOneWidget);
        expect(find.text('Interviewing'), findsOneWidget);
        expect(find.text('Offer'), findsOneWidget);
        expect(find.text('Accepted'), findsOneWidget);
        expect(find.text('Rejected'), findsOneWidget);
        expect(find.text('Archived'), findsOneWidget);
        expect(find.text('custom_status'), findsOneWidget);

        final containers = tester.widgetList<Container>(
          find.descendant(
            of: find.byType(StatusPill),
            matching: find.byType(Container),
          ),
        );
        for (final container in containers) {
          final box = container.decoration! as BoxDecoration;
          expect(box.borderRadius, BorderRadius.circular(4.0));
        }
      }

      await tester.tap(find.text('Applied'));
      expect(tapped, isTrue);
    });
  });

  group('ThemeModeController & themeModeProvider', () {
    test('loads persisted dark, light, system, null, and invalid values',
        () async {
      Future<ThemeMode> readInitial(String? persisted) async {
        final storage = FakeSecureStorageService(themeMode: persisted);
        final container = ProviderContainer(
          overrides: [
            secureStorageServiceProvider.overrideWithValue(storage),
          ],
        );
        addTearDown(container.dispose);

        final mode = container.read(themeModeProvider);
        expect(mode, ThemeMode.system);
        await Future<void>.delayed(Duration.zero);
        return container.read(themeModeProvider);
      }

      expect(await readInitial('dark'), ThemeMode.dark);
      expect(await readInitial(' DARK '), ThemeMode.dark);
      expect(await readInitial('light'), ThemeMode.light);
      expect(await readInitial('system'), ThemeMode.system);
      expect(await readInitial(null), ThemeMode.system);
      expect(await readInitial('invalid-mode'), ThemeMode.system);
    });

    test('setThemeMode updates state and persists to FakeSecureStorageService',
        () async {
      final storage = FakeSecureStorageService();
      final container = ProviderContainer(
        overrides: [
          secureStorageServiceProvider.overrideWithValue(storage),
        ],
      );
      addTearDown(container.dispose);

      final controller = container.read(themeModeProvider.notifier);

      await controller.setThemeMode(ThemeMode.dark);
      expect(container.read(themeModeProvider), ThemeMode.dark);
      expect(storage.readRaw(StorageKeys.themeMode), 'dark');

      await controller.setThemeMode(ThemeMode.light);
      expect(container.read(themeModeProvider), ThemeMode.light);
      expect(storage.readRaw(StorageKeys.themeMode), 'light');

      await controller.setThemeMode(ThemeMode.system);
      expect(container.read(themeModeProvider), ThemeMode.system);
      expect(storage.readRaw(StorageKeys.themeMode), 'system');
    });

    test('setThemeMode overrides pending async storage load cleanly', () async {
      final delayedStorage = _DelayedThemeStorage();
      final container = ProviderContainer(
        overrides: [
          secureStorageServiceProvider.overrideWithValue(delayedStorage),
        ],
      );
      addTearDown(container.dispose);

      final controller = container.read(themeModeProvider.notifier);
      await controller.setThemeMode(ThemeMode.dark);

      delayedStorage.completer.complete('light');
      await Future<void>.delayed(Duration.zero);

      expect(container.read(themeModeProvider), ThemeMode.dark);
    });

    testWidgets('themeModeProvider switches MaterialApp between Light and Dark',
        (tester) async {
      final storage = FakeSecureStorageService(themeMode: 'light');

      final harness = await pumpTestApp(
        tester,
        storage: storage,
        child: Consumer(
          builder: (context, ref, _) {
            return Scaffold(
              body: Column(
                children: [
                  Text('brightness:${Theme.of(context).brightness.name}'),
                  ElevatedButton(
                    onPressed: () => ref
                        .read(themeModeProvider.notifier)
                        .setThemeMode(ThemeMode.dark),
                    child: const Text('Switch Dark'),
                  ),
                ],
              ),
            );
          },
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('brightness:light'), findsOneWidget);

      await tester.tap(find.text('Switch Dark'));
      await tester.pumpAndSettle();

      expect(find.text('brightness:dark'), findsOneWidget);
      expect(harness.storage.readRaw(StorageKeys.themeMode), 'dark');
    });
  });
}
