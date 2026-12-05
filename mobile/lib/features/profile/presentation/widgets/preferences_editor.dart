import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../../../../shared/widgets/nordic_text_field.dart';
import '../../../resume/data/models/profile_model.dart';

class PreferencesEditor extends StatefulWidget {
  final JobPreferencesModel? initialPreferences;
  final bool isSaving;
  final ValueChanged<JobPreferencesModel> onSave;

  const PreferencesEditor({
    super.key,
    required this.initialPreferences,
    required this.isSaving,
    required this.onSave,
  });

  @override
  State<PreferencesEditor> createState() => _PreferencesEditorState();
}

class _PreferencesEditorState extends State<PreferencesEditor> {
  static const List<({String id, String label, String desc})> _platformOptions = [
    (id: 'naukrigulf', label: 'Naukri Gulf', desc: 'Gulf & Middle East openings'),
    (id: 'indeed', label: 'Indeed', desc: 'Global & regional job listings'),
    (id: 'linkedin', label: 'LinkedIn', desc: 'Worldwide professional roles'),
    (
      id: 'greenhouse_lever',
      label: 'Greenhouse / Lever',
      desc: 'Direct company portals',
    ),
  ];

  static const List<String> _quickLocations = [
    'Dubai, UAE',
    'Abu Dhabi, UAE',
    'Riyadh, Saudi Arabia',
    'Doha, Qatar',
    'Remote',
    'India',
    'Worldwide',
  ];

  static const List<String> _workModeOptions = [
    'Remote',
    'Hybrid',
    'On-site',
  ];

  static const List<String> _experienceLevels = [
    'Entry Level (0-2 yrs)',
    'Mid Level (3-5 yrs)',
    'Senior Level (6-9 yrs)',
    'Lead / Manager (10+ yrs)',
    'Executive / Director',
  ];

  static const List<({String value, String label})> _toneOptions = [
    (value: 'professional', label: 'Professional (Default)'),
    (value: 'conversational', label: 'Conversational'),
    (value: 'confident', label: 'Confident'),
    (value: 'humble', label: 'Humble'),
  ];

