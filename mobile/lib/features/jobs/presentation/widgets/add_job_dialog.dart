import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_text_field.dart';
import '../../../tracker/data/models/job_model.dart';
import '../controllers/jobs_controller.dart';

class AddJobDialog extends ConsumerStatefulWidget {
  const AddJobDialog({super.key});

  @override
  ConsumerState<AddJobDialog> createState() => _AddJobDialogState();
}

class _AddJobDialogState extends ConsumerState<AddJobDialog> {
  final _formKey = GlobalKey<FormState>();
  final _urlController = TextEditingController();
  final _titleController = TextEditingController();
  final _companyController = TextEditingController();
  final _locationController = TextEditingController();
  final _salaryController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _requirementsController = TextEditingController();

  String _jobType = 'Full-time';
  String? _inlineError;
  bool _usedUrlImport = false;

  static const List<String> _jobTypes = [
    'Full-time',
    'Contract',
    'Part-time',
  ];

  @override
  void dispose() {
    _urlController.dispose();
    _titleController.dispose();
    _companyController.dispose();
    _locationController.dispose();
    _salaryController.dispose();
    _descriptionController.dispose();
    _requirementsController.dispose();
    super.dispose();
  }

  String _normalizeJobType(String? raw) {
    final s = raw?.toLowerCase().trim() ?? '';
    if (s.contains('part')) return 'Part-time';
    if (s.contains('contract') || s.contains('freelance')) return 'Contract';
    return 'Full-time';
  }

  Future<void> _handleAutoFill() async {
    final rawUrl = _urlController.text.trim();
    if (rawUrl.isEmpty) {
      setState(() {
        _inlineError = 'Paste a job posting URL first.';
      });
      return;
    }

    setState(() => _inlineError = null);
    final parsed = await ref.read(jobsControllerProvider.notifier).parseUrl(rawUrl);
    if (!mounted) return;

    if (parsed == null) {
      setState(() {
        _inlineError = ref.read(jobsControllerProvider).errorMessage ??
            'Could not extract job details from URL.';
      });
      return;
    }

    setState(() {
      _usedUrlImport = true;
      if (parsed['title'] != null) {
        _titleController.text = parsed['title'].toString();
      }
      if (parsed['company'] != null) {
        _companyController.text = parsed['company'].toString();
      }
      if (parsed['location'] != null) {
        _locationController.text = parsed['location'].toString();
      }
      if (parsed['salary'] != null) {
        _salaryController.text = parsed['salary'].toString();
      }
      if (parsed['description'] != null) {
        _descriptionController.text = parsed['description'].toString();
      }
      final rawReq = parsed['requirements'];
      if (rawReq is List) {
        _requirementsController.text =
            rawReq.map((e) => e.toString()).join('\n');
      } else if (rawReq != null) {
        _requirementsController.text = rawReq.toString();
      }
      _jobType = _normalizeJobType(parsed['jobType']?.toString());
    });
  }

