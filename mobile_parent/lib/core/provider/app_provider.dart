import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:mobile_parent/features/auth/controllers/auth_controller.dart';
import 'package:mobile_parent/features/timeline/controllers/timeline_controller.dart';

class AppProvider extends StatelessWidget {
  final Widget child;
  const AppProvider({Key? key, required this.child}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthController()),
        ChangeNotifierProvider(create: (_) => TimelineController()),
      ],
      child: child,
    );
  }
}