  late List<String> _platforms;
  late List<String> _locations;
  late List<String> _workModes;
  late String _experienceLevel;
  late String _preferredTone;
  final _minSalaryController = TextEditingController();
  final _locationInputController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _syncFromProps();
  }

  @override
  void didUpdateWidget(covariant PreferencesEditor oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.initialPreferences != widget.initialPreferences) {
      _syncFromProps();
    }
  }

  void _syncFromProps() {
    final p = widget.initialPreferences;
    _platforms = (p != null && p.platforms.isNotEmpty)
        ? List<String>.from(p.platforms)
        : ['naukrigulf', 'indeed', 'linkedin', 'greenhouse_lever'];
    _locations = (p != null && p.locations.isNotEmpty)
        ? List<String>.from(p.locations)
        : ['Dubai, UAE', 'Remote'];
    _workModes = (p != null && p.workModes.isNotEmpty)
        ? List<String>.from(p.workModes)
        : ['Remote', 'Hybrid'];
    _minSalaryController.text = p?.minSalary ?? '';

    final rawLevel = p?.experienceLevel?.trim();
    _experienceLevel = (rawLevel != null && _experienceLevels.contains(rawLevel))
        ? rawLevel
        : 'Mid Level (3-5 yrs)';

    final rawTone = p?.preferredTone?.trim();
    _preferredTone = (rawTone != null &&
            _toneOptions.any((t) => t.value == rawTone))
        ? rawTone
        : 'professional';
  }

  @override
  void dispose() {
    _minSalaryController.dispose();
    _locationInputController.dispose();
    super.dispose();
  }

  void _togglePlatform(String id) {
    if (_platforms.contains(id)) {
      if (_platforms.length <= 1) return; // Min-1 guard
      setState(() => _platforms = _platforms.where((p) => p != id).toList());
    } else {
      setState(() => _platforms = [..._platforms, id]);
    }
  }

  void _addLocation(String loc) {
    final trimmed = loc.trim();
    if (trimmed.isEmpty) return;
    if (_locations.any((l) => l.toLowerCase() == trimmed.toLowerCase())) {
      _locationInputController.clear();
      return;
    }
    setState(() {
      _locations = [..._locations, trimmed];
      _locationInputController.clear();
    });
  }

  void _removeLocation(String loc) {
    if (_locations.length <= 1) return; // Min-1 guard
    setState(() {
      _locations = _locations.where((l) => l != loc).toList();
    });
  }

  void _toggleWorkMode(String mode) {
    if (_workModes.contains(mode)) {
      if (_workModes.length <= 1) return; // Min-1 guard
      setState(() => _workModes = _workModes.where((m) => m != mode).toList());
    } else {
      setState(() => _workModes = [..._workModes, mode]);
    }
  }

  void _save() {
    final salary = _minSalaryController.text.trim();
    widget.onSave(
      JobPreferencesModel(
        platforms: _platforms,
        locations: _locations,
        workModes: _workModes,
        minSalary: salary.isEmpty ? null : salary,
        experienceLevel: _experienceLevel,
        preferredTone: _preferredTone,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final accentColor = NordicColors.accentOf(context);
    final borderColor = NordicColors.borderOf(context);
    final surfaceElevated =
        isDark ? NordicColors.darkSurfaceElevated : NordicColors.surfaceSecondary;
    final fillColor = isDark ? NordicColors.darkSurface : NordicColors.surfaceWhite;

    return NordicCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Icon(Icons.tune_rounded, size: 18, color: accentColor),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  "Job Search Preferences",
                  style: NordicTypography.h3,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            "Configure platforms, target cities, work modes, and AI generation tone.",
            style: NordicTypography.bodySmallMuted(context),
          ),
          const SizedBox(height: 14),

          // Target Job Platforms
          Text(
            "Target Job Platforms (min 1)",
            style: GoogleFonts.notoSans(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: NordicColors.textPrimaryOf(context),
            ),
          ),
          const SizedBox(height: 8),
          ..._platformOptions.map((opt) {
            final selected = _platforms.contains(opt.id);
            final selectedBg = isDark
                ? NordicColors.darkAccentCyan.withValues(alpha: 0.14)
                : NordicColors.yellowLight;
            final activeBorder = selected ? accentColor : borderColor;

            return Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: InkWell(
                borderRadius: BorderRadius.circular(4),
                onTap: () => _togglePlatform(opt.id),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 10,
                  ),
                  decoration: BoxDecoration(
                    color: selected ? selectedBg : surfaceElevated,
                    borderRadius: BorderRadius.circular(4),
                    border: Border.all(
                      color: activeBorder,
                      width: selected ? 1.5 : 1,
                    ),
                  ),
                  child: Row(
                    children: [
                      Icon(
                        selected
                            ? Icons.check_box_rounded
                            : Icons.check_box_outline_blank_rounded,
                        size: 20,
                        color: selected
                            ? accentColor
                            : NordicColors.textSecondaryOf(context),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              opt.label,
                              style: GoogleFonts.notoSans(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                color: NordicColors.textPrimaryOf(context),
                              ),
                            ),
                            Text(
                              opt.desc,
                              style: NordicTypography.bodySmallMuted(context),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            );
          }),
          const SizedBox(height: 10),

          // Target Locations
          Text(
            "Target Locations (min 1)",
            style: GoogleFonts.notoSans(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: NordicColors.textPrimaryOf(context),
            ),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: _locations.map((loc) {
              return Chip(
                backgroundColor: isDark
                    ? NordicColors.darkSurfaceElevated
                    : NordicColors.yellowLight,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(4),
                  side: BorderSide(color: borderColor),
                ),
                label: Text(
                  loc,
                  style: GoogleFonts.notoSans(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: NordicColors.textPrimaryOf(context),
                  ),
                ),
                deleteIcon: _locations.length > 1
                    ? Icon(
                        Icons.close_rounded,
                        size: 14,
                        color: NordicColors.textSecondaryOf(context),
                      )
                    : null,
                onDeleted:
                    _locations.length > 1 ? () => _removeLocation(loc) : null,
              );
            }).toList(),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: _quickLocations
                .where(
                  (ql) => !_locations
                      .any((l) => l.toLowerCase() == ql.toLowerCase()),
                )
                .map((ql) {
              return ActionChip(
                backgroundColor: surfaceElevated,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(4),
                  side: BorderSide(color: borderColor),
                ),
                label: Text(
                  "+ $ql",
                  style: GoogleFonts.notoSans(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w600,
                    color: accentColor,
                  ),
                ),
                onPressed: () => _addLocation(ql),
              );
            }).toList(),
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: SizedBox(
                  height: 42,
                  child: TextField(
                    controller: _locationInputController,
                    onSubmitted: _addLocation,
                    decoration: InputDecoration(
                      hintText: "Add custom location (e.g. Berlin, Germany)",
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 8,
                      ),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              SizedBox(
                height: 42,
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: accentColor,
                    foregroundColor: isDark
                        ? NordicColors.darkCanvas
                        : NordicColors.textInverse,
                    padding: const EdgeInsets.symmetric(horizontal: 14),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(4),
                    ),
                  ),
                  onPressed: () =>
                      _addLocation(_locationInputController.text),
                  child: Text(
                    "+ Add",
                    style: GoogleFonts.notoSans(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),

          // Work Modes
          Text(
            "Work Modes (min 1)",
            style: GoogleFonts.notoSans(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: NordicColors.textPrimaryOf(context),
            ),
          ),
          const SizedBox(height: 8),
          Row(
            children: _workModeOptions.map((mode) {
              final selected = _workModes.contains(mode);
              return Expanded(
                child: Padding(
                  padding: EdgeInsets.only(
                    right: mode == _workModeOptions.last ? 0 : 8,
                  ),
                  child: GestureDetector(
                    onTap: () => _toggleWorkMode(mode),
                    child: Container(
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      decoration: BoxDecoration(
                        color: selected
                            ? (isDark
                                ? NordicColors.darkAccentCyan
                                : NordicColors.primary)
                            : surfaceElevated,
                        borderRadius: BorderRadius.circular(4),
                        border: Border.all(
                          color: selected ? accentColor : borderColor,
                        ),
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        mode,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.notoSans(
                          fontSize: 12.5,
                          fontWeight:
                              selected ? FontWeight.w700 : FontWeight.w500,
                          color: selected
                              ? (isDark
                                  ? NordicColors.darkCanvas
                                  : NordicColors.textInverse)
                              : NordicColors.textPrimaryOf(context),
                        ),
                      ),
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 14),

          // Minimum Desired Salary
          NordicTextField(
            label: "Minimum Desired Salary",
            hint: "e.g. AED 25,000 / month or \$120k",
            controller: _minSalaryController,
          ),
          const SizedBox(height: 12),

          // Experience Level
          Text(
            "Experience Level",
            style: GoogleFonts.notoSans(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: NordicColors.textPrimaryOf(context),
            ),
          ),
          const SizedBox(height: 6),
          DropdownButtonFormField<String>(
            key: ValueKey('exp_level_$_experienceLevel'),
            initialValue: _experienceLevel,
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
            items: _experienceLevels
                .map(
                  (level) => DropdownMenuItem<String>(
                    value: level,
                    child: Text(
                      level,
                      style: NordicTypography.bodyMedium,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                )
                .toList(),
            onChanged: (val) {
              if (val != null) setState(() => _experienceLevel = val);
            },
          ),
          const SizedBox(height: 12),

          // Preferred AI Tone
          Text(
            "Preferred AI Writing Tone",
            style: GoogleFonts.notoSans(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: NordicColors.textPrimaryOf(context),
            ),
          ),
          const SizedBox(height: 6),
          DropdownButtonFormField<String>(
            key: ValueKey('tone_$_preferredTone'),
            initialValue: _preferredTone,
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
            items: _toneOptions
                .map(
                  (opt) => DropdownMenuItem<String>(
                    value: opt.value,
                    child: Text(
                      opt.label,
                      style: NordicTypography.bodyMedium,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                )
                .toList(),
            onChanged: (val) {
              if (val != null) setState(() => _preferredTone = val);
            },
          ),
          const SizedBox(height: 16),

          NordicButton(
            label: "Save Preferences",
            icon: const Icon(Icons.check_rounded, size: 18),
            variant: NordicButtonVariant.primary,
            fullWidth: true,
            isLoading: widget.isSaving,
            onPressed: widget.isSaving ? null : _save,
          ),
        ],
      ),
    );
  }
}
