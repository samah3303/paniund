import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/nordic_card.dart';

class SkillsEditor extends StatefulWidget {
  final List<String> initialSkills;
  final bool isSaving;
  final Future<bool> Function(List<String>) onSave;

  const SkillsEditor({
    super.key,
    required this.initialSkills,
    this.isSaving = false,
    required this.onSave,
  });

  @override
  State<SkillsEditor> createState() => _SkillsEditorState();
}

class _SkillsEditorState extends State<SkillsEditor> {
  late List<String> _skills;
  final _inputController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _skills = List<String>.from(widget.initialSkills);
  }

  @override
  void didUpdateWidget(covariant SkillsEditor oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (!_listEquals(oldWidget.initialSkills, widget.initialSkills)) {
      _skills = List<String>.from(widget.initialSkills);
    }
  }

  bool _listEquals(List<String> a, List<String> b) {
    if (a.length != b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (a[i] != b[i]) return false;
    }
    return true;
  }

  @override
  void dispose() {
    _inputController.dispose();
    super.dispose();
  }

  Future<void> _addSkill() async {
    if (widget.isSaving) return;
    final trimmed = _inputController.text.trim();
    if (trimmed.isEmpty) return;

    final alreadyExists = _skills.any(
      (s) => s.toLowerCase() == trimmed.toLowerCase(),
    );
    if (alreadyExists) {
      _inputController.clear();
      return;
    }

    final next = [..._skills, trimmed];
    setState(() {
      _skills = next;
      _inputController.clear();
    });
    final ok = await widget.onSave(next);
    if (!ok && mounted) {
      setState(() {
        _skills = List<String>.from(widget.initialSkills);
      });
    }
  }

  Future<void> _removeSkill(String skill) async {
    if (widget.isSaving) return;
    final next = _skills.where((s) => s != skill).toList();
    setState(() {
      _skills = next;
    });
    final ok = await widget.onSave(next);
    if (!ok && mounted) {
      setState(() {
        _skills = List<String>.from(widget.initialSkills);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = NordicColors.isDark(context);
    final accentColor = NordicColors.accentOf(context);
    final chipBg =
        isDark ? NordicColors.darkSurfaceElevated : NordicColors.surfaceSecondary;
    final chipBorder = NordicColors.borderOf(context);
    final chipFg = NordicColors.textPrimaryOf(context);

    return NordicCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.auto_awesome_mosaic_outlined, size: 18, color: accentColor),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  "Technical & Core Skills",
                  style: NordicTypography.h3,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            "Skills used for ATS scoring, job match percentages, and tailored resume diffs.",
            style: NordicTypography.bodySmallMuted(context),
          ),
          const SizedBox(height: 12),

          if (_skills.isEmpty)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Text(
                'No skills added yet. Type a skill and tap "+ Add" or scan a resume.',
                style: NordicTypography.bodySmallMuted(context),
              ),
            )
          else ...[
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: _skills.map((skill) {
                return Chip(
                  backgroundColor: chipBg,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(4),
                    side: BorderSide(color: chipBorder),
                  ),
                  label: Text(
                    skill,
                    style: GoogleFonts.notoSans(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: chipFg,
                    ),
                  ),
                  deleteIcon: Icon(
                    Icons.close_rounded,
                    size: 14,
                    color: NordicColors.textSecondaryOf(context),
                  ),
                  onDeleted: widget.isSaving ? null : () => _removeSkill(skill),
                );
              }).toList(),
            ),
            const SizedBox(height: 12),
          ],

          Row(
            children: [
              Expanded(
                child: SizedBox(
                  height: 42,
                  child: TextField(
                    controller: _inputController,
                    onSubmitted: (_) => _addSkill(),
                    decoration: InputDecoration(
                      hintText: "Add a skill (e.g. React, TypeScript, Python)",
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
                  onPressed: widget.isSaving ? null : _addSkill,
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
        ],
      ),
    );
  }
}
