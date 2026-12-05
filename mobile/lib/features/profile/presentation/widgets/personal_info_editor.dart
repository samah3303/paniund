import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../../../../shared/widgets/nordic_text_field.dart';
import '../../../resume/data/models/profile_model.dart';

typedef SavePersonalInfoCallback = Future<void> Function({
  required String name,
  String? phone,
  String? location,
  String? jobType,
  String? linkedinUrl,
  String? portfolioUrl,
  String? githubUrl,
  String? summary,
});

class PersonalInfoEditor extends StatefulWidget {
  final ProfileModel? profile;
  final String? fallbackName;
  final String? fallbackEmail;
  final bool isSaving;
  final SavePersonalInfoCallback onSave;

  const PersonalInfoEditor({
    super.key,
    required this.profile,
    this.fallbackName,
    this.fallbackEmail,
    required this.isSaving,
    required this.onSave,
  });

  @override
  State<PersonalInfoEditor> createState() => _PersonalInfoEditorState();
}

class _PersonalInfoEditorState extends State<PersonalInfoEditor> {
  static const List<String> _jobTypes = [
    'Full-time',
    'Contract',
    'Part-time',
  ];

  static final RegExp _phoneRegex = RegExp(r'^[0-9+\-()\s]{6,25}$');

  final _formKey = GlobalKey<FormState>();
  late final TextEditingController _nameController;
  late final TextEditingController _emailController;
  late final TextEditingController _phoneController;
  late final TextEditingController _locationController;
  late final TextEditingController _linkedinController;
  late final TextEditingController _githubController;
  late final TextEditingController _portfolioController;
  late final TextEditingController _summaryController;
  late String _jobType;

  @override
  void initState() {
    super.initState();
    _nameController = TextEditingController();
    _emailController = TextEditingController();
    _phoneController = TextEditingController();
    _locationController = TextEditingController();
    _linkedinController = TextEditingController();
    _githubController = TextEditingController();
    _portfolioController = TextEditingController();
    _summaryController = TextEditingController();
    _syncFromProfile();
  }

  @override
  void didUpdateWidget(covariant PersonalInfoEditor oldWidget) {
    super.didUpdateWidget(oldWidget);
    final oldP = oldWidget.profile;
    final newP = widget.profile;
    if ((oldP == null) != (newP == null) ||
        (oldP?.name ?? '') != (newP?.name ?? '') ||
        (oldP?.email ?? '') != (newP?.email ?? '') ||
        (oldP?.phone ?? '') != (newP?.phone ?? '') ||
        (oldP?.location ?? '') != (newP?.location ?? '') ||
        (oldP?.jobType ?? '') != (newP?.jobType ?? '') ||
        (oldP?.linkedinUrl ?? '') != (newP?.linkedinUrl ?? '') ||
        (oldP?.githubUrl ?? '') != (newP?.githubUrl ?? '') ||
        (oldP?.portfolioUrl ?? '') != (newP?.portfolioUrl ?? '') ||
        (oldP?.summary ?? '') != (newP?.summary ?? '') ||
        oldWidget.fallbackName != widget.fallbackName ||
        oldWidget.fallbackEmail != widget.fallbackEmail) {
      _syncFromProfile();
    }
  }

