import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:share_plus/share_plus.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/ats_score_meter.dart';
import '../../../../shared/widgets/loading_indicator.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../../../ai_generator/data/models/generation_request_model.dart';
import '../../data/models/resume_updates_model.dart';
import '../controllers/job_detail_controller.dart';
import 'tone_selector_bar.dart';

class ResumeUpdatesTab extends StatefulWidget {
  final JobDetailState state;
  final ValueChanged<GenerationTone> onToneChanged;
  final VoidCallback onGenerate;
  final ValueChanged<String> onAddSkill;
  final ValueChanged<String> onUpdateSummaryDraft;
  final void Function(int index, String updatedText) onUpdateBulletDraft;

  const ResumeUpdatesTab({
    super.key,
    required this.state,
    required this.onToneChanged,
    required this.onGenerate,
    required this.onAddSkill,
    required this.onUpdateSummaryDraft,
    required this.onUpdateBulletDraft,
  });

  @override
  State<ResumeUpdatesTab> createState() => _ResumeUpdatesTabState();
}

class _ResumeUpdatesTabState extends State<ResumeUpdatesTab> {
  final TextEditingController _summaryController = TextEditingController();
  final FocusNode _summaryFocus = FocusNode();
  final Map<int, TextEditingController> _bulletControllers = {};
  final Map<int, FocusNode> _bulletFocusNodes = {};

  @override
  void initState() {
    super.initState();
    _syncControllers(force: true);
  }

  @override
  void didUpdateWidget(covariant ResumeUpdatesTab oldWidget) {
    super.didUpdateWidget(oldWidget);
    final finishedGeneration =
        oldWidget.state.generationRevision != widget.state.generationRevision ||
            (oldWidget.state.generatingTab == 'resume_updates' &&
                widget.state.generatingTab == null);
    final changedModel =
        oldWidget.state.resumeUpdates != widget.state.resumeUpdates;
    if (finishedGeneration || changedModel) {
      _syncControllers(force: finishedGeneration);
    }
  }

  void _syncControllers({bool force = false}) {
    final updates = widget.state.resumeUpdates;
    if (updates == null) return;

    final summaryText = updates.summaryUpgrade?.suggestedSummary ?? '';
    if ((force || !_summaryFocus.hasFocus) &&
        _summaryController.text != summaryText) {
      _summaryController.text = summaryText;
    }

    for (var i = 0; i < updates.bulletUpgrades.length; i++) {
      final ctrl = _bulletControllers.putIfAbsent(
        i,
        () => TextEditingController(),
      );
      final focus = _bulletFocusNodes.putIfAbsent(i, () => FocusNode());
      final target = updates.bulletUpgrades[i].updated;
      if ((force || !focus.hasFocus) && ctrl.text != target) {
        ctrl.text = target;
      }
    }

    final excessKeys = _bulletControllers.keys
        .where((k) => k >= updates.bulletUpgrades.length)
        .toList();
    for (final k in excessKeys) {
      _bulletControllers.remove(k)?.dispose();
      _bulletFocusNodes.remove(k)?.dispose();
    }
  }

  @override
  void dispose() {
    _summaryController.dispose();
    _summaryFocus.dispose();
    for (final c in _bulletControllers.values) {
      c.dispose();
    }
    for (final f in _bulletFocusNodes.values) {
      f.dispose();
    }
    super.dispose();
  }

  void _copyText(String text, String label) {
    Clipboard.setData(ClipboardData(text: text));
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('$label copied to clipboard')),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final textPrimary = NordicColors.textPrimaryOf(context);
    final textSecondary = NordicColors.textSecondaryOf(context);
    final border = NordicColors.borderOf(context);
    final surface = NordicColors.surfaceOf(context);
    final accent = NordicColors.accentOf(context);
    final successColor = isDark ? NordicColors.darkSuccess : NordicColors.success;
    final errorColor = isDark ? NordicColors.darkError : NordicColors.error;

