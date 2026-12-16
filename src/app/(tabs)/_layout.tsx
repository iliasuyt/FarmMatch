import { Tabs } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { type ColorValue, StyleSheet, View } from 'react-native';

import AppHeader from '../../components/AppHeader';
import { colors, radius } from '../../constants/theme';

type TabIconProps = {
  name: SymbolViewProps['name'];
  color: ColorValue;
  focused: boolean;
};

function TabIcon({ name, color, focused }: TabIconProps) {
  return (
    <View
      style={[styles.icon, focused && styles.activeIcon]}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <SymbolView name={name} tintColor={color} size={21} />
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        header: () => <AppHeader />,
        sceneStyle: styles.scene,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.secondaryText,
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: styles.label,
        tabBarStyle: styles.bar,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Ontdek',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={{ android: 'search', ios: 'magnifyingglass' }} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: 'Matches',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={{ android: 'favorite', ios: 'heart' }} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="my-animals"
        options={{
          title: 'Mijn dieren',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={{ android: 'agriculture', ios: 'house' }} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profiel',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={{ android: 'person', ios: 'person' }} color={color} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  scene: {
    backgroundColor: colors.background,
  },
  bar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
  icon: {
    width: 38,
    height: 28,
    borderRadius: radius.small,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIcon: {
    backgroundColor: colors.accent,
  },
});
