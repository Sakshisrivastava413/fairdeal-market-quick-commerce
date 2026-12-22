import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getUsers } from "@fairdeal/shared";
import { AskButton } from "../../components/ask-button";
import { OrderHistory } from "../../components/profile/order-history";
import { ProfileHeader } from "../../components/profile/profile-header";
import { profileStyles as s } from "../../components/profile/styles";
import { ResetDemo } from "../../components/profile/reset-demo";
import { ShopperSwitcher } from "../../components/profile/shopper-switcher";
import { shopActions, useCurrentUser, useHydrated, useOrderHistory, usePersona } from "../../lib/hooks";
import { colors } from "../../lib/theme";

/** Screen composition only: reads the store and passes data and actions to the sections. */
export default function ProfileScreen() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const persona = usePersona();
  const history = useOrderHistory();

  if (!hydrated) {
    return (
      <SafeAreaView style={styles.center} edges={["top"]}>
        <ActivityIndicator color={colors.brand} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <ProfileHeader user={user} persona={persona} />
        <ShopperSwitcher users={getUsers()} currentUserId={user.id} onSwitch={(id) => shopActions().switchUser(id)} />
        <OrderHistory orders={history.slice(0, 10)} />
        <ResetDemo onReset={() => shopActions().resetDemo()} />
      </ScrollView>
      <AskButton />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.canvas },
});
