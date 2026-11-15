import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:fluttertoast/fluttertoast.dart';
import 'package:sipres_gate_kiosk/core/config/config.dart';
import 'package:sipres_gate_kiosk/core/network/api_client.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Settings dialog accessed via hidden admin menu.
/// Allows editing Base URL and Admin PIN, testing connection, and exiting app.
class SettingsDialog extends StatefulWidget {
  const SettingsDialog({super.key});

  @override
  State<SettingsDialog> createState() => _SettingsDialogState();
}

class _SettingsDialogState extends State<SettingsDialog> {
  late final TextEditingController _urlController;
  late final TextEditingController _pinController;
  late Config _config;
  bool _initialized = false;

  @override
  void initState() {
    super.initState();
    _init();
  }

  Future<void> _init() async {
    final prefs = await SharedPreferences.getInstance();
    _config = Config(prefs);
    _urlController = TextEditingController(text: _config.baseUrl);
    _pinController = TextEditingController(text: _config.adminPin);
    if (mounted) {
      setState(() {
        _initialized = true;
      });
    }
  }

  @override
  void dispose() {
    if (_initialized) {
      _urlController.dispose();
      _pinController.dispose();
    }
    super.dispose();
  }

  Future<void> _save() async {
    _config.baseUrl = _urlController.text.trim();
    _config.adminPin = _pinController.text.trim();
    Fluttertoast.showToast(msg: 'Pengaturan disimpan');
    if (mounted) {
      Navigator.of(context).pop();
    }
  }

  Future<void> _testConnection() async {
    final api = ApiClient(_config);
    try {
      // Simple GET to base URL root; adjust according to backend.
      await api.dio.get('/');
      Fluttertoast.showToast(msg: 'Koneksi berhasil');
    } catch (e) {
      Fluttertoast.showToast(msg: 'Gagal koneksi: $e');
    }
  }

  void _exitApp() {
    SystemNavigator.pop();
  }

  @override
  Widget build(BuildContext context) {
    // If init not yet completed, show a loader.
    if (!_initialized) {
      return const Center(child: CircularProgressIndicator());
    }
    return AlertDialog(
      title: const Text('Pengaturan Admin'),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: _urlController,
              decoration: const InputDecoration(
                labelText: 'Base URL',
                hintText: 'http://10.10.70.167:3000',
              ),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _pinController,
              maxLength: 6,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                labelText: 'Admin PIN',
                hintText: '6 digit numeric',
              ),
            ),
            const SizedBox(height: 12),
            ElevatedButton.icon(
              onPressed: _testConnection,
              icon: const Icon(Icons.wifi),
              label: const Text('Tes Koneksi'),
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: _exitApp,
          child: const Text('Keluar Aplikasi'),
        ),
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Batal'),
        ),
        ElevatedButton(
          onPressed: _save,
          child: const Text('Simpan'),
        ),
      ],
    );
  }
}
