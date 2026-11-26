import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { BookOpen, Camera, Compass, Home, User } from 'lucide-react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MobileNutritionProvider } from './src/context/MobileNutritionContext';
import { DiaryScreen, ProfileScreen } from './src/screens/DiaryProfileScreens';
import { ExploreScreen } from './src/screens/ExploreScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ScannerScreen } from './src/screens/ScannerScreen';
import { COLORS, rs } from './src/theme/tokens';

const Tab = createBottomTabNavigator();

function Tabs() {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: '#18181B',
          borderTopColor: 'rgba(255,255,255,0.08)',
          height: 62 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 8,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
        },
        tabBarLabelStyle: {
          fontSize: rs(10),
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color }: { color: string }) => <Home size={21} color={color} />,
        }}
      />
      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          tabBarIcon: ({ color }: { color: string }) => <Compass size={21} color={color} />,
        }}
      />
      <Tab.Screen
        name="Scan"
        component={ScannerScreen}
        options={{
          tabBarLabel: 'Scan',
          tabBarIcon: () => (
            <View style={styles.scanFab}>
              <Camera size={22} color="#FFFFFF" />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Diary"
        component={DiaryScreen}
        options={{
          tabBarIcon: ({ color }: { color: string }) => <BookOpen size={21} color={color} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color }: { color: string }) => <User size={21} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MobileNutritionProvider>
        <NavigationContainer>
          <Tabs />
        </NavigationContainer>
      </MobileNutritionProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  scanFab: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FF6A3D',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -16,
    elevation: 8,
    borderWidth: 3,
    borderColor: '#18181B',
    shadowColor: '#FF6A3D',
    shadowOpacity: 0.45,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});
