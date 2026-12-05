import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:share_plus/share_plus.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';

class TelegramRadarCard extends StatelessWidget {
  final String userId;
  final String? telegramChatId;
  final bool radarEnabled;

  const TelegramRadarCard({
    super.key,
    required this.userId,
    this.telegramChatId,
    this.radarEnabled = false,
  });

  String get _connectUrl =>
      'https://t.me/paniund_radar_bot?start=${userId.trim()}';

  bool get _hasLinkedChat =>
      telegramChatId != null && telegramChatId!.trim().isNotEmpty;

  Future<void> _copyLink(BuildContext context) async {
    await Clipboard.setData(ClipboardData(text: _connectUrl));
    HapticFeedback.lightImpact();
    if (context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: const Text("Telegram Radar link copied to clipboard."),
          backgroundColor: NordicColors.accentOf(context),
          duration: const Duration(seconds: 2),
        ),
      );
    }
  }

  Future<void> _shareLink() async {
    await Share.share(
      _connectUrl,
      subject: 'Connect paniund Telegram Daily Job Radar',
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final accentColor = NordicColors.accentOf(context);
    final borderColor = NordicColors.borderOf(context);
    final hasUserId = userId.trim().isNotEmpty;

    final String statusLabel;
    final Color statusFg;
    final Color statusBg;

    if (_hasLinkedChat && radarEnabled) {
      statusLabel = "Connected & Active";
      statusFg = isDark ? NordicColors.darkSuccess : NordicColors.success;
      statusBg = isDark ? NordicColors.darkScoreHighBg : NordicColors.scoreHighBg;
    } else if (_hasLinkedChat && !radarEnabled) {
      statusLabel = "Paused (/stop)";
      statusFg = isDark ? NordicColors.darkWarning : NordicColors.warning;
      statusBg = isDark ? NordicColors.darkScoreMedBg : NordicColors.scoreMedBg;
    } else {
      statusLabel = "Not Connected";
      statusFg = NordicColors.textSecondaryOf(context);
      statusBg =
          isDark ? NordicColors.darkSurfaceElevated : NordicColors.surfaceSecondary;
    }

    return NordicCard(
      leftAccentColor: _hasLinkedChat && radarEnabled ? statusFg : accentColor,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.radar_rounded, size: 18, color: accentColor),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  "Telegram Daily Job Radar",
                  style: NordicTypography.h3,
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: statusBg,
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(color: statusFg.withValues(alpha: 0.35)),
                ),
                child: Text(
                  statusLabel,
                  style: GoogleFonts.jetBrainsMono(
                    fontSize: 10.5,
                    fontWeight: FontWeight.w700,
                    color: statusFg,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            "Wake up to the top 3 verified, active job openings matching your target role and location every morning at 8:00 AM.",
            style: NordicTypography.bodySmallMuted(context),
          ),
          const SizedBox(height: 12),

          if (!hasUserId)
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: isDark
                    ? NordicColors.darkSurfaceElevated
                    : NordicColors.surfaceSecondary,
                borderRadius: BorderRadius.circular(4),
                border: Border.all(color: borderColor),
              ),
              child: Text(
                "Save your profile or upload a resume first to generate your personal Telegram Radar bot link.",
                style: NordicTypography.bodySmallMuted(context),
              ),
            )
          else ...[
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
              decoration: BoxDecoration(
                color: isDark
                    ? NordicColors.darkSurfaceElevated
                    : NordicColors.surfaceSecondary,
                borderRadius: BorderRadius.circular(4),
                border: Border.all(color: borderColor),
              ),
              child: SelectableText(
                _connectUrl,
                style: GoogleFonts.jetBrainsMono(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w600,
                  color: accentColor,
                ),
              ),
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: NordicButton(
                    label: "Copy Bot Link",
                    icon: const Icon(Icons.copy_rounded, size: 16),
                    variant: NordicButtonVariant.outline,
                    height: 40,
                    onPressed: () => _copyLink(context),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: NordicButton(
                    label: "Share Link",
                    icon: const Icon(Icons.open_in_new_rounded, size: 16),
                    variant: NordicButtonVariant.primary,
                    height: 40,
                    onPressed: _shareLink,
                  ),
                ),
              ],
            ),
          ],
          const SizedBox(height: 12),
          _FeatureBullet(
            title: "Zero Unwanted Alerts",
            subtitle:
                "Only pushes jobs matching your target role and preferred cities.",
            isDark: isDark,
          ),
          const SizedBox(height: 6),
          _FeatureBullet(
            title: "Auto-Sync to Wishlist",
            subtitle:
                "Every job pushed to Telegram is automatically saved to your tracker.",
            isDark: isDark,
          ),
        ],
      ),
    );
  }
}

class _FeatureBullet extends StatelessWidget {
  final String title;
  final String subtitle;
  final bool isDark;

  const _FeatureBullet({
    required this.title,
    required this.subtitle,
    required this.isDark,
  });

  @override
  Widget build(BuildContext context) {
    final checkColor = isDark ? NordicColors.darkSuccess : NordicColors.success;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(top: 2),
          child: Icon(Icons.check_circle_outline_rounded, size: 14, color: checkColor),
        ),
        const SizedBox(width: 6),
        Expanded(
          child: RichText(
            text: TextSpan(
              style: NordicTypography.bodySmallMuted(context),
              children: [
                TextSpan(
                  text: "$title: ",
                  style: TextStyle(
                    fontWeight: FontWeight.w700,
                    color: NordicColors.textPrimaryOf(context),
                  ),
                ),
                TextSpan(text: subtitle),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
