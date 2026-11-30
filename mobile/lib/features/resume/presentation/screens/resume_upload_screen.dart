import 'package:file_picker/file_picker.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/router/route_names.dart';
import '../../../../core/theme/nordic_colors.dart';
import '../../../../core/theme/nordic_typography.dart';
import '../../../../shared/widgets/nordic_button.dart';
import '../../../../shared/widgets/nordic_card.dart';
import '../../../profile/presentation/controllers/profile_controller.dart';
import '../controllers/resume_controller.dart';

class ResumeUploadScreen extends ConsumerStatefulWidget {
  const ResumeUploadScreen({super.key});

  @override
  ConsumerState<ResumeUploadScreen> createState() => _ResumeUploadScreenState();
}

class _ResumeUploadScreenState extends ConsumerState<ResumeUploadScreen> {
  PlatformFile? _selectedFile;
  String? _localError;

  Future<void> _pickFile() async {
    setState(() {
      _localError = null;
    });

    try {
      final result = await FilePicker.platform.pickFiles(
        type: FileType.custom,
        allowedExtensions: ['pdf', 'docx', 'doc', 'txt'],
        withData: true,
      );

      if (result != null && result.files.isNotEmpty) {
        final file = result.files.first;
        if (file.size <= 0) {
          setState(() {
            _localError = "Selected file is empty.";
          });
          return;
        }
        if (file.size > 10 * 1024 * 1024) {
          setState(() {
            _localError = "File must be under 10MB in size.";
          });
          return;
        }
        setState(() {
          _selectedFile = file;
        });
      }
    } catch (e) {
      setState(() {
        _localError = "Could not select file: $e";
      });
    }
  }

  Future<void> _handleUpload() async {
    if (_selectedFile == null) {
      setState(() {
        _localError = "Please select a resume file first.";
      });
      return;
    }

    final bytes = _selectedFile!.bytes;
    final path = kIsWeb ? null : _selectedFile!.path;

    if ((bytes == null || bytes.isEmpty) && (path == null || path.isEmpty)) {
      setState(() {
        _localError = "Unable to read the selected resume file.";
      });
      return;
    }

    final success = await ref.read(resumeControllerProvider.notifier).uploadResume(
          filePath: path,
          fileBytes: bytes,
          fileName: _selectedFile!.name,
        );

    if (success && mounted) {
      await ref.read(profileControllerProvider.notifier).load();
      if (mounted) {
        context.pushReplacement(RouteNames.resumeAudit);
      }
    }
  }

  String _formatFileSize(int bytes) {
    if (bytes < 1024) return "$bytes B";
    if (bytes < 1024 * 1024) return "${(bytes / 1024).toStringAsFixed(1)} KB";
    return "${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB";
  }

  @override
  Widget build(BuildContext context) {
    final resumeState = ref.watch(resumeControllerProvider);
    final isDark = NordicColors.isDark(context);
    final accentColor = NordicColors.accentOf(context);
    final errorColor = isDark ? NordicColors.darkError : NordicColors.error;
    final errorBg =
        isDark ? NordicColors.darkScoreLowBg : NordicColors.scoreLowBg;
    final borderColor = NordicColors.borderOf(context);

    return Scaffold(
      backgroundColor: NordicColors.canvasOf(context),
      appBar: AppBar(
        title: const Text("Upload Resume"),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_rounded),
          onPressed: () => context.pop(),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text("ATS Resume Audit", style: NordicTypography.h1),
            const SizedBox(height: 6),
            Text(
              "Upload your existing resume (PDF, DOCX, TXT) to get an immediate algorithm compatibility score and keyword breakdown.",
              style: NordicTypography.bodySmallMuted(context),
            ),
            const SizedBox(height: 24),

            if (_localError != null || resumeState.errorMessage != null) ...[
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: errorBg,
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(color: errorColor.withValues(alpha: 0.3)),
                ),
                child: Text(
                  _localError ?? resumeState.errorMessage!,
                  style: TextStyle(
                    fontSize: 12,
                    color: errorColor,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              const SizedBox(height: 16),
            ],

            // Upload Box Area
            GestureDetector(
              onTap: resumeState.isUploading ? null : _pickFile,
              child: Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 20, vertical: 36),
                decoration: BoxDecoration(
                  color: NordicColors.surfaceOf(context),
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(
                    color: _selectedFile != null ? accentColor : borderColor,
                    width: _selectedFile != null ? 1.5 : 1,
                  ),
                ),
                child: Column(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: _selectedFile != null
                            ? (isDark
                                ? NordicColors.darkAccentCyan
                                    .withValues(alpha: 0.16)
                                : NordicColors.yellowLight)
                            : (isDark
                                ? NordicColors.darkSurfaceElevated
                                : NordicColors.surfaceSecondary),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(
                        _selectedFile != null
                            ? Icons.description_rounded
                            : Icons.cloud_upload_outlined,
                        size: 36,
                        color: accentColor,
                      ),
                    ),
                    const SizedBox(height: 16),
                    Text(
                      _selectedFile != null
                          ? _selectedFile!.name
                          : "Select or Browse Resume",
                      style: NordicTypography.h3,
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 6),
                    Text(
                      _selectedFile != null
                          ? _formatFileSize(_selectedFile!.size)
                          : "Supports PDF, DOCX, DOC, or TXT (Max 10MB)",
                      style: NordicTypography.bodySmallMuted(context),
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 14),
                    OutlinedButton.icon(
                      style: OutlinedButton.styleFrom(
                        foregroundColor: accentColor,
                        side: BorderSide(color: accentColor),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                      onPressed: resumeState.isUploading ? null : _pickFile,
                      icon: const Icon(Icons.folder_open_rounded, size: 18),
                      label: Text(
                        _selectedFile != null ? "Change File" : "Browse Files",
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 20),

            // Upload Progress Bar
            if (resumeState.isUploading) ...[
              NordicCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            "Analyzing Document & Extracting Keywords...",
                            style: NordicTypography.h3.copyWith(fontSize: 13),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          "${(resumeState.uploadProgress * 100).toInt()}%",
                          style: NordicTypography.scoreSmall.copyWith(
                            color: accentColor,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(4),
                      child: LinearProgressIndicator(
                        value: resumeState.uploadProgress,
                        backgroundColor: borderColor,
                        valueColor: AlwaysStoppedAnimation<Color>(
                          isDark
                              ? NordicColors.darkAccentCyan
                              : NordicColors.yellow,
                        ),
                        minHeight: 8,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),
            ],

            NordicButton(
              label: "Audit & Score Resume",
              icon: const Icon(Icons.analytics_outlined, size: 18),
              variant: NordicButtonVariant.primary,
              fullWidth: true,
              isLoading: resumeState.isUploading,
              onPressed: _selectedFile != null && !resumeState.isUploading
                  ? _handleUpload
                  : null,
            ),
          ],
        ),
      ),
    );
  }
}
