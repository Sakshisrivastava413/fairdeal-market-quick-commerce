import { useRef, useState, type ComponentRef } from "react";
import { View, Text, Pressable, ScrollView, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useChat, type UiMessage } from "../assistant/chat-provider";
import { ChatPartView } from "../assistant/chat-parts";
import { useHomeLayout } from "../lib/hooks";
import { colors, radii, base } from "../lib/theme";

/**
 * The shopping assistant, presented as a modal. Any link in the chat closes it
 * first, then opens the destination, so the shopper lands on the new screen.
 */
export default function AssistantScreen() {
  const { conversation, send, confirmFromCard } = useChat();
  const layout = useHomeLayout();
  const [draft, setDraft] = useState("");
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const lastAssistant = conversation.messages.map((m) => m.role).lastIndexOf("assistant");

  const close = () => router.back();
  const navigateFromChat = (href: string) => {
    router.dismissAll();
    router.navigate(href as never);
  };

  const submit = () => {
    if (!draft.trim() || conversation.pending) return;
    void send(draft);
    setDraft("");
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Ionicons name="sparkles" size={20} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Fairdeal Assistant</Text>
          <Text style={base.subtle}>
            {conversation.mode === "demo" ? "Demo mode: rule-based, no API key set" : "Search, add to cart and check out by chat"}
          </Text>
        </View>
        <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close assistant" hitSlop={10}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          ref={scroller}
          style={{ flex: 1 }}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}
        >
          {conversation.messages.length === 0 && (
            <View style={{ gap: 8 }}>
              <Text style={styles.hello}>{layout.greeting.split(",")[0]}! What can I get you?</Text>
              <Text style={base.muted}>Ask in your own words. I can find products, fill your cart and place the order.</Text>
              <View style={styles.suggestions}>
                {layout.assistantSuggestions.map((s) => (
                  <Pressable key={s} onPress={() => void send(s)} accessibilityRole="button" style={styles.suggestion}>
                    <Text style={styles.suggestionText}>{s}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
          {conversation.messages.map((m, i) => (
            <MessageView key={m.id} message={m} latest={i === lastAssistant} onNavigate={navigateFromChat} onConfirm={confirmFromCard} />
          ))}
          {conversation.pending && (
            <View style={styles.typing} accessibilityLabel="Assistant is typing">
              <Text style={base.muted}>Typing…</Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={submit}
            placeholder={'Try "I want to order Coke"'}
            placeholderTextColor={colors.inkSubtle}
            accessibilityLabel="Message the assistant"
            returnKeyType="send"
            blurOnSubmit={false}
            style={styles.input}
          />
          <Pressable
            onPress={submit}
            disabled={!draft.trim() || conversation.pending}
            accessibilityRole="button"
            accessibilityLabel="Send"
            style={[styles.send, (!draft.trim() || conversation.pending) && { backgroundColor: colors.line }]}
          >
            <Ionicons name="arrow-up" size={20} color="#fff" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function MessageView({
  message,
  latest,
  onNavigate,
  onConfirm: _onConfirm,
}: {
  message: UiMessage;
  latest: boolean;
  onNavigate: (href: string) => void;
  onConfirm: (fingerprint: string) => void;
}) {
  if (message.role === "user") {
    return (
      <View style={styles.userRow}>
        <Text style={styles.userBubble}>{message.text}</Text>
      </View>
    );
  }
  return (
    <View style={{ gap: 10 }}>
      <View style={[styles.botBubble, message.error && styles.errorBubble]}>
        {message.text.split(/\n{2,}/).map((p, i) => (
          <Text key={i} style={[styles.botText, message.error && { color: colors.danger }]}>
            {p}
          </Text>
        ))}
      </View>
      {message.parts?.map((part, i) => (
        <ChatPartView key={i} part={part} latest={latest} onNavigate={onNavigate} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.line },
  badge: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.calm, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 16, fontWeight: "800", color: colors.ink },
  messages: { padding: 16, gap: 14, paddingBottom: 24 },
  hello: { fontSize: 20, fontWeight: "800", color: colors.ink },
  suggestions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  suggestion: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  suggestionText: { fontSize: 14, fontWeight: "600", color: colors.ink },
  userRow: { flexDirection: "row", justifyContent: "flex-end" },
  userBubble: { maxWidth: "85%", color: "#fff", backgroundColor: colors.brand, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, borderBottomRightRadius: 6, fontSize: 15, overflow: "hidden" },
  botBubble: { maxWidth: "92%", backgroundColor: colors.surface, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, borderBottomLeftRadius: 6, gap: 6 },
  errorBubble: { backgroundColor: "#FBE9E7" },
  botText: { fontSize: 15, lineHeight: 21, color: colors.ink },
  typing: { alignSelf: "flex-start", backgroundColor: colors.surface, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: 8, padding: 12, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line },
  input: { flex: 1, maxHeight: 120, minHeight: 44, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.canvas, fontSize: 15, color: colors.ink },
  send: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
});
