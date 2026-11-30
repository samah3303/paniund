import 'package:flutter_test/flutter_test.dart';
import 'package:paniund/features/resume/data/models/profile_model.dart';

import '../helpers/test_fixtures.dart';

// Note: M4 extended fields (`jobType`, `linkedinUrl`, `portfolioUrl`,
// `githubUrl`, `preferences`, `onboardingDone`, `telegramChatId`,
// `radarEnabled`, `copyWith`) and `toPutJson()` tests will be added once
// M4 completes.
void main() {
  group('ProfileModel', () {
    test('fromJson parses complete profile fixture accurately', () {
      final profile = ProfileModel.fromJson(TestFixtures.profileFull);

      expect(profile.id, 'prof-1');
      expect(profile.name, 'Alex Mercer');
      expect(profile.email, 'alex.mercer@example.com');
      expect(profile.phone, '+971 50 123 4567');
      expect(profile.location, 'Dubai, UAE');
      expect(
        profile.summary,
        'Senior mobile engineer specializing in high-performance Flutter apps and clean state management.',
      );
      expect(
        profile.targetRoles,
        ['Senior Flutter Engineer', 'Mobile Architect'],
      );
      expect(
        profile.skills,
        ['Flutter', 'Dart', 'Riverpod', 'GoRouter', 'REST APIs', 'CI/CD'],
      );
      expect(profile.experience, hasLength(2));
      expect(profile.experience.first['company'], 'Nimbus Tech');
      expect(profile.education, hasLength(1));
      expect(
        profile.education.first['institution'],
        'University of Manchester',
      );
      expect(profile.resumeFileName, 'alex_mercer_cv.pdf');
      expect(profile.atsScore, 82);
      expect(profile.atsBreakdown, isA<Map<String, dynamic>>());
      expect(profile.atsBreakdown['keywordScore'], 85);
      expect(profile.recommendations, hasLength(4));
    });

    test('fromJson parses empty/onboarding profile fixture safely', () {
      final profile = ProfileModel.fromJson(TestFixtures.profileEmpty);

      expect(profile.id, 'prof-empty');
      expect(profile.name, isNull);
      expect(profile.email, 'new.candidate@example.com');
      expect(profile.phone, isNull);
      expect(profile.location, isNull);
      expect(profile.summary, isNull);
      expect(profile.targetRoles, isEmpty);
      expect(profile.skills, isEmpty);
      expect(profile.experience, isEmpty);
      expect(profile.education, isEmpty);
      expect(profile.resumeFileName, isNull);
      expect(profile.atsScore, isNull);
      expect(profile.atsBreakdown, isNull);
      expect(profile.recommendations, isEmpty);
    });

    test('fromJson handles completely empty JSON object with safe defaults', () {
      final profile = ProfileModel.fromJson(const {});

      expect(profile.id, '');
      expect(profile.email, '');
      expect(profile.name, isNull);
      expect(profile.targetRoles, isEmpty);
      expect(profile.skills, isEmpty);
      expect(profile.experience, isEmpty);
      expect(profile.education, isEmpty);
      expect(profile.atsScore, isNull);
      expect(profile.recommendations, isEmpty);
    });

    test('fromJson handles PUT /api/profile response with omitted read-only fields',
        () {
      final profile = ProfileModel.fromJson(TestFixtures.profilePutResponse);

      expect(profile.id, 'prof-1');
      expect(profile.phone, '+971 50 999 8888');
      expect(profile.location, 'Abu Dhabi, UAE');
      expect(profile.skills, contains('GraphQL'));
      expect(profile.name, isNull);
      expect(profile.email, '');
      expect(profile.atsScore, isNull);
      expect(profile.atsBreakdown, isNull);
      expect(profile.recommendations, isEmpty);
    });

    test('fromJson coerces numeric atsScore and invalid collection types safely',
        () {
      final profile = ProfileModel.fromJson({
        'id': 'prof-coerced',
        'email': 'coerced@example.com',
        'atsScore': 79.8,
        'targetRoles': [101, 'Staff Engineer'],
        'skills': 'not-a-list',
        'experience': [
          {'title': 'Engineer', 'company': 'Acme'},
          'invalid-entry',
          42,
        ],
        'education': null,
        'recommendations': ['Add metrics', 2026],
      });

      expect(profile.atsScore, 79);
      expect(profile.targetRoles, ['101', 'Staff Engineer']);
      expect(profile.skills, isEmpty);
      expect(profile.experience, [
        {'title': 'Engineer', 'company': 'Acme'},
      ]);
      expect(profile.education, isEmpty);
      expect(profile.recommendations, ['Add metrics', '2026']);
    });

    test('const constructor sets empty immutable defaults', () {
      const profile = ProfileModel(
        id: 'p-const',
        email: 'const@example.com',
      );

      expect(profile.targetRoles, isEmpty);
      expect(profile.skills, isEmpty);
      expect(profile.experience, isEmpty);
      expect(profile.education, isEmpty);
      expect(profile.recommendations, isEmpty);
      expect(profile.atsScore, isNull);
      expect(profile.resumeFileName, isNull);
    });
  });
}
