import 'package:shared_preferences/shared_preferences.dart';

class Config {
  static const String _baseUrlKey = 'base_url';
  static const String _adminPinKey = 'admin_pin';
  static const String _deviceIdKey = 'android_id';

  // Default values
  static const String defaultBaseUrl = 'http://10.10.70.167:3000';
  static const String defaultAdminPin = '123456';

  final SharedPreferences _prefs;

  Config(this._prefs);

  // Base URL
  String get baseUrl => _prefs.getString(_baseUrlKey) ?? defaultBaseUrl;
  set baseUrl(String value) => _prefs.setString(_baseUrlKey, value);

  // Admin PIN
  String get adminPin => _prefs.getString(_adminPinKey) ?? defaultAdminPin;
  set adminPin(String value) => _prefs.setString(_adminPinKey, value);

  // Android ID (read‑only, set once)
  String? get androidId => _prefs.getString(_deviceIdKey);
  Future<void> setAndroidId(String id) async => await _prefs.setString(_deviceIdKey, id);
}
