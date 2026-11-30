import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/loading_indicator.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../controllers/jobs_controller.dart';
import '../widgets/add_job_dialog.dart';
import '../widgets/ai_job_radar_sheet.dart';
import '../widgets/job_card.dart';
import '../widgets/job_filter_bar.dart';
import 'job_detail_screen.dart';

class JobsScreen extends ConsumerStatefulWidget {
  const JobsScreen({super.key});

  @override
  ConsumerState<JobsScreen> createState() => _JobsScreenState();
}

class _JobsScreenState extends ConsumerState<JobsScreen> {
  final TextEditingController _searchController = TextEditingController();

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _openAddJobDialog() {
    showDialog<void>(
      context: context,
      builder: (_) => const AddJobDialog(),
    );
  }

  void _openAiRadarSheet() {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => const AiJobRadarSheet(),
    );
  }

  void _openJobDetail(String jobId) {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => JobDetailScreen(jobId: jobId),
      ),
    );
  }

  Future<void> _confirmDelete(String jobId, String title) async {
    final isDark = NordicColors.isDark(context);
    final surface = NordicColors.surfaceOf(context);
    final border = NordicColors.borderOf(context);
    final textPrimary = NordicColors.textPrimaryOf(context);
    final errorColor = isDark ? NordicColors.darkError : NordicColors.error;

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(4),
          side: BorderSide(color: border),
        ),
        title: Text(
          'Delete Job?',
          style: NordicTypography.h3.copyWith(color: textPrimary),
        ),
        content: Text(
          'Remove "$title" and its tailored drafts from your saved jobs?',
          style: NordicTypography.bodyMedium.copyWith(
            color: NordicColors.textSecondaryOf(context),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(true),
            style: TextButton.styleFrom(foregroundColor: errorColor),
            child: const Text('Delete'),
          ),
        ],
      ),
    );

    if (confirmed != true || !mounted) return;
    final ok = await ref.read(jobsControllerProvider.notifier).deleteJob(jobId);
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          ok
              ? 'Removed "$title"'
              : (ref.read(jobsControllerProvider).errorMessage ??
                  'Failed to delete job'),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(jobsControllerProvider);
    final controller = ref.read(jobsControllerProvider.notifier);
    final isDark = NordicColors.isDark(context);
    final canvas = NordicColors.canvasOf(context);
    final border = NordicColors.borderOf(context);
    final textPrimary = NordicColors.textPrimaryOf(context);
    final errorColor = isDark ? NordicColors.darkError : NordicColors.error;
    final filtered = state.filteredJobs;

    return Scaffold(
      backgroundColor: canvas,
      appBar: AppBar(
        title: const Text('Saved Jobs'),
        actions: [
          IconButton(
            tooltip: 'AI Job Radar',
            icon: const Icon(Icons.radar_rounded),
            onPressed: _openAiRadarSheet,
          ),
          IconButton(
            tooltip: 'Refresh jobs',
            icon: const Icon(Icons.refresh_rounded),
            onPressed: () => controller.loadJobs(),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        tooltip: 'Add job',
        backgroundColor:
            isDark ? NordicColors.darkAccentCyan : NordicColors.yellow,
        foregroundColor:
            isDark ? NordicColors.darkCanvas : NordicColors.textPrimary,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(4),
        ),
        onPressed: _openAddJobDialog,
        child: const Icon(Icons.add_rounded),
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 10),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: NordicButton(
                        label: 'AI Job Radar',
                        variant: NordicButtonVariant.outline,
                        height: 40,
                        icon: const Icon(Icons.radar_rounded, size: 17),
                        onPressed: _openAiRadarSheet,
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: NordicButton(
                        label: '+ Add Job',
                        variant: NordicButtonVariant.primary,
                        height: 40,
                        onPressed: _openAddJobDialog,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                JobFilterBar(
                  searchController: _searchController,
                  searchQuery: state.searchQuery,
                  selectedFilter: state.filter,
                  sortBy: state.sortBy,
                  filterCounts: state.filterCounts,
                  visibleCount: filtered.length,
                  onSearchChanged: controller.setSearchQuery,
                  onClearSearch: () {
                    _searchController.clear();
                    controller.setSearchQuery('');
                  },
                  onFilterChanged: controller.setFilter,
                  onSortChanged: controller.setSort,
                ),
              ],
            ),
          ),
          Divider(height: 1, color: border),
          Expanded(
            child: _buildBody(
              context,
              state: state,
              filtered: filtered,
              controller: controller,
              errorColor: errorColor,
              textPrimary: textPrimary,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBody(
    BuildContext context, {
    required JobsState state,
    required List filtered,
    required JobsController controller,
    required Color errorColor,
    required Color textPrimary,
  }) {
    if (state.isLoading && state.jobs.isEmpty) {
      return const LoadingIndicator(message: 'Loading your jobs...');
    }

    if (state.errorMessage != null && state.jobs.isEmpty) {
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
                  state.errorMessage!,
                  textAlign: TextAlign.center,
                  style: NordicTypography.bodyMedium.copyWith(color: textPrimary),
                ),
                const SizedBox(height: 14),
                NordicButton(
                  label: 'Retry',
                  variant: NordicButtonVariant.primary,
                  onPressed: () => controller.loadJobs(),
                ),
              ],
            ),
          ),
        ),
      );
    }

    if (filtered.isEmpty) {
      final hasFilters =
          state.filter != JobFilter.all || state.searchQuery.trim().isNotEmpty;
      return RefreshIndicator(
        onRefresh: () => controller.loadJobs(),
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            const SizedBox(height: 24),
            NordicCard(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    hasFilters
                        ? 'No jobs match your filters'
                        : 'No saved jobs yet',
                    style: NordicTypography.h3.copyWith(color: textPrimary),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    hasFilters
                        ? 'Clear your search or score filter to see all saved roles.'
                        : 'Add a job posting by URL or scan live boards with AI Job Radar.',
                    style: NordicTypography.bodySmallMuted(context),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: NordicButton(
                          label: 'Open AI Job Radar',
                          variant: NordicButtonVariant.navy,
                          height: 40,
                          onPressed: _openAiRadarSheet,
                        ),
                      ),
                      if (hasFilters) ...[
                        const SizedBox(width: 10),
                        Expanded(
                          child: NordicButton(
                            label: 'Clear Filters',
                            variant: NordicButtonVariant.outline,
                            height: 40,
                            onPressed: () {
                              _searchController.clear();
                              controller.clearFilters();
                            },
                          ),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: () => controller.loadJobs(),
      child: ListView.separated(
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 88),
        itemCount: filtered.length,
        separatorBuilder: (_, __) => const SizedBox(height: 12),
        itemBuilder: (context, index) {
          final job = filtered[index];
          return JobCard(
            job: job,
            onTap: () => _openJobDetail(job.id),
            onToggleBookmark: () async {
              final next = !job.isBookmarked;
              final ok = await controller.toggleBookmark(job.id);
              if (!context.mounted) return;
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text(
                    ok
                        ? (next
                            ? 'Bookmarked "${job.title}"'
                            : 'Removed bookmark')
                        : (ref.read(jobsControllerProvider).errorMessage ??
                            'Bookmark update failed'),
                  ),
                ),
              );
            },
            onMarkApplied: () async {
              final ok = await controller.markApplied(job.id);
              if (!context.mounted) return;
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text(
                    ok
                        ? 'Marked "${job.title}" as Applied'
                        : (ref.read(jobsControllerProvider).errorMessage ??
                            'Could not mark as applied'),
                  ),
                ),
              );
            },
            onDelete: () => _confirmDelete(job.id, job.title),
          );
        },
      ),
    );
  }
}
