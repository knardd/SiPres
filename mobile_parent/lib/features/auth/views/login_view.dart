import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:mobile_parent/features/auth/controllers/auth_controller.dart';
import 'package:flutter/foundation.dart'; // for kReleaseMode

class LoginView extends StatelessWidget {
  const LoginView({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final TextEditingController tokenController = TextEditingController();
    final auth = Provider.of<AuthController>(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Login Parent'),
        actions: [
          if (!kReleaseMode)
            IconButton(
              icon: const Icon(Icons.settings),
              onPressed: () {
                // Debug‑only: could open a hidden dev screen later
              },
            ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            TextField(
              controller: tokenController,
              decoration: const InputDecoration(
                labelText: 'Parent Token',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 16),
            if (auth.errorMessage != null)
              Text(
                auth.errorMessage!,
                style: const TextStyle(color: Colors.red),
              ),
            const SizedBox(height: 8),
            ElevatedButton(
              onPressed: auth.isLoading
                  ? null
                  : () async {
                      final token = tokenController.text.trim();
                      if (token.isNotEmpty) {
                        await auth.login(token, context);
                      }
                    },
              child: auth.isLoading
                  ? const CircularProgressIndicator(color: Colors.white)
                  : const Text('Login'),
            ),
          ],
        ),
      ),
    );
  }
}
