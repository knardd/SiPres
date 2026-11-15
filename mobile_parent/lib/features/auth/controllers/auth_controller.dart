import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:mobile_parent/core/config/app_config.dart';
import 'package:mobile_parent/core/network/api_client.dart';
import 'package:mobile_parent/core/services/fcm_service.dart';

class AuthController extends ChangeNotifier {
  bool _isLoading = false;
  bool get isLoading => _isLoading;

  String? _errorMessage;
  String? get errorMessage => _errorMessage;

  Future<void> login(String token, BuildContext context) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      // Verify token with backend
      final response = await ApiClient.dio.post('/parent/verify',
          options: Options(headers: {'X-Parent-Token': token}));
      if (response.statusCode == 200) {
        // Save token
        await AppConfig.setParentToken(token);
        // Register FCM token
        await FcmService.registerDeviceToken(token);
        // Navigate to home
        Navigator.of(context).pushReplacementNamed('/home');
      } else {
        _errorMessage = 'Token tidak valid (status ${response.statusCode})';
      }
    } catch (e) {
      _errorMessage = 'Gagal terhubung ke server: $e';
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> logout(BuildContext context) async {
    await AppConfig.clearParentToken();
    Navigator.of(context).pushNamedAndRemoveUntil('/', (route) => false);
  }
}
