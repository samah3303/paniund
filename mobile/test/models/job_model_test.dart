import 'package:flutter_test/flutter_test.dart';
import 'package:paniund/features/tracker/data/models/job_model.dart';

import '../helpers/test_fixtures.dart';

// Note: M3 extended fields (`source`, `updatedAt`, `applications`,
// `generatedContents`, `applicationsCount`, `skills`, `copyWith`) and
// `ResumeUpdatesModel` tests will be added once M3 completes.
void main() {
  group('JobModel', () {
    test('fromJson parses complete job payload accurately', () {
      final job = JobModel.fromJson(TestFixtures.jobsList.first);

      expect(job.id, 'job-1');
      expect(job.title, 'Senior Flutter Engineer');
      expect(job.company, 'Careem');
      expect(job.location, 'Dubai, UAE');
      expect(job.salary, 'AED 30,000 - 36,000');
      expect(job.jobType, 'Full-time');
      expect(
        job.description,
        'Build high-frequency super-app mobile experiences in Flutter and Dart with Riverpod.',
      );
      expect(job.requirements, 'Flutter\nDart\nRiverpod\nGraphQL\nCI/CD');
      expect(job.sourceUrl, 'https://careers.careem.com/jobs/101');
      expect(job.matchScore, 91);
      expect(job.isBookmarked, isTrue);
      expect(job.createdAt, DateTime.utc(2026, 11, 28, 10, 0, 0));
    });

    test('fromJson applies safe defaults when optional fields are null or absent',
        () {
      final job = JobModel.fromJson({'id': 'job-min'});

      expect(job.id, 'job-min');
      expect(job.title, 'Untitled Role');
      expect(job.company, isNull);
      expect(job.location, isNull);
      expect(job.salary, isNull);
      expect(job.jobType, isNull);
      expect(job.description, isNull);
      expect(job.requirements, isNull);
      expect(job.sourceUrl, isNull);
      expect(job.matchScore, isNull);
      expect(job.isBookmarked, isFalse);
      expect(job.createdAt, isNull);
    });

    test('fromJson coerces numeric matchScore (double, zero, 100) to int', () {
      final doubleScore = JobModel.fromJson({
        'id': 'job-double',
        'title': 'Engineer',
        'matchScore': 88.9,
      });
      final zeroScore = JobModel.fromJson({
        'id': 'job-zero',
        'title': 'Engineer',
        'matchScore': 0,
      });
      final maxScore = JobModel.fromJson({
        'id': 'job-max',
        'title': 'Engineer',
        'matchScore': 100,
      });

      expect(doubleScore.matchScore, 88);
      expect(zeroScore.matchScore, 0);
      expect(maxScore.matchScore, 100);
    });

    test('fromJson handles requirements as String, List, or null', () {
      final fromString = JobModel.fromJson({
        'id': 'j1',
        'title': 'Role',
        'requirements': 'Dart\nFlutter',
      });
      final fromList = JobModel.fromJson({
        'id': 'j2',
        'title': 'Role',
        'requirements': ['Dart', 'Flutter'],
      });
      final fromNull = JobModel.fromJson({
        'id': 'j3',
        'title': 'Role',
        'requirements': null,
      });

      expect(fromString.requirements, 'Dart\nFlutter');
      expect(fromList.requirements, '[Dart, Flutter]');
      expect(fromNull.requirements, isNull);
    });

    test('fromJson handles valid and invalid createdAt timestamps gracefully',
        () {
      final valid = JobModel.fromJson({
        'id': 'j1',
        'title': 'Role',
        'createdAt': '2026-11-29T12:34:56.000Z',
      });
      final invalid = JobModel.fromJson({
        'id': 'j2',
        'title': 'Role',
        'createdAt': 'not-a-timestamp',
      });

      expect(valid.createdAt, DateTime.utc(2026, 11, 29, 12, 34, 56));
      expect(invalid.createdAt, isNull);
    });

    test('toJson serializes fields and round-trips through fromJson', () {
      final original = JobModel.fromJson(TestFixtures.jobsList[1]);
      final json = original.toJson();

      expect(json['id'], 'job-2');
      expect(json['title'], 'Mobile Platform Engineer');
      expect(json['company'], 'Talabat');
      expect(json['location'], 'Dubai, UAE (Hybrid)');
      expect(json['salary'], 'AED 24,000 - 29,000');
      expect(json['jobType'], 'Full-time');
      expect(json['matchScore'], 72);
      expect(json['isBookmarked'], isFalse);

      final roundTripped = JobModel.fromJson(json);
      expect(roundTripped.id, original.id);
      expect(roundTripped.title, original.title);
      expect(roundTripped.company, original.company);
      expect(roundTripped.location, original.location);
      expect(roundTripped.salary, original.salary);
      expect(roundTripped.jobType, original.jobType);
      expect(roundTripped.description, original.description);
      expect(roundTripped.requirements, original.requirements);
      expect(roundTripped.sourceUrl, original.sourceUrl);
      expect(roundTripped.matchScore, original.matchScore);
      expect(roundTripped.isBookmarked, original.isBookmarked);
    });

    test('const constructor sets expected defaults', () {
      const job = JobModel(id: 'j-const', title: 'QA Engineer');

      expect(job.isBookmarked, isFalse);
      expect(job.company, isNull);
      expect(job.matchScore, isNull);
      expect(job.createdAt, isNull);
    });
  });
}
