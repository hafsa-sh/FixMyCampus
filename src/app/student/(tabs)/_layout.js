import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function TabIcon({ name, color, focused }) {
  return (
    <View
      style={[
        styles.iconBox,
        {
          backgroundColor: focused
            ? "#365762"
            : "#1E3D48",
        },
      ]}
    >
      <SymbolView
        name={name}
        size={24}
        tintColor={color}
      />
    </View>
  );
}

export default function StudentTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarInactiveTintColor: "#CBD5E1",

        tabBarStyle: [
          styles.tabBar,
          {
            height: 70 + insets.bottom,
            paddingBottom: insets.bottom + 8,
          },
        ],

        tabBarLabelStyle: styles.label,

        tabBarIconStyle: {
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarActiveTintColor: "#5EEAD4",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={{
                ios: "house",
                android: "home",
                web: "home",
              }}
              color="#5EEAD4"
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="report"
        options={{
          title: "Report",
          tabBarActiveTintColor: "#60A5FA",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={{
                ios: "plus.circle",
                android: "add_circle",
                web: "add_circle",
              }}
              color="#60A5FA"
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="existing"
        options={{
          title: "Existing",
          tabBarActiveTintColor: "#C4B5FD",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={{
                ios: "magnifyingglass",
                android: "search",
                web: "search",
              }}
              color="#C4B5FD"
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="complaints"
        options={{
          title: "My Issues",
          tabBarActiveTintColor: "#FDBA74",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={{
                ios: "list.clipboard",
                android: "assignment",
                web: "assignment",
              }}
              color="#FDBA74"
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarActiveTintColor: "#F9A8D4",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={{
                ios: "person.crop.circle",
                android: "account_circle",
                web: "account_circle",
              }}
              color="#F9A8D4"
              focused={focused}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#244B5A",

    borderTopColor: "#5EEAD4",
    borderTopWidth: 2,

    borderBottomColor: "#64748B",
    borderBottomWidth: 1,

    paddingTop: 8,
    elevation: 10,
  },

  label: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 5,
  },

  iconBox: {
    width: 48,
    height: 36,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
});