import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:mobile_parent/features/auth/controllers/auth_controller.dart';

class SettingsView extends StatelessWidget {
  const SettingsView({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthController>(context, listen: false);
    return Scaffold(
      appBar: AppBar(
        title: const Text('Pengaturan'),
      ),
      body: Center(
        child: ElevatedButton(
          onPressed: () async {
            await auth.logout(context);
          },
          child: const Text('Logout'),
        ),
      ),
    );
  }
}
