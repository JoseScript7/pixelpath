import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import { View, StyleSheet } from 'react-native';
import { colors, typography, borderRadius, shadows } from '../theme/theme';

import HomeScreen from '../screens/HomeScreen';
import UploadScreen from '../screens/UploadScreen';
import AnalysisScreen from '../screens/AnalysisScreen';
import DeClutterScreen from '../screens/DeClutterScreen';
import StyleSelectionScreen from '../screens/StyleSelectionScreen';
import CanvasEditorScreen from '../screens/CanvasEditorScreen';
import ExportScreen from '../screens/ExportScreen';
import CatalogScreen from '../screens/CatalogScreen';
import InspirationScreen from '../screens/InspirationScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AuthScreen from '../screens/AuthScreen';
import CheckoutScreen from '../screens/CheckoutScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'rgba(252, 249, 243, 0.95)',
          borderTopWidth: 0,
          paddingBottom: 8,
          paddingTop: 8,
          height: 65,
          position: 'absolute',
          ...shadows.soft,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          ...typography.small,
          fontWeight: '600',
          marginTop: 2,
          textTransform: 'uppercase',
          letterSpacing: 0.5,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="home-filled" size={26} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="StudioTab"
        component={CatalogScreen}
        options={{
          tabBarLabel: 'Studio',
          tabBarIcon: ({ color, focused }) => (
            <View
              style={[
                styles.studioIcon,
                focused && styles.studioIconActive,
              ]}
            >
              <MaterialIcons
                name="edit-square"
                size={22}
                color={focused ? colors.onPrimary : color}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="InspirationTab"
        component={InspirationScreen}
        options={{
          tabBarLabel: 'Inspiration',
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="auto-awesome" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="person" size={26} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  studioIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  studioIconActive: {
    backgroundColor: colors.primary,
  },
});

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="Auth" component={AuthScreen} />
        <Stack.Screen name="Main" component={HomeTabs} />
        <Stack.Screen
          name="Upload"
          component={UploadScreen}
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="Analysis" component={AnalysisScreen} />
        <Stack.Screen name="DeClutter" component={DeClutterScreen} />
        <Stack.Screen name="StyleSelection" component={StyleSelectionScreen} />
        <Stack.Screen
          name="CanvasEditor"
          component={CanvasEditorScreen}
          options={{ animation: 'fade' }}
        />
        <Stack.Screen name="Export" component={ExportScreen} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
