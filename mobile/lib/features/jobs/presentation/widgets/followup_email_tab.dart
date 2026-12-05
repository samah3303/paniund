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

class FollowUpTab extends StatefulWidget {
  final JobDetailState state;
  final ValueChanged<String> onContextChanged;
  final ValueChanged<GenerationTone> onToneChanged;
  final VoidCallback onGenerate;
  final ValueChanged<String> onDraftChanged;

  const FollowUpTab({
    super.key,
    required this.state,
    required this.onContextChanged,
    required this.onToneChanged,
    required this.onGenerate,
    required this.onDraftChanged,
  });

  @override
  State<FollowUpTab> createState() => _FollowUpTabState();
}

class _FollowUpTabState extends State<FollowUpTab> {
  final TextEditingController _draftController = TextEditingController();
  final FocusNode _focusNode = FocusNode();

  static const Map<String, String> _contextOptions = {
    'post_interview': 'Thank You (After Interview)',
    'status_check': 'Status Check (1-2 Weeks Later)',
    'offer_negotiation': 'Job Offer Response',
  };

  @override
  void initState() {
    super.initState();
    _draftController.text = widget.state.followupEmail;
  }

  @override
  void didUpdateWidget(covariant FollowUpTab oldWidget) {
    super.didUpdateWidget(oldWidget);
    final finishedGeneration =
        oldWidget.state.generationRevision != widget.state.generationRevision ||
            (oldWidget.state.generatingTab == 'followup' &&
                widget.state.generatingTab == null);
    if ((finishedGeneration || !_focusNode.hasFocus) &&
        _draftController.text != widget.state.followupEmail) {
      _draftController.text = widget.state.followupEmail;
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
    final textPrimary = NordicColors.textPrimaryOf(context);
    final textSecondary = NordicColors.textSecondaryOf(context);
    final surface = NordicColors.surfaceOf(context);
    final border = NordicColors.borderOf(context);

    final isGenerating = widget.state.generatingTab == 'followup';
    final draft = widget.state.followupEmail;
    final job = widget.state.job!;
    final selectedContext = _contextOptions.containsKey(
      widget.state.followupContext,
    )
        ? widget.state.followupContext
        : 'post_interview';

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          'FOLLOW-UP SCENARIO',
          style: GoogleFonts.jetBrainsMono(
            fontSize: 11,
            fontWeight: FontWeight.w700,
            color: textSecondary,
          ),
        ),
        const SizedBox(height: 6),
        DropdownButtonFormField<String>(
          key: ValueKey('followup-context-$selectedContext'),
          initialValue: selectedContext,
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
          items: _contextOptions.entries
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
                  if (val != null) widget.onContextChanged(val);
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
          label: draft.trim().isEmpty ? 'Write Email' : 'Regenerate Email',
          variant: NordicButtonVariant.navy,
          fullWidth: true,
          isLoading: isGenerating,
          icon: const Icon(Icons.mail_outline_rounded, size: 17),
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
            child: LoadingIndicator(message: 'Drafting follow-up email...'),
          )
        else if (draft.trim().isEmpty)
          NordicCard(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Follow-Up Email Draft',
                  style: NordicTypography.h3.copyWith(color: textPrimary),
                ),
                const SizedBox(height: 8),
                Text(
                  'Create a crisp post-interview thank you, status check, or offer response tailored to ${job.title}.',
                  style: NordicTypography.bodySmallMuted(context),
                ),
                const SizedBox(height: 14),
                NordicButton(
                  label: 'Write Follow-Up Email',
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
                Text(
                  'Editable Email',
                  style: NordicTypography.h3.copyWith(color: textPrimary),
                ),
                const SizedBox(height: 10),
                TextFormField(
                  controller: _draftController,
                  focusNode: _focusNode,
                  maxLines: 12,
                  onChanged: widget.onDraftChanged,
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
                        label: 'Copy Email',
                        variant: NordicButtonVariant.outline,
                        height: 40,
                        icon: const Icon(Icons.copy_rounded, size: 16),
                        onPressed: () {
                          Clipboard.setData(
                            ClipboardData(text: _draftController.text),
                          );
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('Follow-up email copied'),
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
                            subject: 'Follow-up — ${job.title}',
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
