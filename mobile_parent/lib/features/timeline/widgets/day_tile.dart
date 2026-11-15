import 'package:flutter/material.dart';

class DayTile extends StatelessWidget {
  final Map<String, dynamic> dayData;

  const DayTile(this.dayData, {Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final date = dayData['date'] ?? '';
    final status = dayData['status'] ?? 'unknown';
    final color = _colorForStatus(status);
    return ListTile(
      leading: Icon(Icons.circle, color: color),
      title: Text(date),
      subtitle: Text(status),
    );
  }

  Color _colorForStatus(String status) {
    switch (status.toLowerCase()) {
      case 'hadir':
        return const Color(0xFF16A34A);
      case 'izin':
        return const Color(0xFF0284C7);
      case 'sakit':
        return const Color(0xFFDC2626);
      case 'telat':
        return const Color(0xFFD97706);
      default:
        return Colors.grey;
    }
  }
}
