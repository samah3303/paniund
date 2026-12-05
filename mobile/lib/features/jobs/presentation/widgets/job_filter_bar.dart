import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/nordic_text_field.dart';
import '../controllers/jobs_controller.dart';

class JobFilterBar extends StatelessWidget {
  final TextEditingController searchController;
  final String searchQuery;
  final JobFilter selectedFilter;
  final JobSort sortBy;
  final Map<JobFilter, int> filterCounts;
  final int visibleCount;
  final ValueChanged<String> onSearchChanged;
  final VoidCallback onClearSearch;
  final ValueChanged<JobFilter> onFilterChanged;
  final ValueChanged<JobSort> onSortChanged;

  const JobFilterBar({
    super.key,
    required this.searchController,
    required this.searchQuery,
    required this.selectedFilter,
    required this.sortBy,
    required this.filterCounts,
    required this.visibleCount,
    required this.onSearchChanged,
    required this.onClearSearch,
    required this.onFilterChanged,
    required this.onSortChanged,
  });

  static String _filterLabel(JobFilter filter, int count) {
    switch (filter) {
      case JobFilter.all:
        return 'All ($count)';
      case JobFilter.bookmarked:
        return 'Bookmarked ($count)';
      case JobFilter.highMatch:
        return '80%+ ($count)';
      case JobFilter.midMatch:
        return '60-80% ($count)';
      case JobFilter.lowMatch:
        return '<60% ($count)';
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final accent = NordicColors.accentOf(context);
    final surface = NordicColors.surfaceOf(context);
    final border = NordicColors.borderOf(context);
    final textPrimary = NordicColors.textPrimaryOf(context);
    final textSecondary = NordicColors.textSecondaryOf(context);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        NordicTextField(
          controller: searchController,
          hint: 'Search by role, company, or location...',
          prefixIcon: Icon(
            Icons.search_rounded,
            size: 20,
            color: textSecondary,
          ),
          suffixIcon: searchQuery.isNotEmpty
              ? IconButton(
                  tooltip: 'Clear search',
                  icon: Icon(
                    Icons.close_rounded,
                    size: 18,
                    color: textSecondary,
                  ),
                  onPressed: onClearSearch,
                )
              : null,
          onChanged: onSearchChanged,
        ),
        const SizedBox(height: 10),
        SizedBox(
          height: 34,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: JobFilter.values.length,
            separatorBuilder: (_, __) => const SizedBox(width: 8),
            itemBuilder: (context, index) {
              final filter = JobFilter.values[index];
              final isSelected = filter == selectedFilter;
              final count = filterCounts[filter] ?? 0;

              return InkWell(
                borderRadius: BorderRadius.circular(4),
                onTap: () => onFilterChanged(filter),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: isSelected ? accent : surface,
                    borderRadius: BorderRadius.circular(4),
                    border: Border.all(
                      color: isSelected ? accent : border,
                      width: 1,
                    ),
                  ),
                  child: Center(
                    child: Text(
                      _filterLabel(filter, count),
                      style: GoogleFonts.notoSans(
                        fontSize: 12,
                        fontWeight:
                            isSelected ? FontWeight.w700 : FontWeight.w600,
                        color: isSelected
                            ? (isDark
                                ? NordicColors.darkCanvas
                                : NordicColors.textInverse)
                            : textPrimary,
                      ),
                    ),
                  ),
                ),
              );
            },
          ),
        ),
        const SizedBox(height: 10),
        Row(
          children: [
            Flexible(
              child: Text(
                '$visibleCount ${visibleCount == 1 ? 'role' : 'roles'}',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: NordicTypography.codeSnippet.copyWith(
                  color: textSecondary,
                ),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              flex: 2,
              child: Align(
                alignment: Alignment.centerRight,
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 220),
                  child: Container(
                    height: 34,
                    padding: const EdgeInsets.symmetric(horizontal: 10),
                    decoration: BoxDecoration(
                      color: surface,
                      borderRadius: BorderRadius.circular(4),
                      border: Border.all(color: border, width: 1),
                    ),
                    child: DropdownButtonHideUnderline(
                      child: DropdownButton<JobSort>(
                        value: sortBy,
                        isDense: true,
                        isExpanded: true,
                        dropdownColor: surface,
                        icon: Icon(
                          Icons.expand_more_rounded,
                          size: 18,
                          color: textSecondary,
                        ),
                        style: GoogleFonts.notoSans(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: textPrimary,
                        ),
                        onChanged: (value) {
                          if (value != null) onSortChanged(value);
                        },
                        items: const [
                          DropdownMenuItem(
                            value: JobSort.match,
                            child: Text(
                              'Sort: Highest Match %',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          DropdownMenuItem(
                            value: JobSort.date,
                            child: Text(
                              'Sort: Newest First',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          DropdownMenuItem(
                            value: JobSort.company,
                            child: Text(
                              'Sort: Company A-Z',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ],
    );
  }
}
