import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/router/route_names.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../../../auth/presentation/controllers/auth_controller.dart';
import '../../../resume/presentation/controllers/resume_controller.dart';
import '../controllers/profile_controller.dart';
import '../widgets/account_info_tile.dart';
import '../widgets/api_token_card.dart';
import '../widgets/education_editor.dart';
import '../widgets/experience_editor.dart';
import '../widgets/personal_info_editor.dart';
import '../widgets/preferences_editor.dart';
import '../widgets/skills_editor.dart';
import '../widgets/target_roles_editor.dart';
import '../widgets/telegram_radar_card.dart';
import '../widgets/theme_mode_card.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  void _showFeedback(
    BuildContext context,
    WidgetRef ref, {
    required bool success,
    required String successMessage,
  }) {
    if (!context.mounted) return;
    final isDark = NordicColors.isDark(context);
    final errorMsg = ref.read(profileControllerProvider).errorMessage;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          success ? successMessage : (errorMsg ?? "Could not save changes."),
        ),
        backgroundColor: success
            ? (isDark ? NordicColors.darkSuccess : NordicColors.success)
            : (isDark ? NordicColors.darkError : NordicColors.error),
        duration: const Duration(seconds: 2),
      ),
    );
  }

  void _confirmLogout(BuildContext context, WidgetRef ref) {
    final isDark = NordicColors.isDark(context);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text("Sign Out"),
        content: const Text("Are you sure you want to end your mobile session?"),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text("Cancel"),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: NordicColors.accentOf(context),
              foregroundColor:
                  isDark ? NordicColors.darkCanvas : NordicColors.textInverse,
            ),
            onPressed: () {
              Navigator.pop(ctx);
              ref.read(authControllerProvider.notifier).logout();
            },
            child: const Text("Sign Out"),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authControllerProvider);
    final profileState = ref.watch(profileControllerProvider);
    final resumeState = ref.watch(resumeControllerProvider);

    final isDark = NordicColors.isDark(context);
    final accentColor = NordicColors.accentOf(context);
    final user = authState.user;
    final profile = profileState.profile ?? resumeState.profile;
    final atsScore = resumeState.audit?.overallScore ?? profile?.atsScore;
    final displayName = (profile?.name != null && profile!.name!.isNotEmpty)
        ? profile.name!
        : (user?.name ?? "Candidate");
    final displayEmail = (profile?.email.isNotEmpty == true)
        ? profile!.email
        : (user?.email ?? "");
    final targetRoles = profile?.targetRoles ?? const <String>[];

    return Scaffold(
      backgroundColor: NordicColors.canvasOf(context),
      appBar: AppBar(
        title: const Text("Candidate Profile & Settings"),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded),
            tooltip: "Refresh Profile",
            onPressed: () {
              ref.read(profileControllerProvider.notifier).load();
              ref.read(resumeControllerProvider.notifier).loadProfile();
            },
          ),
        ],
      ),
      body: Column(
        children: [
          if (profileState.isLoading && profileState.profile == null)
            LinearProgressIndicator(
              minHeight: 3,
              backgroundColor: NordicColors.borderOf(context),
              valueColor: AlwaysStoppedAnimation<Color>(accentColor),
            ),
          Expanded(
            child: RefreshIndicator(
              onRefresh: () async {
                await Future.wait([
                  ref.read(profileControllerProvider.notifier).load(),
                  ref.read(resumeControllerProvider.notifier).loadProfile(),
                ]);
              },
              child: SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    if (profileState.profile == null &&
                        !profileState.isLoading &&
                        profileState.errorMessage != null) ...[
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: isDark
                              ? NordicColors.darkScoreLowBg
                              : NordicColors.scoreLowBg,
                          borderRadius: BorderRadius.circular(4),
                          border: Border.all(
                            color: (isDark
                                    ? NordicColors.darkError
                                    : NordicColors.error)
                                .withValues(alpha: 0.35),
                          ),
                        ),
                        child: Row(
                          children: [
                            Icon(
                              Icons.error_outline_rounded,
                              size: 18,
                              color: isDark
                                  ? NordicColors.darkError
                                  : NordicColors.error,
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                profileState.errorMessage!,
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w600,
                                  color: isDark
                                      ? NordicColors.darkError
                                      : NordicColors.error,
                                ),
                              ),
                            ),
                            TextButton(
                              onPressed: () => ref
                                  .read(profileControllerProvider.notifier)
                                  .load(),
                              child: const Text("Retry"),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),
                    ],
                    // 1. Account Info Tile
                    AccountInfoTile(
                      name: displayName,
                      email: displayEmail,
                      atsScore: atsScore,
                    ),
                    const SizedBox(height: 16),

                    // 2. Theme Mode Card
                    const ThemeModeCard(),
                    const SizedBox(height: 16),

                    // 3. Personal Information Editor
                    PersonalInfoEditor(
                      profile: profile,
                      fallbackName: user?.name,
                      fallbackEmail: user?.email,
                      isSaving: profileState.isUpdating,
                      onSave: ({
                        required name,
                        phone,
                        location,
                        jobType,
                        linkedinUrl,
                        portfolioUrl,
                        githubUrl,
                        summary,
                      }) async {
                        final ok = await ref
                            .read(profileControllerProvider.notifier)
                            .updatePersonalInfo(
                              name: name,
                              phone: phone,
                              location: location,
                              jobType: jobType,
                              linkedinUrl: linkedinUrl,
                              portfolioUrl: portfolioUrl,
                              githubUrl: githubUrl,
                              summary: summary,
                            );
                        if (context.mounted) {
                          _showFeedback(
                            context,
                            ref,
                            success: ok,
                            successMessage: "Personal information saved.",
                          );
                        }
                      },
                    ),
                    const SizedBox(height: 16),

                    // 4. Target Roles Editor
                    TargetRolesEditor(
                      key: ValueKey('target_roles_${targetRoles.join("|")}'),
                      initialRoles: targetRoles,
                      onSave: (roles) async {
                        final ok = await ref
                            .read(profileControllerProvider.notifier)
                            .updateRoles(roles);
                        if (context.mounted) {
                          _showFeedback(
                            context,
                            ref,
                            success: ok,
                            successMessage: "Target roles updated.",
                          );
                        }
                      },
                    ),
                    const SizedBox(height: 16),

                    // 5. Skills Editor
                    SkillsEditor(
                      initialSkills: profile?.skills ?? const [],
                      isSaving: profileState.isUpdating,
                      onSave: (skills) async {
                        final ok = await ref
                            .read(profileControllerProvider.notifier)
                            .updateSkills(skills);
                        if (context.mounted) {
                          _showFeedback(
                            context,
                            ref,
                            success: ok,
                            successMessage: "Skills updated.",
                          );
                        }
                        return ok;
                      },
                    ),
                    const SizedBox(height: 16),

                    // 6. Work Experience Editor
                    ExperienceEditor(
                      initialExperience: profile?.experience ?? const [],
                      isSaving: profileState.isUpdating,
                      onSave: (experience) async {
                        final ok = await ref
                            .read(profileControllerProvider.notifier)
                            .updateExperience(experience);
                        if (context.mounted) {
                          _showFeedback(
                            context,
                            ref,
                            success: ok,
                            successMessage: "Work experience saved.",
                          );
                        }
                      },
                    ),
                    const SizedBox(height: 16),

                    // 7. Education Editor
                    EducationEditor(
                      initialEducation: profile?.education ?? const [],
                      isSaving: profileState.isUpdating,
                      onSave: (education) async {
                        final ok = await ref
                            .read(profileControllerProvider.notifier)
                            .updateEducation(education);
                        if (context.mounted) {
                          _showFeedback(
                            context,
                            ref,
                            success: ok,
                            successMessage: "Education history saved.",
                          );
                        }
                      },
                    ),
                    const SizedBox(height: 16),

                    // 8. Job Search Preferences Editor
                    PreferencesEditor(
                      initialPreferences: profile?.preferences,
                      isSaving: profileState.isUpdating,
                      onSave: (prefs) async {
                        final ok = await ref
                            .read(profileControllerProvider.notifier)
                            .updatePreferences(prefs);
                        if (context.mounted) {
                          _showFeedback(
                            context,
                            ref,
                            success: ok,
                            successMessage: "Job preferences saved.",
                          );
                        }
                      },
                    ),
                    const SizedBox(height: 16),

                    // 9. Telegram Daily Job Radar
                    TelegramRadarCard(
                      userId: profile?.id ?? user?.id ?? '',
                      telegramChatId: profile?.telegramChatId,
                      radarEnabled: profile?.radarEnabled ?? false,
                    ),
                    const SizedBox(height: 16),

                    // 10. API Token Card
                    ApiTokenCard(
                      apiToken: profileState.apiToken,
                      isRegenerating: profileState.isRegeneratingToken,
                      onRegenerate: () async {
                        final ok = await ref
                            .read(profileControllerProvider.notifier)
                            .regenerateToken();
                        if (context.mounted) {
                          _showFeedback(
                            context,
                            ref,
                            success: ok,
                            successMessage: "New API token generated.",
                          );
                        }
                      },
                    ),
                    const SizedBox(height: 16),

                    // 11. Resume Management
                    Text("Resume & ATS Settings", style: NordicTypography.h3),
                    const SizedBox(height: 8),
                    NordicCard(
                      padding: EdgeInsets.zero,
                      child: Material(
                        type: MaterialType.transparency,
                        child: Column(
                          children: [
                            ListTile(
                              leading: Icon(
                                Icons.analytics_outlined,
                                color: accentColor,
                              ),
                              title: const Text("ATS Audit & Score Breakdown"),
                              subtitle: Text(
                                profile?.resumeFileName != null
                                    ? profile!.resumeFileName!
                                    : "Upload to calculate score",
                                style: NordicTypography.bodySmallMuted(context),
                              ),
                              trailing: Icon(
                                Icons.chevron_right_rounded,
                                color: NordicColors.textSecondaryOf(context),
                              ),
                              onTap: () => context.push(RouteNames.resumeAudit),
                            ),
                            Divider(
                              height: 1,
                              color: NordicColors.borderOf(context),
                            ),
                            ListTile(
                              leading: Icon(
                                Icons.cloud_upload_outlined,
                                color: accentColor,
                              ),
                              title: const Text("Upload Updated Resume"),
                              subtitle: Text(
                                "PDF, DOCX, DOC, TXT (Max 10MB)",
                                style: NordicTypography.bodySmallMuted(context),
                              ),
                              trailing: Icon(
                                Icons.chevron_right_rounded,
                                color: NordicColors.textSecondaryOf(context),
                              ),
                              onTap: () =>
                                  context.push(RouteNames.resumeUpload),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 24),

                    // 12. Sign Out Button
                    NordicButton(
                      label: "Sign Out",
                      icon: const Icon(Icons.logout_rounded, size: 18),
                      variant: NordicButtonVariant.outline,
                      fullWidth: true,
                      onPressed: () => _confirmLogout(context, ref),
                    ),
                    const SizedBox(height: 20),

                    // App Footer
                    Center(
                      child: Text(
                        "paniund Mobile • v1.0.0+1 • ${isDark ? 'Obsidian Dark' : 'Nordic Yellow'}",
                        style: GoogleFonts.jetBrainsMono(
                          fontSize: 10,
                          color: NordicColors.textSecondaryOf(context),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
