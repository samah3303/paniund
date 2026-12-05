import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/ats_score_meter.dart';
import '../../../../shared/widgets/loading_indicator.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../../../../shared/widgets/nordic_text_field.dart';
import '../../../profile/presentation/controllers/profile_controller.dart';
import '../../../resume/presentation/controllers/resume_controller.dart';
import '../../data/jobs_repository.dart';
import '../../data/models/ai_job_search_result.dart';
import '../controllers/jobs_controller.dart';
import '../screens/job_detail_screen.dart';

class AiJobRadarSheet extends ConsumerStatefulWidget {
  const AiJobRadarSheet({super.key});

  @override
  ConsumerState<AiJobRadarSheet> createState() => _AiJobRadarSheetState();
}

class _AiJobRadarSheetState extends ConsumerState<AiJobRadarSheet> {
  final _promptController = TextEditingController();
  final _locationController = TextEditingController();
  bool _prefilled = false;

  @override
  void initState() {
    super.initState();
    _prefillFromProfile();
  }

  @override
  void dispose() {
    _promptController.dispose();
    _locationController.dispose();
    super.dispose();
  }

  Future<void> _prefillFromProfile() async {
    final profile = ref.read(profileControllerProvider).profile ??
        ref.read(resumeControllerProvider).profile;

    if (profile != null) {
      if (profile.targetRoles.isNotEmpty) {
        _promptController.text = profile.targetRoles.first;
      } else if (profile.experience.isNotEmpty &&
          profile.experience.first['title'] != null) {
        _promptController.text = profile.experience.first['title'].toString();
      }
      if (profile.location != null && profile.location!.trim().isNotEmpty) {
        _locationController.text = profile.location!.trim();
      }
    }

    // Also inspect raw profile preferences if available (e.g. preferred locations)
    final rawRes = await ref.read(jobsRepositoryProvider).getProfileRaw();
    if (!mounted || _prefilled) return;

    if (rawRes.success && rawRes.data != null) {
      final raw = rawRes.data!;
      if (_promptController.text.trim().isEmpty && raw['targetRoles'] is List) {
        final roles = raw['targetRoles'] as List;
        if (roles.isNotEmpty) {
          _promptController.text = roles.first.toString();
        }
      }
      final prefs = raw['preferences'];
      if (_locationController.text.trim().isEmpty &&
          prefs is Map &&
          prefs['locations'] is List &&
          (prefs['locations'] as List).isNotEmpty) {
        _locationController.text =
            (prefs['locations'] as List).first.toString();
      } else if (_locationController.text.trim().isEmpty &&
          raw['location'] is String) {
        _locationController.text = raw['location'] as String;
      }
    }

    if (_promptController.text.trim().isEmpty) {
      _promptController.text = 'Software Engineer';
    }
    if (_locationController.text.trim().isEmpty) {
      _locationController.text = 'Remote';
    }
    _prefilled = true;
    if (mounted) setState(() {});
  }

