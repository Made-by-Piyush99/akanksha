import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/router/app_router.dart';
import 'core/theme/app_theme.dart';
import 'features/birthday/presentation/controllers/birthday_controller.dart';

class BirthdaySurpriseApp extends ConsumerWidget {
  const BirthdaySurpriseApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final seedHex = ref.watch(
      birthdayControllerProvider.select(
        (asyncVal) => asyncVal.valueOrNull?.primaryColorHex,
      ),
    );
    final seedColor = AppTheme.parseHexColor(seedHex);

    return MaterialApp.router(
      title: 'Birthday Surprise',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light(seedColor: seedColor),
      darkTheme: AppTheme.dark(seedColor: seedColor),
      themeMode: ThemeMode.system,
      routerConfig: appRouter,
    );
  }
}
