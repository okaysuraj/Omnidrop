import { Text, TextInput, Pressable } from '@/components/ui';
import { useAppTheme, useThemedStyles } from '@/providers/theme-provider';
import {
  Badge,
  Button,
  Card,
  Header,
} from '@/components/ui';
import { Shadows, type AppColors } from '@/constants/theme';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RateOrderScreen() {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { orderId } = useLocalSearchParams();
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    "Delivery speed",
    "Careful packaging",
  ]);
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const ratingLabels = [
    "Disappointing",
    "Could be better",
    "Good",
    "Great",
    "Loved it",
  ];
  const tags = [
    "Delivery speed",
    "Careful packaging",
    "Temperature",
    "Freshness",
    "Friendly delivery",
    "Order accuracy",
  ];

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async () => {
    if (!orderId) {
      Alert.alert('Notice', 'Telemetry recorded locally. Missing order identifier.');
      router.push('/(customer)/home');
      return;
    }
    setSubmitting(true);
    try {
      await api.reviews.create({
        orderId: orderId as string,
        storeRating: rating,
        riderRating: rating,
        comment: `${selectedTags.join(', ')}${comments ? ` - ${comments}` : ''}`,
      });
      Alert.alert("Thank you for your feedback", "Your review has been shared.", [
        { text: "Back to Discover", onPress: () => router.push('/(customer)/home') },
      ]);
    } catch (err) {
      Alert.alert(
        'Review Error',
        getErrorMessage(err) || getErrorMessage(err) || 'Could not record review.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SafeAreaView style={styles.container} edges={['top']}>

        <Header
          title="How was your order?"
          subtitle="A little feedback goes a long way"
          onBack={() => router.back()}
          rightAction={<Badge label="Feedback" variant="yellow" />}
        />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Order Context Card */}
          <Card style={{ marginBottom: 16, padding: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={styles.contextImageContainer}>
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300',
                  }}
                  style={styles.contextImage}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.contextLabel}>Your delivery</Text>
                <Text style={styles.contextTitle} numberOfLines={1}>
                  Your neighborhood order
                </Text>
                <Text style={styles.contextSubtitle}>Thank you for shopping local</Text>
              </View>
            </View>
          </Card>

          {/* Rating Section */}
          <Card style={{ alignItems: 'center', marginBottom: 16, padding: 18 }}>
            <Text style={styles.ratingTitle}>How did we do?</Text>
            <Text style={styles.ratingSubtitle}>Think about your items, packaging, and delivery</Text>

            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  onPress={() => setRating(star)}
                  activeOpacity={0.7}
                  style={[styles.starButton, star <= rating && styles.starButtonActive]}
                >
                  <MaterialIcons
                    name={star <= rating ? 'star' : 'star-border'}
                    size={28}
                    color={star <= rating ? colors.text : colors.tertiaryText}
                  />
                </Pressable>
              ))}
            </View>

            {rating > 0 ? (
              <View style={styles.ratingLabelContainer}>
                <Text style={styles.ratingLabelText}>{ratingLabels[rating - 1]}</Text>
              </View>
            ) : (
              <Text style={styles.placeholderPrompt}>Tap a star to rate</Text>
            )}
          </Card>

          {/* Tags Section */}
          <Card style={{ marginBottom: 16, padding: 16 }}>
            <Text style={styles.sectionTitle}>What stood out?</Text>
            <Text style={styles.sectionSubtitle}>Choose what made a difference</Text>

            <View style={styles.tagsContainer}>
              {tags.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <Pressable
                    key={tag}
                    style={[styles.tagBtn, isSelected && styles.tagBtnSelected]}
                    onPress={() => handleTagToggle(tag)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.tagBtnText, isSelected && styles.tagBtnTextSelected]}>
                      {tag}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          {/* Comments Section */}
          <Card style={{ marginBottom: 20, padding: 16 }}>
            <Text style={styles.sectionTitle}>Anything else?</Text>
            <Text style={styles.sectionSubtitle}>We’d love to hear about your experience</Text>

            <TextInput
              style={styles.textInput}
              placeholder="Tell us a little more…"
              placeholderTextColor={colors.tertiaryText}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={comments}
              onChangeText={setComments}
            />
          </Card>

          {/* Submit Action */}
          <Button
            title={submitting ? 'Sending…' : 'Share feedback'}
            variant="green"
            disabled={rating === 0 || submitting}
            loading={submitting}
            onPress={handleSubmit}
            size="lg"
            fullWidth
          />
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  contextImageContainer: { borderRadius: 27,
    width: 54,
    height: 54,
    borderWidth: 0.5,
    borderColor: colors.separator,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  contextImage: {
    width: '100%',
    height: '100%',
  },
  contextLabel: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.secondaryText,
    letterSpacing: 0,
    marginBottom: 2,
  },
  contextTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  contextSubtitle: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.secondaryText,
    marginTop: 2,
  },
  ratingTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: 0,
  },
  ratingSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.secondaryText,
    marginTop: 2,
    marginBottom: 14,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  starButton: { borderRadius: 24,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: colors.separator,
    backgroundColor: colors.surface,
    ...Shadows.sm,
  },
  starButtonActive: {
    backgroundColor: colors.accentSoft,
  },
  ratingLabelContainer: { borderRadius: 18,
    backgroundColor: colors.text,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 0.5,
    borderColor: colors.separator,
  },
  ratingLabelText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accentSoft,
    letterSpacing: 0,
  },
  placeholderPrompt: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.tertiaryText,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: 0,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.secondaryText,
    marginTop: 2,
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagBtn: { borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 0.5,
    borderColor: colors.separator,
    backgroundColor: colors.surface,
    ...Shadows.sm,
  },
  tagBtnSelected: {
    backgroundColor: colors.accentSoft,
  },
  tagBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  tagBtnTextSelected: {
    color: colors.text,
    fontWeight: '600',
  },
  textInput: { borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 0.5,
    borderColor: colors.separator,
    padding: 12,
    fontSize: 14,
    color: colors.text,
    minHeight: 80,
  },
});
