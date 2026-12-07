import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import { SplashScreen } from '../screens/SplashScreen';
import { LanguageSelectionScreen } from '../screens/LanguageSelectionScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RoleSelectionScreen } from '../screens/RoleSelectionScreen';
import { TeacherRegistrationScreen } from '../screens/TeacherRegistrationScreen';
import { HealthcareRegistrationScreen } from '../screens/HealthcareRegistrationScreen';
import { StudentRegistrationScreen } from '../screens/StudentRegistrationScreen';
import { PeriodDurationScreen } from '../screens/preinfo/PeriodDurationScreen';
import { CycleLengthScreen } from '../screens/preinfo/CycleLengthScreen';
import { LastPeriodDateScreen } from '../screens/preinfo/LastPeriodDateScreen';
import { PreInfoCompleteScreen } from '../screens/preinfo/PreInfoCompleteScreen';
import { RoleHomeStubScreen } from '../screens/stubs/RoleHomeStubScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen
          name="LanguageSelection"
          component={LanguageSelectionScreen}
        />
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
        <Stack.Screen
          name="TeacherRegistration"
          component={TeacherRegistrationScreen}
        />
        <Stack.Screen
          name="HealthcareRegistration"
          component={HealthcareRegistrationScreen}
        />
        <Stack.Screen
          name="StudentRegistration"
          component={StudentRegistrationScreen}
        />
        <Stack.Screen
          name="StudentPreInfoDuration"
          component={PeriodDurationScreen}
        />
        <Stack.Screen
          name="StudentPreInfoCycleLength"
          component={CycleLengthScreen}
        />
        <Stack.Screen
          name="StudentPreInfoLastPeriod"
          component={LastPeriodDateScreen}
        />
        <Stack.Screen
          name="StudentPreInfoComplete"
          component={PreInfoCompleteScreen}
        />
        <Stack.Screen name="RoleHomeStub" component={RoleHomeStubScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
