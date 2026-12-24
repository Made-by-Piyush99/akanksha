import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:birthday_surprise_app/core/providers/app_providers.dart';
import 'package:birthday_surprise_app/features/notes/domain/entities/birthday_note.dart';
import 'package:birthday_surprise_app/features/notes/domain/repositories/notes_repository.dart';
import 'package:birthday_surprise_app/features/notes/presentation/screens/notes_screen.dart';

class MockNotesRepository extends Mock implements NotesRepository {}

void main() {
  testWidgets('NotesScreen renders notes and filters by search query',
      (WidgetTester tester) async {
    final mockRepo = MockNotesRepository();
    when(() => mockRepo.fetchNotes()).thenAnswer(
      (_) async => const [
        BirthdayNote(
          id: 1,
          title: 'Cake Ideas',
          content: 'Chocolate truffle',
          colorTag: 'rose',
          isPinned: true,
          authorLabel: 'From Admin',
          updatedAt: '2026-12-24',
        ),
        BirthdayNote(
          id: 2,
          title: 'Movie List',
          content: 'Romcom night',
          colorTag: 'sky',
          isPinned: false,
          authorLabel: 'My Note',
          updatedAt: '2026-12-24',
        ),
      ],
    );

    await tester.pumpWidget(
      ProviderScope(
        overrides: [notesRepositoryProvider.overrideWithValue(mockRepo)],
        child: const MaterialApp(home: NotesScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Cake Ideas'), findsOneWidget);
    expect(find.text('Movie List'), findsOneWidget);
    expect(find.text('New Note'), findsOneWidget);

    await tester.enterText(find.byType(TextField), 'Cake');
    await tester.pumpAndSettle();

    expect(find.text('Cake Ideas'), findsOneWidget);
    expect(find.text('Movie List'), findsNothing);
  });
}
