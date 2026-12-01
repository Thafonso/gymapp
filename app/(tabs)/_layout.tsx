import { Tabs } from 'expo-router';
import { Platform, StyleSheet } from 'react-native';

import {
  DumbbellIcon,
  HomeIcon,
  ProfileIcon,
  RecoveryIcon,
  TrendIcon,
  type TabIconProps,
} from '@/components/icons/TabIcons';
import { palette, spacing, typography } from '@/theme';

type IconComponent = (props: TabIconProps) => React.ReactElement;

/** Cinco areas definidas em CLAUDE.md secao 5. */
const tabs: { name: string; title: string; Icon: IconComponent }[] = [
  { name: 'index', title: 'Home', Icon: HomeIcon },
  { name: 'treino', title: 'Treino', Icon: DumbbellIcon },
  { name: 'evolucao', title: 'Evolução', Icon: TrendIcon },
  { name: 'recuperacao', title: 'Recuperação', Icon: RecoveryIcon },
  { name: 'perfil', title: 'Perfil', Icon: ProfileIcon },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textTertiary,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.label,
        tabBarItemStyle: styles.item,
        sceneStyle: { backgroundColor: palette.background },
      }}
    >
      {tabs.map(({ name, title, Icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, focused }) => (
              <Icon color={typeof color === 'string' ? color : palette.textTertiary} focused={focused} size={24} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: palette.surface,
    borderTopColor: palette.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    height: Platform.OS === 'ios' ? 88 : 68,
    paddingTop: spacing.sm,
  },
  item: {
    paddingVertical: spacing.xxs,
  },
  label: {
    ...typography.caption,
    fontSize: 10,
    letterSpacing: 0.2,
  },
});
