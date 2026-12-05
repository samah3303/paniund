import 'package:flutter/material.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../../../../shared/widgets/nordic_text_field.dart';

class _ExperienceControllers {
  final TextEditingController title;
  final TextEditingController company;
  final TextEditingController startDate;
  final TextEditingController endDate;
  final TextEditingController description;

  _ExperienceControllers({
    String title = '',
    String company = '',
    String startDate = '',
    String endDate = 'Present',
    String description = '',
  })  : title = TextEditingController(text: title),
        company = TextEditingController(text: company),
        startDate = TextEditingController(text: startDate),
        endDate = TextEditingController(text: endDate),
        description = TextEditingController(text: description);

  Map<String, dynamic> toMap() {
    return <String, dynamic>{
      'title': title.text.trim(),
      'company': company.text.trim(),
      'startDate': startDate.text.trim(),
      'endDate': endDate.text.trim(),
      'description': description.text.trim(),
    };
  }

  void dispose() {
    title.dispose();
    company.dispose();
    startDate.dispose();
    endDate.dispose();
    description.dispose();
  }
}

class ExperienceEditor extends StatefulWidget {
  final List<Map<String, dynamic>> initialExperience;
  final bool isSaving;
  final ValueChanged<List<Map<String, dynamic>>> onSave;

  const ExperienceEditor({
    super.key,
    required this.initialExperience,
    required this.isSaving,
    required this.onSave,
  });

  @override
  State<ExperienceEditor> createState() => _ExperienceEditorState();
}

class _ExperienceEditorState extends State<ExperienceEditor> {
  final List<_ExperienceControllers> _items = [];

  @override
  void initState() {
    super.initState();
    _syncFromProps();
  }

  @override
  void didUpdateWidget(covariant ExperienceEditor oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (!_experienceEquals(oldWidget.initialExperience, widget.initialExperience)) {
      _syncFromProps();
    }
  }

  bool _experienceEquals(
    List<Map<String, dynamic>> a,
    List<Map<String, dynamic>> b,
  ) {
    if (a.length != b.length) return false;
    for (var i = 0; i < a.length; i++) {
      final ma = a[i];
      final mb = b[i];
      if ((ma['title'] ?? '') != (mb['title'] ?? '') ||
          (ma['company'] ?? '') != (mb['company'] ?? '') ||
          (ma['startDate'] ?? '') != (mb['startDate'] ?? '') ||
          (ma['endDate'] ?? '') != (mb['endDate'] ?? '') ||
          (ma['description'] ?? '') != (mb['description'] ?? '')) {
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

    for (final item in widget.initialExperience) {
      final rawDesc = item['description']?.toString();
      final fallbackHighlights = item['highlights'] is List
          ? (item['highlights'] as List).map((e) => e.toString()).join('\n')
          : '';
      _items.add(
        _ExperienceControllers(
          title: (item['title'] ?? '').toString(),
          company: (item['company'] ?? '').toString(),
          startDate: (item['startDate'] ?? '').toString(),
          endDate: (item['endDate'] ?? '').toString(),
          description:
              (rawDesc != null && rawDesc.isNotEmpty) ? rawDesc : fallbackHighlights,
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

  void _addPosition() {
    setState(() {
      _items.add(_ExperienceControllers());
    });
  }

  void _removePosition(int index) {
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
                    Icon(Icons.work_outline_rounded, size: 18, color: accentColor),
                    const SizedBox(width: 8),
                    Flexible(
                      child: Text(
                        "Work Experience",
                        style: NordicTypography.h3,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
              ),
              TextButton.icon(
                onPressed: widget.isSaving ? null : _addPosition,
                icon: Icon(Icons.add_rounded, size: 18, color: accentColor),
                label: Text(
                  "Add Position",
                  style: TextStyle(
                    fontWeight: FontWeight.w700,
                    color: accentColor,
                  ),
                ),
              ),
            ],
          ),
          Text(
            "Positions extracted from your resume. Used to match seniority and tailored bullet upgrades.",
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
                'No positions added yet. Tap "Add Position" or upload a resume to extract your history.',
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
                            "Position #${index + 1}",
                            style: NordicTypography.pillLabel.copyWith(
                              color: accentColor,
                            ),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        TextButton(
                          onPressed: widget.isSaving
                              ? null
                              : () => _removePosition(index),
                          style: TextButton.styleFrom(
                            padding: const EdgeInsets.symmetric(horizontal: 8),
                            minimumSize: const Size(0, 28),
                            tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                          ),
                          child: Text(
                            "Remove",
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: isDark
                                  ? NordicColors.darkError
                                  : NordicColors.error,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    NordicTextField(
                      label: "Job Title *",
                      hint: "e.g. Senior Software Engineer",
                      controller: ctrl.title,
                    ),
                    const SizedBox(height: 10),
                    NordicTextField(
                      label: "Company *",
                      hint: "e.g. Acme Tech",
                      controller: ctrl.company,
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        Expanded(
                          child: NordicTextField(
                            label: "Start Date",
                            hint: "e.g. 2021-03",
                            controller: ctrl.startDate,
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: NordicTextField(
                            label: "End Date",
                            hint: "e.g. Present",
                            controller: ctrl.endDate,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    NordicTextField(
                      label: "Responsibilities & Key Achievements",
                      hint: "Bullet points and key accomplishments...",
                      controller: ctrl.description,
                      maxLines: 3,
                    ),
                  ],
                ),
              );
            }),

          const SizedBox(height: 4),
          NordicButton(
            label: "Save Experience",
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
