import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:share_plus/share_plus.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/loading_indicator.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../../../ai_generator/data/models/generation_request_model.dart';
import '../controllers/job_detail_controller.dart';
import 'tone_selector_bar.dart';

class CoverLetterTab extends StatefulWidget {
  final JobDetailState state;
  final ValueChanged<GenerationTone> onToneChanged;
  final VoidCallback onGenerate;
  final ValueChanged<String> onDraftChanged;

  const CoverLetterTab({
    super.key,
    required this.state,
    required this.onToneChanged,
    required this.onGenerate,
    required this.onDraftChanged,
  });

  @override
  State<CoverLetterTab> createState() => _CoverLetterTabState();
}

class _CoverLetterTabState extends State<CoverLetterTab> {
  final TextEditingController _draftController = TextEditingController();
  final FocusNode _focusNode = FocusNode();

  @override
  void initState() {
    super.initState();
    _draftController.text = widget.state.coverLetter;
  }

  @override
  void didUpdateWidget(covariant CoverLetterTab oldWidget) {
    super.didUpdateWidget(oldWidget);
    final finishedGeneration =
        oldWidget.state.generationRevision != widget.state.generationRevision ||
            (oldWidget.state.generatingTab == 'cover_letter' &&
                widget.state.generatingTab == null);
    if ((finishedGeneration || !_focusNode.hasFocus) &&
        _draftController.text != widget.state.coverLetter) {
      _draftController.text = widget.state.coverLetter;
    }
  }

  @override
  void dispose() {
    _draftController.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  int _wordCount(String text) {
    final trimmed = text.trim();
    if (trimmed.isEmpty) return 0;
    return trimmed.split(RegExp(r'\s+')).length;
  }

  @override
  Widget build(BuildContext context) {
    final textPrimary = NordicColors.textPrimaryOf(context);
    final textSecondary = NordicColors.textSecondaryOf(context);
    final surface = NordicColors.surfaceOf(context);
    final border = NordicColors.borderOf(context);

    final isGenerating = widget.state.generatingTab == 'cover_letter';
    final draft = widget.state.coverLetter;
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
        NordicButton(
          label: draft.trim().isEmpty
              ? 'Write Cover Letter'
              : 'Regenerate Letter',
          variant: NordicButtonVariant.navy,
          fullWidth: true,
          isLoading: isGenerating,
          icon: const Icon(Icons.description_outlined, size: 17),
          onPressed: widget.state.isGenerating
              ? null
              : () {
                  FocusScope.of(context).unfocus();
                  widget.onGenerate();
                },
        ),
        const SizedBox(height: 16),
        if (isGenerating)
          const Padding(
            padding: EdgeInsets.symmetric(vertical: 40),
            child: LoadingIndicator(
              message: 'Crafting tailored cover letter...',
            ),
          )
        else if (draft.trim().isEmpty)
          NordicCard(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Role-Specific Cover Letter',
                  style: NordicTypography.h3.copyWith(color: textPrimary),
                ),
                const SizedBox(height: 8),
                Text(
                  'Generate a focused cover letter matching your achievements directly to ${job.company ?? 'this employer'}\'s requirements.',
                  style: NordicTypography.bodySmallMuted(context),
                ),
                const SizedBox(height: 14),
                NordicButton(
                  label: 'Write Cover Letter',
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
        else
          NordicCard(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                SizedBox(
                  width: double.infinity,
                  child: Wrap(
                    alignment: WrapAlignment.spaceBetween,
                    spacing: 8,
                    runSpacing: 4,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      Text(
                        'Editable Draft',
                        style: NordicTypography.h3.copyWith(color: textPrimary),
                      ),
                      Text(
                        '${_draftController.text.length} chars • ${_wordCount(_draftController.text)} words',
                        style: NordicTypography.codeSnippet.copyWith(
                          color: textSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 10),
                TextFormField(
                  controller: _draftController,
                  focusNode: _focusNode,
                  maxLines: 14,
                  onChanged: (val) {
                    setState(() {});
                    widget.onDraftChanged(val);
                  },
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
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: NordicButton(
                        label: 'Copy Letter',
                        variant: NordicButtonVariant.outline,
                        height: 40,
                        icon: const Icon(Icons.copy_rounded, size: 16),
                        onPressed: () {
                          Clipboard.setData(
                            ClipboardData(text: _draftController.text),
                          );
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('Cover letter copied to clipboard'),
                            ),
                          );
                        },
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: NordicButton(
                        label: 'Share',
                        variant: NordicButtonVariant.primary,
                        height: 40,
                        icon: const Icon(Icons.share_outlined, size: 16),
                        onPressed: () {
                          final company = job.company?.trim().isNotEmpty == true
                              ? ' at ${job.company}'
                              : '';
                          Share.share(
                            _draftController.text,
                            subject: 'Cover Letter — ${job.title}$company',
                          );
                        },
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        const SizedBox(height: 24),
      ],
    );
  }
}
