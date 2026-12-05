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

class LinkedInTab extends StatefulWidget {
  final JobDetailState state;
  final ValueChanged<String> onTypeChanged;
  final ValueChanged<GenerationTone> onToneChanged;
  final VoidCallback onGenerate;
  final ValueChanged<String> onDraftChanged;

  const LinkedInTab({
    super.key,
    required this.state,
    required this.onTypeChanged,
    required this.onToneChanged,
    required this.onGenerate,
    required this.onDraftChanged,
  });

  @override
  State<LinkedInTab> createState() => _LinkedInTabState();
}

class _LinkedInTabState extends State<LinkedInTab> {
  final TextEditingController _draftController = TextEditingController();
  final FocusNode _focusNode = FocusNode();

  static const Map<String, String> _typeOptions = {
    'connection_request': 'Connection Request Note (300 char limit)',
    'inmail_recruiter': 'Message to Recruiter',
    'inmail_manager': 'Message to Hiring Manager',
  };

  @override
  void initState() {
    super.initState();
    _draftController.text = widget.state.linkedinMessage;
  }

  @override
  void didUpdateWidget(covariant LinkedInTab oldWidget) {
    super.didUpdateWidget(oldWidget);
    final finishedGeneration =
        oldWidget.state.generationRevision != widget.state.generationRevision ||
            (oldWidget.state.generatingTab == 'linkedin' &&
                widget.state.generatingTab == null);
    if ((finishedGeneration || !_focusNode.hasFocus) &&
        _draftController.text != widget.state.linkedinMessage) {
      _draftController.text = widget.state.linkedinMessage;
    }
  }

  @override
  void dispose() {
    _draftController.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final textPrimary = NordicColors.textPrimaryOf(context);
    final textSecondary = NordicColors.textSecondaryOf(context);
    final surface = NordicColors.surfaceOf(context);
    final border = NordicColors.borderOf(context);
    final warningColor = isDark ? NordicColors.darkWarning : NordicColors.warning;

    final isGenerating = widget.state.generatingTab == 'linkedin';
    final draft = widget.state.linkedinMessage;
    final job = widget.state.job!;
    final selectedType = _typeOptions.containsKey(widget.state.linkedinType)
        ? widget.state.linkedinType
        : 'connection_request';
    final isConnectionNote = selectedType == 'connection_request';
    final charCount = _draftController.text.length;
    final overConnectionLimit = isConnectionNote && charCount > 300;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          'OUTREACH TYPE',
          style: GoogleFonts.jetBrainsMono(
            fontSize: 11,
            fontWeight: FontWeight.w700,
            color: textSecondary,
          ),
        ),
        const SizedBox(height: 6),
        DropdownButtonFormField<String>(
          key: ValueKey('linkedin-type-$selectedType'),
          initialValue: selectedType,
          isExpanded: true,
          dropdownColor: surface,
          style: GoogleFonts.notoSans(fontSize: 14, color: textPrimary),
          decoration: InputDecoration(
            filled: true,
            fillColor: surface,
            contentPadding: const EdgeInsets.symmetric(
              horizontal: 14,
              vertical: 12,
            ),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(4),
              borderSide: BorderSide(color: border),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(4),
              borderSide: BorderSide(color: border),
            ),
          ),
          items: _typeOptions.entries
              .map(
                (e) => DropdownMenuItem(
                  value: e.key,
                  child: Text(
                    e.value,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              )
              .toList(),
          onChanged: widget.state.isGenerating
              ? null
              : (val) {
                  if (val != null) widget.onTypeChanged(val);
                },
        ),
        const SizedBox(height: 12),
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
              ? 'Write Message'
              : 'Regenerate Message',
          variant: NordicButtonVariant.navy,
          fullWidth: true,
          isLoading: isGenerating,
          icon: const Icon(Icons.forum_outlined, size: 17),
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
              message: 'Writing LinkedIn outreach note...',
            ),
          )
        else if (draft.trim().isEmpty)
          NordicCard(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'LinkedIn Outreach',
                  style: NordicTypography.h3.copyWith(color: textPrimary),
                ),
                const SizedBox(height: 8),
                Text(
                  'Draft a high-signal connection note or recruiter InMail referencing your strongest qualification for ${job.title}.',
                  style: NordicTypography.bodySmallMuted(context),
                ),
                const SizedBox(height: 14),
                NordicButton(
                  label: 'Write LinkedIn Message',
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
                        'Editable Message',
                        style: NordicTypography.h3.copyWith(color: textPrimary),
                      ),
                      Text(
                        isConnectionNote
                            ? '$charCount / 300 chars'
                            : '$charCount chars',
                        style: NordicTypography.codeSnippet.copyWith(
                          color: overConnectionLimit
                              ? warningColor
                              : textSecondary,
                          fontWeight: overConnectionLimit
                              ? FontWeight.w700
                              : FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                ),
                if (overConnectionLimit) ...[
                  const SizedBox(height: 6),
                  Text(
                    'LinkedIn connection notes must stay under 300 characters.',
                    style: NordicTypography.bodySmall.copyWith(
                      color: warningColor,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
                const SizedBox(height: 10),
                TextFormField(
                  controller: _draftController,
                  focusNode: _focusNode,
                  maxLines: 8,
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
                      borderSide: BorderSide(
                        color: overConnectionLimit ? warningColor : border,
                      ),
                    ),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(4),
                      borderSide: BorderSide(
                        color: overConnectionLimit ? warningColor : border,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: NordicButton(
                        label: 'Copy Message',
                        variant: NordicButtonVariant.outline,
                        height: 40,
                        icon: const Icon(Icons.copy_rounded, size: 16),
                        onPressed: () {
                          Clipboard.setData(
                            ClipboardData(text: _draftController.text),
                          );
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('LinkedIn message copied'),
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
                          Share.share(
                            _draftController.text,
                            subject: 'LinkedIn Outreach — ${job.title}',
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
