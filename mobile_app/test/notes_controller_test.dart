import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:birthday_surprise_app/core/providers/app_providers.dart';
import 'package:birthday_surprise_app/features/birthday/data/models/birthday_data_model.dart';
import 'package:birthday_surprise_app/features/notes/domain/entities/birthday_note.dart';
import 'package:birthday_surprise_app/features/notes/domain/repositories/notes_repository.dart';
import 'package:birthday_surprise_app/features/notes/presentation/controllers/notes_controller.dart';

class MockNotesRepository extends Mock implements NotesRepository {}

void main() {
  test('NotesController loads and adds a pinned note cleanly', () async {
    final mockRepo = MockNotesRepository();
    const starter = BirthdayNote(
      id: 1,
      title: 'Starter Note',
      content: 'Hello',
      colorTag: 'rose',
      isPinned: false,
      authorLabel: 'My Note',
      updatedAt: '2026-12-24',
    );
    const created = BirthdayNote(
      id: 2,
      title: 'Birthday Plan',
      content: 'Dinner at 8',
      colorTag: 'amber',
      isPinned: true,
      authorLabel: 'My Note',
      updatedAt: '2026-12-24',
    );

    when(() => mockRepo.fetchNotes()).thenAnswer((_) async => [starter]);
    when(
      () => mockRepo.createNote(
        title: 'Birthday Plan',
        content: 'Dinner at 8',
        colorTag: 'amber',
        isPinned: true,
      ),
    ).thenAnswer((_) async => created);

    final container = ProviderContainer(
      overrides: [notesRepositoryProvider.overrideWithValue(mockRepo)],
    );
    addTearDown(container.dispose);

    final initial = await container.read(notesControllerProvider.future);
    expect(initial.length, 1);

    await container.read(notesControllerProvider.notifier).addNote(
          title: 'Birthday Plan',
          content: 'Dinner at 8',
          colorTag: 'amber',
          isPinned: true,
        );

    final after = container.read(notesControllerProvider).requireValue;
    expect(after.length, 2);
    expect(after.first.id, 2); // pinned note sorted first
    expect(after.first.isPinned, true);
  });

  test('BirthdayDataModel parses public API JSON payload safely', () {
    final model = BirthdayDataModel.fromJson({
      'personName': 'Ananya',
      'birthdayDate': '2027-01-07',
      'timezone': 'Asia/Kolkata',
      'shortGreeting': 'Happy Birthday!',
      'mainMessage': 'Celebrate!',
      'senderName': 'Rahul',
      'letter': {'heading': 'Dear You', 'body': 'Best wishes!'},
      'surprise': {'heading': 'Gift', 'message': 'Check table'},
      'theme': {'primaryColor': '#e06d78'},
      'specialReasons': [
        {'id': 1, 'text': 'Your smile'},
      ],
      'photos': [],
      'wishes': [],
    });

    expect(model.personName, 'Ananya');
    expect(model.specialReasons, ['Your smile']);
    expect(model.letterHeading, 'Dear You');
  });
}
