import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:mobile_parent/core/network/api_client.dart';
import 'package:intl/intl.dart';

class TimelineController extends ChangeNotifier {
  DateTime _selectedMonth = DateTime.now();
  List<dynamic> _days = [];
  bool _isLoading = false;
  String? _error;

  DateTime get selectedMonth => _selectedMonth;
  List<dynamic> get days => _days;
  bool get isLoading => _isLoading;
  String? get error => _error;

  Future<void> loadMonth(DateTime month) async {
    _selectedMonth = month;
    _isLoading = true;
    _error = null;
    notifyListeners();
    try {
      final String monthStr = DateFormat('yyyy-MM').format(month);
      final response = await ApiClient.dio.get('/timeline', queryParameters: {'month': monthStr});
      if (response.statusCode == 200) {
        _days = response.data['days'] ?? [];
      } else {
        _error = 'Gagal load timeline (status ${response.statusCode})';
      }
    } catch (e) {
      _error = 'Exception: $e';
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}
