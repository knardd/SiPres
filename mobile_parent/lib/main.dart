import 'package:flutter/material.dart';
import 'package:mobile_parent/features/auth/views/login_view.dart';
import 'package:mobile_parent/core/provider/app_provider.dart';
import 'package:mobile_parent/features/home/views/home_view.dart';
import 'package:mobile_parent/features/timeline/views/timeline_view.dart';
import 'package:mobile_parent/features/settings/views/settings_view.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const MobileParentApp());
}

class MobileParentApp extends StatelessWidget {
  const MobileParentApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return AppProvider(
      child: MaterialApp(
        title: 'SiPres Parent',
        theme: ThemeData.light(),
        initialRoute: '/',
        routes: {
          '/': (context) => const LoginView(),
          '/home': (context) => const HomeView(),
          '/timeline': (context) => const TimelineView(),
          '/settings': (context) => const SettingsView(),
        },
      ),
    );
  }
}
