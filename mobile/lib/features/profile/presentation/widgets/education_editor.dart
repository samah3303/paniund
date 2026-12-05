import 'package:flutter/material.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../../../../shared/widgets/nordic_text_field.dart';

class _EducationControllers {
  final TextEditingController degree;
  final TextEditingController institution;
  final TextEditingController year;

  _EducationControllers({
    String degree = '',
    String institution = '',
    String year = '',
  })  : degree = TextEditingController(text: degree),
        institution = TextEditingController(text: institution),
        year = TextEditingController(text: year);

  Map<String, dynamic> toMap() {
    return <String, dynamic>{
      'degree': degree.text.trim(),
      'institution': institution.text.trim(),
      'year': year.text.trim(),
    };
  }

  void dispose() {
    degree.dispose();
    institution.dispose();
    year.dispose();
  }
}

class EducationEditor extends StatefulWidget {
  final List<Map<String, dynamic>> initialEducation;
  final bool isSaving;
  final ValueChanged<List<Map<String, dynamic>>> onSave;

  const EducationEditor({
    super.key,
    required this.initialEducation,
    required this.isSaving,
    required this.onSave,
  });

  @override
  State<EducationEditor> createState() => _EducationEditorState();
}

class _EducationEditorState extends State<EducationEditor> {
  final List<_EducationControllers> _items = [];

  @override
  void initState() {
    super.initState();
    _syncFromProps();
  }

  @override
  void didUpdateWidget(covariant EducationEditor oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (!_educationEquals(oldWidget.initialEducation, widget.initialEducation)) {
      _syncFromProps();
    }
  }

  bool _educationEquals(
    List<Map<String, dynamic>> a,
    List<Map<String, dynamic>> b,
  ) {
    if (a.length != b.length) return false;
    for (var i = 0; i < a.length; i++) {
      final ma = a[i];
      final mb = b[i];
      if ((ma['degree'] ?? '') != (mb['degree'] ?? '') ||
          (ma['institution'] ?? '') != (mb['institution'] ?? '') ||
          (ma['year'] ?? '') != (mb['year'] ?? '')) {
        return false;
      }
    }
    return true;
  }

  void _syncFromProps() {
    for (final c in _items) {
      c.dispose();
    }
    _items.clear();

    for (final item in widget.initialEducation) {
      _items.add(
        _EducationControllers(
          degree: (item['degree'] ?? '').toString(),
          institution: (item['institution'] ?? '').toString(),
          year: (item['year'] ?? '').toString(),
        ),
      );
    }
  }

  @override
  void dispose() {
    for (final c in _items) {
      c.dispose();
    }
    super.dispose();
  }

  void _addEducation() {
    setState(() {
      _items.add(_EducationControllers());
    });
  }

  void _removeEducation(int index) {
    setState(() {
      final removed = _items.removeAt(index);
      removed.dispose();
    });
  }

  void _save() {
    final payload = _items.map((item) => item.toMap()).toList();
    widget.onSave(payload);
  }

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final accentColor = NordicColors.accentOf(context);
    final itemBg =
        isDark ? NordicColors.darkSurfaceElevated : NordicColors.surfaceSecondary;
    final borderColor = NordicColors.borderOf(context);

    return NordicCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Expanded(
                child: Row(
                  children: [
                    Icon(Icons.school_outlined, size: 18, color: accentColor),
                    const SizedBox(width: 8),
                    Flexible(
                      child: Text(
                        "Education & Credentials",
                        style: NordicTypography.h3,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
              ),
              TextButton.icon(
                onPressed: widget.isSaving ? null : _addEducation,
                icon: Icon(Icons.add_rounded, size: 18, color: accentColor),
                label: Text(
                  "Add Education",
                  style: TextStyle(
                    fontWeight: FontWeight.w700,
                    color: accentColor,
                  ),
                ),
              ),
            ],
          ),
          Text(
            "Degrees, diplomas, and university credentials.",
            style: NordicTypography.bodySmallMuted(context),
          ),
          const SizedBox(height: 12),

          if (_items.isEmpty)
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: itemBg,
                borderRadius: BorderRadius.circular(4),
                border: Border.all(color: borderColor),
              ),
              child: Text(
                'No education added yet. Tap "Add Education".',
                style: NordicTypography.bodySmallMuted(context),
              ),
            )
          else
            ..._items.asMap().entries.map((entry) {
              final index = entry.key;
              final ctrl = entry.value;
              return Container(
                margin: const EdgeInsets.only(bottom: 12),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: itemBg,
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(color: borderColor),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            "Credential #${index + 1}",
                            style: NordicTypography.pillLabel.copyWith(
                              color: accentColor,
                            ),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        IconButton(
                          onPressed: widget.isSaving
                              ? null
                              : () => _removeEducation(index),
                          padding: EdgeInsets.zero,
                          constraints: const BoxConstraints(),
                          icon: Icon(
                            Icons.close_rounded,
                            size: 18,
                            color: isDark
                                ? NordicColors.darkError
                                : NordicColors.error,
                          ),
                          tooltip: "Remove credential",
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    NordicTextField(
                      label: "Degree / Program",
                      hint: "B.S. in Computer Science",
                      controller: ctrl.degree,
                    ),
                    const SizedBox(height: 10),
                    NordicTextField(
                      label: "Institution / University",
                      hint: "Stanford University",
                      controller: ctrl.institution,
                    ),
                    const SizedBox(height: 10),
                    NordicTextField(
                      label: "Graduation Year",
                      hint: "e.g. 2020",
                      controller: ctrl.year,
                    ),
                  ],
                ),
              );
            }),

          const SizedBox(height: 4),
          NordicButton(
            label: "Save Education",
            icon: const Icon(Icons.check_rounded, size: 18),
            variant: NordicButtonVariant.navy,
            fullWidth: true,
            isLoading: widget.isSaving,
            onPressed: widget.isSaving ? null : _save,
          ),
        ],
      ),
    );
  }
}
