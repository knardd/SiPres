import 'package:shared_preferences/shared_preferences.dart';

class AppConfig {
  static const String defaultBaseUrl = 'http://10.0.2.2:3000/api/v1';

  static Future<String> getBaseUrl() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('baseUrl') ?? defaultBaseUrl;
  }

  static Future<void> setBaseUrl(String url) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('baseUrl', url);
  }

  static Future<String?> getParentToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('parentToken');
  }

  static Future<void> setParentToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('parentToken', token);
  }

  static Future<void> clearParentToken() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('parentToken');
  }
}
