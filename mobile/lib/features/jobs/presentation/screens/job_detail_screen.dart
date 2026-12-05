import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:share_plus/share_plus.dart';
import '../../../../core/router/route_names.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/ats_score_meter.dart';
import '../../../../shared/widgets/loading_indicator.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../controllers/job_detail_controller.dart';
import '../widgets/cover_letter_tab.dart';
import '../widgets/followup_email_tab.dart';
import '../widgets/job_details_tab.dart';
import '../widgets/linkedin_outreach_tab.dart';
import '../widgets/resume_updates_tab.dart';

class JobDetailScreen extends ConsumerStatefulWidget {
  final String jobId;
  final int initialTabIndex;

  const JobDetailScreen({
    super.key,
    required this.jobId,
    this.initialTabIndex = 0,
  });

  @override
  ConsumerState<JobDetailScreen> createState() => _JobDetailScreenState();
}

class _JobDetailScreenState extends ConsumerState<JobDetailScreen>
    with SingleTickerProviderStateMixin {
  late final TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(
      length: 5,
      vsync: this,
      initialIndex: widget.initialTabIndex.clamp(0, 4),
    );
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  void _copySourceUrl(String url) {
    Clipboard.setData(ClipboardData(text: url));
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Job link copied to clipboard')),
    );
  }

  @override
  Widget build(BuildContext context) {
    final provider = jobDetailControllerProvider(widget.jobId);
    final state = ref.watch(provider);
    final controller = ref.read(provider.notifier);

    ref.listen<JobDetailState>(provider, (prev, next) {
      if (!mounted) return;
      final msg = next.actionError ?? next.statusMessage;
      final prevMsg = prev?.actionError ?? prev?.statusMessage;
      if (msg != null && msg != prevMsg) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(msg)),
        );
        controller.clearMessages();
      }
    });

    final isDark = NordicColors.isDark(context);
    final canvas = NordicColors.canvasOf(context);
    final surface = NordicColors.surfaceOf(context);
    final border = NordicColors.borderOf(context);
    final textPrimary = NordicColors.textPrimaryOf(context);
    final textSecondary = NordicColors.textSecondaryOf(context);
    final accent = NordicColors.accentOf(context);
    final successColor = isDark ? NordicColors.darkSuccess : NordicColors.success;
    final errorColor = isDark ? NordicColors.darkError : NordicColors.error;

    final job = state.job;

    return Scaffold(
      backgroundColor: canvas,
      appBar: AppBar(
        title: Text(job?.company ?? 'Job Detail'),
        actions: [
          if (job != null) ...[
            IconButton(
              tooltip: job.isBookmarked ? 'Remove bookmark' : 'Bookmark job',
              icon: Icon(
                job.isBookmarked
                    ? Icons.bookmark_rounded
                    : Icons.bookmark_border_rounded,
              ),
              onPressed: state.isBookmarkUpdating
                  ? null
                  : () => controller.toggleBookmark(),
            ),
            if (job.sourceUrl != null && job.sourceUrl!.trim().isNotEmpty)
              IconButton(
                tooltip: 'Share job link',
                icon: const Icon(Icons.share_outlined),
                onPressed: () {
                  Share.share(
                    '${job.title} at ${job.company ?? ''}\n${job.sourceUrl}',
                    subject: job.title,
                  );
                },
              ),
          ],
        ],
      ),
      body: _buildBody(
        context,
        state: state,
        controller: controller,
        surface: surface,
        border: border,
        textPrimary: textPrimary,
        textSecondary: textSecondary,
        accent: accent,
        errorColor: errorColor,
      ),
      bottomNavigationBar: job == null
          ? null
          : SafeArea(
              top: false,
              child: Container(
                padding: const EdgeInsets.fromLTRB(16, 10, 16, 10),
                decoration: BoxDecoration(
                  color: surface,
                  border: Border(top: BorderSide(color: border)),
                ),
                child: Row(
                  children: [
                    Expanded(
                      flex: 3,
                      child: state.isApplied
                          ? Wrap(
                              spacing: 6,
                              runSpacing: 4,
                              crossAxisAlignment: WrapCrossAlignment.center,
                              children: [
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 10,
                                    vertical: 8,
                                  ),
                                  decoration: BoxDecoration(
                                    color: successColor.withValues(alpha: 0.14),
                                    borderRadius: BorderRadius.circular(4),
                                    border: Border.all(
                                      color: successColor.withValues(alpha: 0.4),
                                    ),
                                  ),
                                  child: Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Icon(
                                        Icons.check_circle_rounded,
                                        size: 16,
                                        color: successColor,
                                      ),
                                      const SizedBox(width: 6),
                                      Flexible(
                                        child: Text(
                                          'Applied',
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: GoogleFonts.jetBrainsMono(
                                            fontSize: 12,
                                            fontWeight: FontWeight.w700,
                                            color: successColor,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                TextButton(
                                  style: TextButton.styleFrom(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 8,
                                      vertical: 6,
                                    ),
                                    minimumSize: const Size(0, 36),
                                    tapTargetSize:
                                        MaterialTapTargetSize.shrinkWrap,
                                  ),
                                  onPressed: () {
                                    GoRouter.maybeOf(context)
                                        ?.go(RouteNames.tracker);
                                  },
                                  child: const Text(
                                    'Tracker ->',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                              ],
                            )
                          : NordicButton(
                              label: 'Mark as Applied',
                              variant: NordicButtonVariant.navy,
                              height: 42,
                              isLoading: state.isMarkingApplied,
                              onPressed: state.isMarkingApplied
                                  ? null
                                  : () => controller.markApplied(),
                            ),
                    ),
                    if (job.sourceUrl != null &&
                        job.sourceUrl!.trim().isNotEmpty) ...[
                      const SizedBox(width: 8),
                      Flexible(
                        flex: 2,
                        child: NordicButton(
                          label: 'Job Link',
                          variant: NordicButtonVariant.primary,
                          height: 42,
                          icon: const Icon(Icons.copy_rounded, size: 16),
                          onPressed: () => _copySourceUrl(job.sourceUrl!),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
    );
  }

  Widget _buildBody(
    BuildContext context, {
    required JobDetailState state,
    required JobDetailController controller,
    required Color surface,
    required Color border,
    required Color textPrimary,
    required Color textSecondary,
    required Color accent,
    required Color errorColor,
  }) {
    if (state.isLoading && state.job == null) {
      return const LoadingIndicator(message: 'Loading job details...');
    }

    if (state.loadError != null && state.job == null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: NordicCard(
            borderColor: errorColor,
            padding: const EdgeInsets.all(18),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(Icons.error_outline_rounded, size: 32, color: errorColor),
                const SizedBox(height: 10),
                Text(
                  state.loadError!,
                  textAlign: TextAlign.center,
                  style: NordicTypography.bodyMedium.copyWith(color: textPrimary),
                ),
                const SizedBox(height: 14),
                NordicButton(
                  label: 'Retry',
                  variant: NordicButtonVariant.primary,
                  onPressed: () => controller.load(),
                ),
              ],
            ),
          ),
        ),
      );
    }

    final job = state.job;
    if (job == null) return const SizedBox.shrink();

    return Column(
      children: [
        Container(
          width: double.infinity,
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
          decoration: BoxDecoration(
            color: surface,
            border: Border(bottom: BorderSide(color: border)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Row(
                      children: [
                        if (job.source != null &&
                            job.source!.trim().isNotEmpty) ...[
                          Flexible(
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 6,
                                vertical: 2,
                              ),
                              decoration: BoxDecoration(
                                color: accent.withValues(alpha: 0.12),
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: Text(
                                job.source!.toUpperCase(),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: GoogleFonts.jetBrainsMono(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                  color: accent,
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                        ],
                        Expanded(
                          flex: 2,
                          child: Text(
                            (job.company ?? 'Enterprise Employer')
                                .toUpperCase(),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: GoogleFonts.notoSans(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              letterSpacing: 0.4,
                              color: textSecondary,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  if (job.matchScore != null) ...[
                    const SizedBox(width: 6),
                    ScoreBadge(score: job.matchScore!, compact: true),
                  ],
                ],
              ),
              const SizedBox(height: 6),
              Text(
                job.title,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: NordicTypography.h3.copyWith(color: textPrimary),
              ),
              const SizedBox(height: 6),
              Wrap(
                spacing: 12,
                runSpacing: 4,
                children: [
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        Icons.location_on_outlined,
                        size: 14,
                        color: textSecondary,
                      ),
                      const SizedBox(width: 4),
                      Flexible(
                        child: Text(
                          job.location?.trim().isNotEmpty == true
                              ? job.location!
                              : 'Remote / Hybrid',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: NordicTypography.bodySmallMuted(context),
                        ),
                      ),
                    ],
                  ),
                  if (job.salary != null && job.salary!.trim().isNotEmpty)
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          Icons.payments_outlined,
                          size: 14,
                          color: textSecondary,
                        ),
                        const SizedBox(width: 4),
                        Flexible(
                          child: Text(
                            job.salary!,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: NordicTypography.codeSnippet.copyWith(
                              color: textPrimary,
                            ),
                          ),
                        ),
                      ],
                    ),
                  if (job.jobType != null && job.jobType!.trim().isNotEmpty)
                    Text(
                      job.jobType!,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: NordicTypography.bodySmallMuted(context),
                    ),
                ],
              ),
            ],
          ),
        ),
        Container(
          color: surface,
          child: TabBar(
            controller: _tabController,
            isScrollable: true,
            tabAlignment: TabAlignment.start,
            labelColor: accent,
            unselectedLabelColor: textSecondary,
            indicatorColor: accent,
            indicatorWeight: 3,
            labelStyle: GoogleFonts.notoSans(
              fontSize: 13,
              fontWeight: FontWeight.w700,
            ),
            unselectedLabelStyle: GoogleFonts.notoSans(
              fontSize: 13,
              fontWeight: FontWeight.w500,
            ),
            tabs: const [
              Tab(text: 'Job Info'),
              Tab(text: 'Resume Fixes'),
              Tab(text: 'Cover Letter'),
              Tab(text: 'Follow-Up'),
              Tab(text: 'LinkedIn'),
            ],
          ),
        ),
        Divider(height: 1, color: border),
        Expanded(
          child: TabBarView(
            controller: _tabController,
            children: [
              JobDetailsTab(
                state: state,
                onSwitchToResumeTab: () => _tabController.animateTo(1),
                onAddSkill: controller.addSkillToProfile,
              ),
              ResumeUpdatesTab(
                state: state,
                onToneChanged: controller.setTone,
                onGenerate: controller.generateResumeUpdates,
                onAddSkill: controller.addSkillToProfile,
                onUpdateSummaryDraft: controller.updateSummaryUpgradeDraft,
                onUpdateBulletDraft: controller.updateBulletUpgradeDraft,
              ),
              CoverLetterTab(
                state: state,
                onToneChanged: controller.setTone,
                onGenerate: controller.generateCoverLetter,
                onDraftChanged: controller.updateCoverLetterDraft,
              ),
              FollowUpTab(
                state: state,
                onContextChanged: controller.setFollowupContext,
                onToneChanged: controller.setTone,
                onGenerate: controller.generateFollowupEmail,
                onDraftChanged: controller.updateFollowupEmailDraft,
              ),
              LinkedInTab(
                state: state,
                onTypeChanged: controller.setLinkedinType,
                onToneChanged: controller.setTone,
                onGenerate: controller.generateLinkedinMessage,
                onDraftChanged: controller.updateLinkedinMessageDraft,
              ),
            ],
          ),
        ),
      ],
    );
  }
}