  Future<void> _openTailorScreen(int index) async {
    final controller = ref.read(jobsControllerProvider.notifier);
    final saved = await controller.saveAiResult(index);
    if (!mounted || saved == null) return;

    final navigator = Navigator.of(context);
    navigator.pop();
    navigator.push(
      MaterialPageRoute(
        builder: (_) => JobDetailScreen(
          jobId: saved.id,
          initialTabIndex: 1,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(jobsControllerProvider);
    final isDark = NordicColors.isDark(context);
    final surface = NordicColors.surfaceOf(context);
    final canvas = NordicColors.canvasOf(context);
    final border = NordicColors.borderOf(context);
    final textPrimary = NordicColors.textPrimaryOf(context);
    final textSecondary = NordicColors.textSecondaryOf(context);
    final accent = NordicColors.accentOf(context);
    final errorColor = isDark ? NordicColors.darkError : NordicColors.error;

    final unsavedCount = state.aiResults.indexed
        .where((e) => !e.$2.isSaved && !state.savedAiJobIds.containsKey(e.$1))
        .length;

    return Container(
      constraints: BoxConstraints(
        maxHeight: MediaQuery.of(context).size.height * 0.9,
      ),
      decoration: BoxDecoration(
        color: surface,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(8)),
        border: Border(top: BorderSide(color: border)),
      ),
      child: Column(
        children: [
          const SizedBox(height: 10),
          Container(
            width: 40,
            height: 4,
            decoration: BoxDecoration(
              color: border,
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 8, 10),
            child: Row(
              children: [
                Icon(Icons.radar_rounded, size: 22, color: accent),
                const SizedBox(width: 8),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'AI Job Finder & Radar',
                        style: NordicTypography.h3.copyWith(color: textPrimary),
                      ),
                      Text(
                        'Naukri Gulf • Indeed • LinkedIn • Greenhouse',
                        style: NordicTypography.bodySmallMuted(context),
                      ),
                    ],
                  ),
                ),
                IconButton(
                  tooltip: 'Close',
                  onPressed: () => Navigator.of(context).pop(),
                  icon: Icon(Icons.close_rounded, color: textSecondary),
                ),
              ],
            ),
          ),
          Divider(height: 1, color: border),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                NordicTextField(
                  label: 'Job Title / Keywords',
                  hint: 'e.g. Senior Flutter Engineer',
                  controller: _promptController,
                ),
                const SizedBox(height: 10),
                NordicTextField(
                  label: 'Target Location',
                  hint: 'e.g. Dubai, UAE or Remote',
                  controller: _locationController,
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: NordicButton(
                        label: 'Search Live Jobs',
                        variant: NordicButtonVariant.navy,
                        isLoading: state.isAiSearching,
                        icon: const Icon(Icons.search_rounded, size: 17),
                        onPressed: state.isAiSearching
                            ? null
                            : () {
                                ref
                                    .read(jobsControllerProvider.notifier)
                                    .runAiSearch(
                                      prompt: _promptController.text,
                                      location: _locationController.text,
                                    );
                              },
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: NordicButton(
                        label: 'Profile Radar',
                        variant: NordicButtonVariant.outline,
                        isLoading: state.isAiSearching,
                        icon: const Icon(Icons.radar_rounded, size: 17),
                        onPressed: state.isAiSearching
                            ? null
                            : () {
                                ref
                                    .read(jobsControllerProvider.notifier)
                                    .runRadar();
                              },
                      ),
                    ),
                  ],
                ),
                if (state.radarMessage != null &&
                    state.radarMessage!.trim().isNotEmpty) ...[
                  const SizedBox(height: 12),
                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: canvas,
                      borderRadius: BorderRadius.circular(4),
                      border: Border.all(color: border),
                    ),
                    child: Text(
                      state.radarMessage!,
                      style: NordicTypography.bodySmall.copyWith(
                        color: textPrimary,
                      ),
                    ),
                  ),
                ],
                if (state.aiResults.isNotEmpty && unsavedCount > 0) ...[
                  const SizedBox(height: 12),
                  NordicButton(
                    label: '+ Save All ($unsavedCount)',
                    variant: NordicButtonVariant.primary,
                    fullWidth: true,
                    onPressed: state.savingAiIndices.isNotEmpty
                        ? null
                        : () async {
                            final saved = await ref
                                .read(jobsControllerProvider.notifier)
                                .saveAllAiResults();
                            if (!context.mounted) return;
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text(
                                  'Saved $saved job${saved == 1 ? '' : 's'} to your list.',
                                ),
                              ),
                            );
                          },
                  ),
                ],
                const SizedBox(height: 16),
                if (state.isAiSearching)
                  const Padding(
                    padding: EdgeInsets.symmetric(vertical: 32),
                    child: LoadingIndicator(
                      message: 'Scanning live job boards & scoring ATS fit...',
                    ),
                  )
                else if (state.aiSearchError != null)
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: errorColor.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(4),
                      border: Border.all(color: errorColor),
                    ),
                    child: Text(
                      state.aiSearchError!,
                      style: NordicTypography.bodySmall.copyWith(
                        color: errorColor,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  )
                else if (state.hasSearchedAi && state.aiResults.isEmpty)
                  NordicCard(
                    backgroundColor: canvas,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'No matching listings returned',
                          style: NordicTypography.h3.copyWith(color: textPrimary),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          'Try broadening your job title keywords or switching location to Remote.',
                          style: NordicTypography.bodySmallMuted(context),
                        ),
                      ],
                    ),
                  )
                else
                  ...List.generate(state.aiResults.length, (index) {
                    final item = state.aiResults[index];
                    final isSaved = item.isSaved ||
                        state.savedAiJobIds.containsKey(index);
                    final isSaving = state.savingAiIndices.contains(index);
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: _AiResultCard(
                        item: item,
                        isSaved: isSaved,
                        isSaving: isSaving,
                        onSave: () async {
                          final saved = await ref
                              .read(jobsControllerProvider.notifier)
                              .saveAiResult(index);
                          if (!context.mounted || saved == null) return;
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text('Saved "${saved.title}"'),
                            ),
                          );
                        },
                        onSaveAndTailor: () => _openTailorScreen(index),
                      ),
                    );
                  }),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _AiResultCard extends StatelessWidget {
  final AiJobSearchResult item;
  final bool isSaved;
  final bool isSaving;
  final VoidCallback onSave;
  final VoidCallback onSaveAndTailor;

  const _AiResultCard({
    required this.item,
    required this.isSaved,
    required this.isSaving,
    required this.onSave,
    required this.onSaveAndTailor,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final textPrimary = NordicColors.textPrimaryOf(context);
    final textSecondary = NordicColors.textSecondaryOf(context);
    final border = NordicColors.borderOf(context);
    final matchedColor = isDark ? NordicColors.darkSuccess : NordicColors.success;
    final missingColor = isDark ? NordicColors.darkWarning : NordicColors.warning;

    return NordicCard(
      padding: const EdgeInsets.all(14),
      leftAccentColor:
          NordicColors.getScoreColor(item.matchScore, isDark: isDark),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Row(
                  children: [
                    Flexible(
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 6,
                          vertical: 2,
                        ),
                        decoration: BoxDecoration(
                          color: NordicColors.accentOf(context)
                              .withValues(alpha: 0.12),
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: Text(
                          item.source.toUpperCase(),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: GoogleFonts.jetBrainsMono(
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                            color: NordicColors.accentOf(context),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      flex: 2,
                      child: Text(
                        item.company.toUpperCase(),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.notoSans(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: textSecondary,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 6),
              ScoreBadge(score: item.matchScore, compact: true),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            item.title,
            style: NordicTypography.h3.copyWith(color: textPrimary),
          ),
          const SizedBox(height: 4),
          Wrap(
            spacing: 10,
            runSpacing: 4,
            children: [
              Text(
                item.location,
                style: NordicTypography.bodySmallMuted(context),
              ),
              if (item.salary != null && item.salary!.trim().isNotEmpty)
                Text(
                  item.salary!,
                  style: NordicTypography.codeSnippet.copyWith(
                    color: textPrimary,
                  ),
                ),
              Text(
                item.jobType,
                style: NordicTypography.bodySmallMuted(context),
              ),
            ],
          ),
          if (item.fitReason != null && item.fitReason!.trim().isNotEmpty) ...[
            const SizedBox(height: 8),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: isDark
                    ? NordicColors.darkSurfaceElevated
                    : NordicColors.canvasLight,
                borderRadius: BorderRadius.circular(4),
                border: Border.all(color: border),
              ),
              child: Text(
                item.fitReason!,
                style: NordicTypography.bodySmall.copyWith(color: textPrimary),
              ),
            ),
          ],
          if (item.matchedSkills.isNotEmpty || item.missingSkills.isNotEmpty) ...[
            const SizedBox(height: 8),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: [
                ...item.matchedSkills.take(5).map(
                      (s) => Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 7,
                          vertical: 3,
                        ),
                        decoration: BoxDecoration(
                          color: matchedColor.withValues(alpha: 0.14),
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: Text(
                          '✓ $s',
                          style: GoogleFonts.jetBrainsMono(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: matchedColor,
                          ),
                        ),
                      ),
                    ),
                ...item.missingSkills.take(4).map(
                      (s) => Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 7,
                          vertical: 3,
                        ),
                        decoration: BoxDecoration(
                          color: missingColor.withValues(alpha: 0.14),
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: Text(
                          '+ $s',
                          style: GoogleFonts.jetBrainsMono(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: missingColor,
                          ),
                        ),
                      ),
                    ),
              ],
            ),
          ],
          const SizedBox(height: 12),
          Row(
            children: [
              if (item.sourceUrl.trim().isNotEmpty) ...[
                IconButton(
                  tooltip: 'Copy job link',
                  onPressed: () {
                    Clipboard.setData(ClipboardData(text: item.sourceUrl));
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Listing URL copied to clipboard'),
                      ),
                    );
                  },
                  icon: Icon(
                    Icons.link_rounded,
                    size: 20,
                    color: textSecondary,
                  ),
                ),
                const SizedBox(width: 4),
              ],
              Expanded(
                child: NordicButton(
                  label: isSaved ? '✓ Saved' : '+ Save Job',
                  variant: NordicButtonVariant.outline,
                  height: 38,
                  isLoading: isSaving,
                  onPressed: (isSaved || isSaving) ? null : onSave,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: NordicButton(
                  label: 'Save & Tailor',
                  variant: NordicButtonVariant.primary,
                  height: 38,
                  onPressed: isSaving ? null : onSaveAndTailor,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
