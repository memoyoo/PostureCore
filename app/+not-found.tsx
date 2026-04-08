import { Stack, Link } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Font, Spacing } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <View style={styles.container}>
        <Text style={styles.title}>Page not found</Text>
        <Link href="/" style={styles.link}>
          Go back home
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bg,
    padding: Spacing.lg,
  },
  title: {
    color: Colors.text,
    fontSize: Font.size.xl,
    fontWeight: Font.weight.bold,
  },
  link: {
    color: Colors.accent,
    fontSize: Font.size.md,
    marginTop: Spacing.md,
  },
});