  Future<void> _handleSave() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _inlineError = null);

    final urlText = _urlController.text.trim();
    final JobModel? created =
        await ref.read(jobsControllerProvider.notifier).createJob(
              title: _titleController.text.trim(),
              company: _companyController.text.trim(),
              location: _locationController.text.trim(),
              salary: _salaryController.text.trim(),
              jobType: _jobType,
              description: _descriptionController.text.trim(),
              requirements: _requirementsController.text.trim(),
              sourceUrl: urlText.isNotEmpty ? urlText : null,
              source: (_usedUrlImport || urlText.isNotEmpty)
                  ? 'url_import'
                  : 'manual',
            );

    if (!mounted) return;
    if (created != null) {
      Navigator.of(context).pop(created);
    } else {
      setState(() {
        _inlineError = ref.read(jobsControllerProvider).errorMessage ??
            'Failed to save job.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(jobsControllerProvider);
    final isDark = NordicColors.isDark(context);
    final surface = NordicColors.surfaceOf(context);
    final border = NordicColors.borderOf(context);
    final textPrimary = NordicColors.textPrimaryOf(context);
    final textSecondary = NordicColors.textSecondaryOf(context);
    final errorColor = isDark ? NordicColors.darkError : NordicColors.error;

    return Dialog(
      backgroundColor: surface,
      insetPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 24),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(4),
        side: BorderSide(color: border, width: 1),
      ),
      child: ConstrainedBox(
        constraints: BoxConstraints(
          maxWidth: 520,
          maxHeight: MediaQuery.of(context).size.height * 0.88,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 14, 10, 12),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      'Add Job Posting',
                      style: NordicTypography.h3.copyWith(color: textPrimary),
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
            Flexible(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(16),
                child: Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        padding: const EdgeInsets.all(12),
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
                              'FAST IMPORT FROM URL',
                              style: GoogleFonts.jetBrainsMono(
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                                color: NordicColors.accentOf(context),
                              ),
                            ),
                            const SizedBox(height: 8),
                            NordicTextField(
                              controller: _urlController,
                              hint: 'https://boards.greenhouse.io/...',
                              keyboardType: TextInputType.url,
                            ),
                            const SizedBox(height: 10),
                            NordicButton(
                              label: 'Auto-Fill',
                              variant: NordicButtonVariant.outline,
                              fullWidth: true,
                              height: 40,
                              isLoading: state.isParsingUrl,
                              icon: const Icon(Icons.auto_fix_high_rounded, size: 16),
                              onPressed: state.isParsingUrl ? null : _handleAutoFill,
                            ),
                          ],
                        ),
                      ),
                      if (_inlineError != null) ...[
                        const SizedBox(height: 12),
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: errorColor.withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(4),
                            border: Border.all(color: errorColor),
                          ),
                          child: Text(
                            _inlineError!,
                            style: NordicTypography.bodySmall.copyWith(
                              color: errorColor,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ],
                      const SizedBox(height: 16),
                      NordicTextField(
                        label: 'Job Title *',
                        hint: 'e.g. Senior Flutter Engineer',
                        controller: _titleController,
                        validator: (v) =>
                            (v == null || v.trim().isEmpty)
                                ? 'Job title is required'
                                : null,
                      ),
                      const SizedBox(height: 12),
                      NordicTextField(
                        label: 'Company *',
                        hint: 'e.g. Careem',
                        controller: _companyController,
                        validator: (v) =>
                            (v == null || v.trim().isEmpty)
                                ? 'Company name is required'
                                : null,
                      ),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          Expanded(
                            child: NordicTextField(
                              label: 'Location',
                              hint: 'Dubai / Remote',
                              controller: _locationController,
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: NordicTextField(
                              label: 'Salary',
                              hint: 'e.g. AED 30k',
                              controller: _salaryController,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Job Type',
                        style: GoogleFonts.notoSans(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: textPrimary,
                        ),
                      ),
                      const SizedBox(height: 6),
                      DropdownButtonFormField<String>(
                        key: ValueKey('jobType-$_jobType'),
                        initialValue: _jobType,
                        isExpanded: true,
                        dropdownColor: surface,
                        style: GoogleFonts.notoSans(
                          fontSize: 14,
                          color: textPrimary,
                        ),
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
                        items: _jobTypes
                            .map(
                              (t) => DropdownMenuItem(value: t, child: Text(t)),
                            )
                            .toList(),
                        onChanged: (v) {
                          if (v != null) setState(() => _jobType = v);
                        },
                      ),
                      const SizedBox(height: 12),
                      NordicTextField(
                        label: 'Description',
                        hint: 'Paste role overview and responsibilities...',
                        controller: _descriptionController,
                        maxLines: 3,
                      ),
                      const SizedBox(height: 12),
                      NordicTextField(
                        label: 'Requirements',
                        hint: 'One skill or requirement per line...',
                        controller: _requirementsController,
                        maxLines: 3,
                      ),
                    ],
                  ),
                ),
              ),
            ),
            Divider(height: 1, color: border),
            Padding(
              padding: const EdgeInsets.all(14),
              child: Row(
                children: [
                  Expanded(
                    child: NordicButton(
                      label: 'Cancel',
                      variant: NordicButtonVariant.ghost,
                      onPressed: state.isMutating
                          ? null
                          : () => Navigator.of(context).pop(),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    flex: 2,
                    child: NordicButton(
                      label: 'Save Job',
                      variant: NordicButtonVariant.primary,
                      isLoading: state.isMutating,
                      onPressed: state.isMutating ? null : _handleSave,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
