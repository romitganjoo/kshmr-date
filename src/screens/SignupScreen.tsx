import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { Formik } from 'formik';
import { useAuthContext } from '@contexts/AuthContext';
import { Button } from '@components/Button';
import { Input } from '@components/Input';
import { signupSchema } from '@utils/validation';
import { COLORS, SIZES } from '@constants/theme';

export const SignupScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { signup } = useAuthContext();
  const [loading, setLoading] = useState(false);

  const handleSignup = async (values: any) => {
    setLoading(true);
    try {
      await signup(values);
    } catch (error: any) {
      Alert.alert('Signup Failed', error.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join the Kashmiri Pandit community</Text>

          <Formik
            initialValues={{
              email: '',
              password: '',
              firstName: '',
              lastName: '',
              dateOfBirth: '',
              gender: 'male',
            }}
            validationSchema={signupSchema}
            onSubmit={handleSignup}>
            {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
              <View style={styles.form}>
                <Input
                  label="First Name"
                  placeholder="Enter your first name"
                  icon="person-outline"
                  value={values.firstName}
                  onChangeText={handleChange('firstName')}
                  onBlur={handleBlur('firstName')}
                  error={touched.firstName && errors.firstName ? errors.firstName : undefined}
                />

                <Input
                  label="Last Name"
                  placeholder="Enter your last name"
                  icon="person-outline"
                  value={values.lastName}
                  onChangeText={handleChange('lastName')}
                  onBlur={handleBlur('lastName')}
                  error={touched.lastName && errors.lastName ? errors.lastName : undefined}
                />

                <Input
                  label="Email"
                  placeholder="Enter your email"
                  icon="mail-outline"
                  value={values.email}
                  onChangeText={handleChange('email')}
                  onBlur={handleBlur('email')}
                  error={touched.email && errors.email ? errors.email : undefined}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <Input
                  label="Password"
                  placeholder="Enter your password"
                  icon="lock-closed-outline"
                  value={values.password}
                  onChangeText={handleChange('password')}
                  onBlur={handleBlur('password')}
                  error={touched.password && errors.password ? errors.password : undefined}
                  secureTextEntry
                />

                <Input
                  label="Date of Birth (YYYY-MM-DD)"
                  placeholder="1995-01-01"
                  icon="calendar-outline"
                  value={values.dateOfBirth}
                  onChangeText={handleChange('dateOfBirth')}
                  onBlur={handleBlur('dateOfBirth')}
                  error={touched.dateOfBirth && errors.dateOfBirth ? errors.dateOfBirth : undefined}
                />

                <Button
                  title="Create Account"
                  onPress={handleSubmit as any}
                  loading={loading}
                  style={styles.button}
                />

                <Button
                  title="Already have an account? Sign In"
                  onPress={() => navigation.goBack()}
                  variant="outline"
                  style={styles.button}
                />
              </View>
            )}
          </Formik>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: SIZES.padding * 2,
    justifyContent: 'center',
  },
  title: {
    fontSize: SIZES.h1,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.base,
  },
  subtitle: {
    fontSize: SIZES.medium,
    color: COLORS.textSecondary,
    marginBottom: SIZES.padding * 2,
  },
  form: {
    width: '100%',
  },
  button: {
    marginTop: SIZES.padding,
  },
});
