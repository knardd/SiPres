import 'package:flutter/material.dart';
import 'package:mobile_parent/core/network/api_client.dart';
import 'package:mobile_parent/features/home/widgets/profile_card.dart';
import 'package:mobile_parent/features/home/widgets/today_status_card.dart';

class HomeView extends StatelessWidget {
  const HomeView({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Beranda'),
        actions: [
          IconButton(
            icon: const Icon(Icons.calendar_today),
            onPressed: () => Navigator.of(context).pushNamed('/timeline'),
          ),
          IconButton(
            icon: const Icon(Icons.settings),
            onPressed: () => Navigator.of(context).pushNamed('/settings'),
          ),
        ],
      ),
      body: FutureBuilder(
        future: _loadProfileAndStatus(),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}'));
          }
          final data = snapshot.data as Map<String, dynamic>;
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              ProfileCard(data['profile']),
              const SizedBox(height: 16),
              TodayStatusCard(data['todayStatus']),
            ],
          );
        },
      ),
    );
  }

  Future<Map<String, dynamic>> _loadProfileAndStatus() async {
    final dio = ApiClient.dio;
    final profileResp = await dio.get('/profile');
    final statusResp = await dio.get('/attendance/today');
    return {
      'profile': profileResp.data,
      'todayStatus': statusResp.data,
    };
  }
}
