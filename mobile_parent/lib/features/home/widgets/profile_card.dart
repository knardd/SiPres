import 'package:flutter/material.dart';
import 'package:mobile_parent/core/config/app_config.dart';

class ProfileCard extends StatelessWidget {
  final Map<String, dynamic> profile;

  const ProfileCard(this.profile, {Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final name = profile['name'] ?? 'Nama Anak';
    final className = profile['class'] ?? '-';
    final avatarUrl = profile['avatarUrl'];
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Row(
          children: [
            if (avatarUrl != null)
              CircleAvatar(
                backgroundImage: NetworkImage(avatarUrl),
                radius: 32,
              )
            else
              const CircleAvatar(radius: 32, child: Icon(Icons.person)),
            const SizedBox(width: 16),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(name, style: Theme.of(context).textTheme.titleLarge),
                Text('Kelas: $className'),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