    final isGenerating = widget.state.generatingTab == 'resume_updates';
    final updates = widget.state.resumeUpdates;
    final job = widget.state.job!;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          'TONE',
          style: GoogleFonts.jetBrainsMono(
            fontSize: 11,
            fontWeight: FontWeight.w700,
            color: textSecondary,
          ),
        ),
        const SizedBox(height: 6),
        ToneSelectorBar(
          selectedTone: widget.state.selectedTone,
          onChanged: widget.onToneChanged,
          enabled: !widget.state.isGenerating,
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: NordicButton(
                label: updates == null
                    ? 'Get Suggestions'
                    : 'Regenerate Suggestions',
                variant: NordicButtonVariant.navy,
                isLoading: isGenerating,
                icon: const Icon(Icons.auto_fix_high_rounded, size: 17),
                onPressed: widget.state.isGenerating
                    ? null
                    : () {
                        FocusScope.of(context).unfocus();
                        widget.onGenerate();
                      },
              ),
            ),
            if (updates != null) ...[
              const SizedBox(width: 8),
              IconButton(
                tooltip: 'Copy all recommendations (Markdown)',
                onPressed: () {
                  final md = updates.toMarkdown(
                    jobTitle: job.title,
                    company: job.company,
                  );
                  _copyText(md, 'Markdown plan');
                },
                icon: Icon(Icons.copy_all_rounded, color: accent),
              ),
              IconButton(
                tooltip: 'Share recommendations',
                onPressed: () {
                  final md = updates.toMarkdown(
                    jobTitle: job.title,
                    company: job.company,
                  );
                  Share.share(
                    md,
                    subject: 'Resume Optimization — ${job.title}',
                  );
                },
                icon: Icon(Icons.share_outlined, color: accent),
              ),
            ],
          ],
        ),
        const SizedBox(height: 16),
        if (isGenerating)
          const Padding(
            padding: EdgeInsets.symmetric(vertical: 40),
            child: LoadingIndicator(
              message: 'Analyzing resume against job description...',
            ),
          )
        else if (updates == null)
          NordicCard(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Tailored Resume Optimization',
                  style: NordicTypography.h3.copyWith(color: textPrimary),
                ),
                const SizedBox(height: 8),
                Text(
                  'Generate a role-specific ATS audit showing missing keywords, a tailored summary rewrite, old-vs-new bullet diffs, and brand new points to add.',
                  style: NordicTypography.bodySmallMuted(context),
                ),
                const SizedBox(height: 14),
                NordicButton(
                  label: 'Generate Optimization Plan',
                  variant: NordicButtonVariant.primary,
                  fullWidth: true,
                  onPressed: widget.state.isGenerating
                      ? null
                      : () {
                          FocusScope.of(context).unfocus();
                          widget.onGenerate();
                        },
                ),
              ],
            ),
          )
        else ...[
          // 1. ATS Match Potential Card
          NordicCard(
            padding: const EdgeInsets.all(14),
            child: Row(
              children: [
                ScoreBadge(score: updates.atsScoreForJob),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'ATS Match Potential',
                        style: GoogleFonts.notoSans(
                          fontSize: 14,
                          fontWeight: FontWeight.w700,
                          color: textPrimary,
                        ),
                      ),
                      Text(
                        'Estimated score after applying these tailored updates.',
                        style: NordicTypography.bodySmallMuted(context),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          // 2. Missing Target Keywords
          if (updates.missingSkills.isNotEmpty) ...[
            const SizedBox(height: 14),
            NordicCard(
              padding: const EdgeInsets.all(14),
              borderColor: errorColor.withValues(alpha: 0.45),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          'Missing Target Keywords',
                          style: NordicTypography.h3.copyWith(color: textPrimary),
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 2,
                        ),
                        decoration: BoxDecoration(
                          color: errorColor.withValues(alpha: 0.14),
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: Text(
                          '${updates.missingSkills.length}',
                          style: NordicTypography.codeSnippet.copyWith(
                            color: errorColor,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: updates.missingSkills.map((skill) {
                      final isAdded = widget.state.addedSkills.any(
                        (s) => s.toLowerCase() == skill.toLowerCase(),
                      );
                      final isAdding = widget.state.addingSkills.any(
                        (s) => s.toLowerCase() == skill.toLowerCase(),
                      );
                      final chipColor = isAdded ? successColor : errorColor;

                      return InkWell(
                        borderRadius: BorderRadius.circular(4),
                        onTap: (isAdded || isAdding)
                            ? null
                            : () => widget.onAddSkill(skill),
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 5,
                          ),
                          decoration: BoxDecoration(
                            color: chipColor.withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(4),
                            border: Border.all(
                              color: chipColor.withValues(alpha: 0.4),
                            ),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                isAdded
                                    ? Icons.check_rounded
                                    : Icons.add_rounded,
                                size: 14,
                                color: chipColor,
                              ),
                              const SizedBox(width: 4),
                              Flexible(
                                child: Text(
                                  isAdded ? '$skill • Added' : '$skill • + Add',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: GoogleFonts.jetBrainsMono(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                    color: chipColor,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    }).toList(),
                  ),
                ],
              ),
            ),
          ],
          // 3. Summary Upgrade
          if (updates.summaryUpgrade != null) ...[
            const SizedBox(height: 14),
            NordicCard(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          'Tailored Professional Summary',
                          style: NordicTypography.h3.copyWith(color: textPrimary),
                        ),
                      ),
                      IconButton(
                        tooltip: 'Copy summary',
                        onPressed: () => _copyText(
                          _summaryController.text,
                          'Summary',
                        ),
                        icon: Icon(Icons.copy_rounded, size: 18, color: accent),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  TextFormField(
                    controller: _summaryController,
                    focusNode: _summaryFocus,
                    maxLines: 4,
                    onChanged: widget.onUpdateSummaryDraft,
                    style: NordicTypography.bodyMedium.copyWith(
                      color: textPrimary,
                    ),
                    decoration: InputDecoration(
                      filled: true,
                      fillColor: surface,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(4),
                        borderSide: BorderSide(color: border),
                      ),
                      enabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(4),
                        borderSide: BorderSide(color: border),
                      ),
                    ),
                  ),
                  if (updates.summaryUpgrade!.reason.trim().isNotEmpty) ...[
                    const SizedBox(height: 8),
                    Text(
                      'Why this works: ${updates.summaryUpgrade!.reason}',
                      style: NordicTypography.bodySmallMuted(context),
                    ),
                  ],
                ],
              ),
            ),
          ],
          // 4. Bullet Point Upgrades (Old vs Updated Diff)
          if (updates.bulletUpgrades.isNotEmpty) ...[
            const SizedBox(height: 16),
            Text(
              'Bullet Point Upgrades (${updates.bulletUpgrades.length})',
              style: NordicTypography.h3.copyWith(color: textPrimary),
            ),
            const SizedBox(height: 8),
            ...List.generate(updates.bulletUpgrades.length, (index) {
              final bullet = updates.bulletUpgrades[index];
              final ctrl = _bulletControllers.putIfAbsent(
                index,
                () => TextEditingController(text: bullet.updated),
              );
              final focus = _bulletFocusNodes.putIfAbsent(
                index,
                () => FocusNode(),
              );

              return Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: NordicCard(
                  padding: const EdgeInsets.all(14),
                  leftAccentColor: successColor,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              bullet.section.toUpperCase(),
                              style: GoogleFonts.jetBrainsMono(
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                                color: accent,
                              ),
                            ),
                          ),
                          IconButton(
                            tooltip: 'Copy bullet',
                            padding: EdgeInsets.zero,
                            constraints: const BoxConstraints(),
                            onPressed: () =>
                                _copyText(ctrl.text, 'Updated bullet'),
                            icon: Icon(
                              Icons.copy_rounded,
                              size: 17,
                              color: accent,
                            ),
                          ),
                        ],
                      ),
                      if (bullet.keywordsAdded.isNotEmpty) ...[
                        const SizedBox(height: 6),
                        Wrap(
                          spacing: 6,
                          runSpacing: 6,
                          children: bullet.keywordsAdded
                              .map(
                                (kw) => Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 6,
                                    vertical: 2,
                                  ),
                                  decoration: BoxDecoration(
                                    color: successColor.withValues(alpha: 0.14),
                                    borderRadius: BorderRadius.circular(4),
                                  ),
                                  child: Text(
                                    '+$kw',
                                    style: GoogleFonts.jetBrainsMono(
                                      fontSize: 10.5,
                                      fontWeight: FontWeight.w700,
                                      color: successColor,
                                    ),
                                  ),
                                ),
                              )
                              .toList(),
                        ),
                      ],
                      if (bullet.original.trim().isNotEmpty) ...[
                        const SizedBox(height: 10),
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
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'OLD POINT',
                                style: GoogleFonts.jetBrainsMono(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                  color: textSecondary,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                bullet.original,
                                style: NordicTypography.mono.copyWith(
                                  fontSize: 12.5,
                                  color: textSecondary,
                                  decoration: TextDecoration.lineThrough,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                      const SizedBox(height: 10),
                      Text(
                        'UPDATED POINT (EDITABLE)',
                        style: GoogleFonts.jetBrainsMono(
                          fontSize: 10,
                          fontWeight: FontWeight.w700,
                          color: successColor,
                        ),
                      ),
                      const SizedBox(height: 4),
                      TextFormField(
                        controller: ctrl,
                        focusNode: focus,
                        maxLines: 3,
                        onChanged: (val) =>
                            widget.onUpdateBulletDraft(index, val),
                        style: NordicTypography.mono.copyWith(
                          fontSize: 12.5,
                          color: textPrimary,
                        ),
                        decoration: InputDecoration(
                          filled: true,
                          fillColor: surface,
                          enabledBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(4),
                            borderSide: BorderSide(
                              color: successColor.withValues(alpha: 0.6),
                            ),
                          ),
                          focusedBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(4),
                            borderSide: BorderSide(
                              color: successColor,
                              width: 2,
                            ),
                          ),
                        ),
                      ),
                      if (bullet.reason.trim().isNotEmpty) ...[
                        const SizedBox(height: 8),
                        Text(
                          'Why this helps: ${bullet.reason}',
                          style: NordicTypography.bodySmallMuted(context),
                        ),
                      ],
                    ],
                  ),
                ),
              );
            }),
          ],
          // 5. New Points to Add
          if (updates.newPointsToAdd.isNotEmpty) ...[
            const SizedBox(height: 10),
            Text(
              'New Points to Add (${updates.newPointsToAdd.length})',
              style: NordicTypography.h3.copyWith(color: textPrimary),
            ),
            const SizedBox(height: 8),
            ...updates.newPointsToAdd.map(
              (NewPointToAdd item) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: NordicCard(
                  padding: const EdgeInsets.all(14),
                  leftAccentColor: accent,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 6,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: accent.withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: Text(
                              'NEW ADDITION',
                              style: GoogleFonts.jetBrainsMono(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                                color: accent,
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              item.section,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: NordicTypography.bodySmallMuted(context),
                            ),
                          ),
                          IconButton(
                            tooltip: 'Copy new bullet',
                            padding: EdgeInsets.zero,
                            constraints: const BoxConstraints(),
                            onPressed: () =>
                                _copyText(item.suggestedBullet, 'New bullet'),
                            icon: Icon(
                              Icons.copy_rounded,
                              size: 17,
                              color: accent,
                            ),
                          ),
                        ],
                      ),
                      if (item.targetedRequirement.trim().isNotEmpty) ...[
                        const SizedBox(height: 6),
                        Text(
                          'Target: ${item.targetedRequirement}',
                          style: GoogleFonts.jetBrainsMono(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: textSecondary,
                          ),
                        ),
                      ],
                      const SizedBox(height: 8),
                      Text(
                        item.suggestedBullet,
                        style: NordicTypography.bodyMedium.copyWith(
                          color: textPrimary,
                        ),
                      ),
                      if (item.reason.trim().isNotEmpty) ...[
                        const SizedBox(height: 8),
                        Text(
                          'Strategy: ${item.reason}',
                          style: NordicTypography.bodySmallMuted(context),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            ),
          ],
          const SizedBox(height: 24),
        ],
      ],
    );
  }
}