  void _syncFromProfile() {
    final p = widget.profile;
    _nameController.text =
        (p?.name != null && p!.name!.isNotEmpty) ? p.name! : (widget.fallbackName ?? '');
    _emailController.text =
        (p?.email.isNotEmpty == true) ? p!.email : (widget.fallbackEmail ?? '');
    _phoneController.text = p?.phone ?? '';
    _locationController.text = p?.location ?? '';
    _linkedinController.text = p?.linkedinUrl ?? '';
    _githubController.text = p?.githubUrl ?? '';
    _portfolioController.text = p?.portfolioUrl ?? '';
    _summaryController.text = p?.summary ?? '';

    final rawJobType = p?.jobType?.trim();
    _jobType = (rawJobType != null && _jobTypes.contains(rawJobType))
        ? rawJobType
        : _jobTypes.first;
  }

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _locationController.dispose();
    _linkedinController.dispose();
    _githubController.dispose();
    _portfolioController.dispose();
    _summaryController.dispose();
    super.dispose();
  }

  String? _validateOptionalUrl(String? value, String label, String example) {
    final trimmed = value?.trim() ?? '';
    if (trimmed.isEmpty) return null;
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      return '$label URL must start with https:// (e.g. $example).';
    }
    return null;
  }

  Future<void> _submit() async {
    if (!(_formKey.currentState?.validate() ?? false)) {
      return;
    }

    await widget.onSave(
      name: _nameController.text.trim(),
      phone: _phoneController.text.trim(),
      location: _locationController.text.trim(),
      jobType: _jobType,
      linkedinUrl: _linkedinController.text.trim(),
      portfolioUrl: _portfolioController.text.trim(),
      githubUrl: _githubController.text.trim(),
      summary: _summaryController.text.trim(),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final accentColor = NordicColors.accentOf(context);
    final borderColor = NordicColors.borderOf(context);
    final fillColor = isDark ? NordicColors.darkSurface : NordicColors.surfaceWhite;

    return NordicCard(
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                Icon(Icons.badge_outlined, size: 18, color: accentColor),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    "Personal Information",
                    style: NordicTypography.h3,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Text(
              "Core contact details, links, and career bio used across tailored resumes.",
              style: NordicTypography.bodySmallMuted(context),
            ),
            const SizedBox(height: 14),

            NordicTextField(
              label: "Full Name *",
              hint: "e.g. Alex Mercer",
              controller: _nameController,
              validator: (val) {
                final trimmed = val?.trim() ?? '';
                if (trimmed.length < 2) {
                  return "Full name must be at least 2 characters long.";
                }
                return null;
              },
            ),
            const SizedBox(height: 12),

            NordicTextField(
              label: "Email",
              controller: _emailController,
              enabled: false,
            ),
            const SizedBox(height: 12),

            NordicTextField(
              label: "Phone Number",
              hint: "+971 50 123 4567",
              controller: _phoneController,
              keyboardType: TextInputType.phone,
              validator: (val) {
                final trimmed = val?.trim() ?? '';
                if (trimmed.isEmpty) return null;
                if (!_phoneRegex.hasMatch(trimmed)) {
                  return "Please enter a valid phone number (digits, +, -, spaces only).";
                }
                return null;
              },
            ),
            const SizedBox(height: 12),

            NordicTextField(
              label: "Location",
              hint: "e.g. Dubai, UAE (or Remote)",
              controller: _locationController,
            ),
            const SizedBox(height: 12),

            Text(
              "Job Type",
              style: GoogleFonts.notoSans(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: NordicColors.textPrimaryOf(context),
              ),
            ),
            const SizedBox(height: 6),
            DropdownButtonFormField<String>(
              key: ValueKey('job_type_$_jobType'),
              initialValue: _jobType,
              isExpanded: true,
              decoration: InputDecoration(
                filled: true,
                fillColor: fillColor,
                contentPadding:
                    const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(4),
                  borderSide: BorderSide(color: borderColor),
                ),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(4),
                  borderSide: BorderSide(color: borderColor),
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(4),
                  borderSide: BorderSide(color: accentColor, width: 2),
                ),
              ),
              items: _jobTypes
                  .map(
                    (type) => DropdownMenuItem<String>(
                      value: type,
                      child: Text(
                        type,
                        style: NordicTypography.bodyMedium,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  )
                  .toList(),
              onChanged: (val) {
                if (val != null) {
                  setState(() => _jobType = val);
                }
              },
            ),
            const SizedBox(height: 12),

            NordicTextField(
              label: "LinkedIn URL",
              hint: "https://linkedin.com/in/username",
              controller: _linkedinController,
              keyboardType: TextInputType.url,
              validator: (val) => _validateOptionalUrl(
                val,
                "LinkedIn",
                "https://linkedin.com/in/username",
              ),
            ),
            const SizedBox(height: 12),

            NordicTextField(
              label: "GitHub URL",
              hint: "https://github.com/username",
              controller: _githubController,
              keyboardType: TextInputType.url,
              validator: (val) => _validateOptionalUrl(
                val,
                "GitHub",
                "https://github.com/username",
              ),
            ),
            const SizedBox(height: 12),

            NordicTextField(
              label: "Portfolio or Website",
              hint: "https://yourportfolio.com",
              controller: _portfolioController,
              keyboardType: TextInputType.url,
              validator: (val) => _validateOptionalUrl(
                val,
                "Portfolio",
                "https://yourportfolio.com",
              ),
            ),
            const SizedBox(height: 12),

            NordicTextField(
              label: "About You",
              hint:
                  "A brief summary of your work experience, strengths, and what you are looking for next...",
              controller: _summaryController,
              maxLines: 4,
            ),
            const SizedBox(height: 16),

            NordicButton(
              label: "Save Personal Info",
              icon: const Icon(Icons.check_rounded, size: 18),
              variant: NordicButtonVariant.primary,
              fullWidth: true,
              isLoading: widget.isSaving,
              onPressed: widget.isSaving ? null : _submit,
            ),
          ],
        ),
      ),
    );
  }
}
