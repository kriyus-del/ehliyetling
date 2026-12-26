import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { UpdateBanner } from './src/components/UpdateBanner';
import { AppProvider, useApp } from './src/context/AppContext';
import { AppDialogProvider } from './src/context/DialogContext';
import { MainTabParamList, RootStackParamList } from './src/navigation/types';
import { ExamRunnerScreen } from './src/screens/ExamRunnerScreen';
import { ExamScreen } from './src/screens/ExamScreen';
import { GuidesScreen } from './src/screens/GuidesScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LessonQuizScreen } from './src/screens/LessonQuizScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { SignsScreen } from './src/screens/SignsScreen';
import { SpeedRoundScreen } from './src/screens/SpeedRoundScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const MainTabs: React.FC = () => {
  const { theme } = useApp();
  const insets = useSafeAreaInsets();
  // Proper Android edge-to-edge spacing (Galaxy S24 Ultra gesture / 3-button nav bar)
  const bottomPad = Math.max(insets.bottom, Platform.OS === 'android' ? 16 : 10);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          borderTopWidth: 1.5,
          height: 60 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '800',
          marginTop: 2,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const map: Record<keyof MainTabParamList, [string, string]> = {
            Home: ['map', 'map-outline'],
            Signs: ['warning', 'warning-outline'],
            Exam: ['school', 'school-outline'],
            Guides: ['book', 'book-outline'],
            Profile: ['person', 'person-outline'],
          };
          const [on, off] = map[route.name];
          return <Ionicons name={(focused ? on : off) as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Öğren' }} />
      <Tab.Screen name="Signs" component={SignsScreen} options={{ title: 'Tabelalar' }} />
      <Tab.Screen name="Exam" component={ExamScreen} options={{ title: 'Deneme' }} />
      <Tab.Screen name="Guides" component={GuidesScreen} options={{ title: 'Rehber' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
    </Tab.Navigator>
  );
};

const RootNavigator: React.FC = () => {
  const { loaded, progress, theme } = useApp();

  if (!loaded) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const navTheme = theme.isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: theme.bg,
          card: theme.surface,
          text: theme.text,
          border: theme.border,
          primary: theme.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: theme.bg,
          card: theme.surface,
          text: theme.text,
          border: theme.border,
          primary: theme.primary,
        },
      };

  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      {!progress.onboardingDone ? (
        <OnboardingScreen />
      ) : (
        <NavigationContainer theme={navTheme}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen
              name="LessonQuiz"
              component={LessonQuizScreen}
              options={{ animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
              name="ExamRunner"
              component={ExamRunnerScreen}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen
              name="SpeedRound"
              component={SpeedRoundScreen}
              options={{ animation: 'slide_from_bottom' }}
            />
          </Stack.Navigator>
          <UpdateBanner />
        </NavigationContainer>
      )}
    </>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProvider>
          <AppDialogProvider>
            <RootNavigator />
          </AppDialogProvider>
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
