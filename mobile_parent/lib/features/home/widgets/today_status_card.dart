import 'package:flutter/material.dart';
import 'package:mobile_parent/core/config/app_config.dart';

class TodayStatusCard extends StatelessWidget {
  final Map<String, dynamic> status;

  const TodayStatusCard(this.status, {Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final String attendance = status['attendance'] ?? 'Tidak ada data';
    final String time = status['time'] ?? '';
    final Color bgColor = _colorForStatus(attendance);
    return Card(
      color: bgColor.withOpacity(0.1),
      child: ListTile(
        leading: Icon(Icons.check_circle, color: bgColor),
        title: Text('Kehadiran hari ini'),
        subtitle: Text('$attendance $time'),
      ),
    );
  }

  Color _colorForStatus(String status) {
    switch (status.toLowerCase()) {
      case 'hadir':
        return const Color(0xFF16A34A); // green
      case 'izin':
        return const Color(0xFF0284C7); // blue
      case 'sakit':
        return const Color(0xFFDC2626); // red
      case 'telat':
        return const Color(0xFFD97706); // orange
      default:
        return Colors.grey;
    }
  }
}
