import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import App from '../App';
import i18n from '../src/i18n';
import { useAppStore } from '../src/store/useAppStore';
import { usePreInfoStore } from '../src/store/usePreInfoStore';
import { useClinicalStore } from '../src/store/useClinicalStore';

async function navigateToRoleSelection(
  getByText: (text: string) => unknown,
  getByTestId: (id: string) => any,
) {
  await fireEvent.press(getByTestId('splash-container'));
  await waitFor(() => expect(getByText('Choose your language')).toBeTruthy());

  await fireEvent.press(getByTestId('language-continue-btn'));
  await waitFor(() => expect(getByText('Welcome to SakhiCare')).toBeTruthy());

  await fireEvent.press(getByTestId('welcome-register-btn'));
  await waitFor(() => expect(getByText('Who are you?')).toBeTruthy());
}

describe('SakhiCare Full 30-Screen Frontend Flows', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await act(async () => {
      await i18n.changeLanguage('en');
      useAppStore.setState({
        language: 'en',
        languageHydrated: false,
        isOffline: true,
        selectedRegisterRole: 'teacher',
        activeUser: null,
      });
      usePreInfoStore.getState().resetPreInfo();
      useClinicalStore.getState().resetWizardDraft();
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('routes Teacher Registration through Pending Approval gate into Teacher Dashboard and 4-step Add Student + Risk + Follow-up', async () => {
    const { getByText, getByTestId } = await render(<App />);

    await navigateToRoleSelection(getByText, getByTestId);
    await fireEvent.press(getByTestId('role-option-teacher'));
    await fireEvent.press(getByTestId('role-continue-btn'));

    await waitFor(() => expect(getByText('Teacher Registration')).toBeTruthy());
    await fireEvent.press(getByTestId('teacher-reg-demo-btn'));
    await fireEvent.press(getByTestId('teacher-reg-submit-btn'));

    // Admin Approval Gate
    await waitFor(() =>
      expect(getByText('Pending Admin Approval')).toBeTruthy(),
    );
    await fireEvent.press(getByTestId('pending-demo-preview-btn'));

    // Screen 9: Teacher Dashboard
    await waitFor(() =>
      expect(getByText('Good morning, Priya Deshmukh')).toBeTruthy(),
    );

    // Screens 11-14: Add Student 4-Step Wizard
    await fireEvent.press(getByTestId('teacher-add-student-btn'));
    await waitFor(() => expect(getByText('Student name')).toBeTruthy());
    await fireEvent.changeText(
      getByTestId('wizard-student-name'),
      'Kiran Deshmukh',
    );
    await fireEvent.press(getByTestId('add-student-info-next'));

    await waitFor(() =>
      expect(getByText('Last menstrual period date')).toBeTruthy(),
    );
    await fireEvent.press(getByTestId('add-student-menstrual-next'));

    await waitFor(() =>
      expect(getByText('Hemoglobin (g/dL), optional')).toBeTruthy(),
    );
    await fireEvent.press(getByTestId('add-student-health-next'));

    await waitFor(() => expect(getByText('Dietary habit')).toBeTruthy());
    await fireEvent.press(getByTestId('add-student-save-btn'));

    // Screen 15 -> 17 -> 18 -> 19
    await waitFor(() => expect(getByText('Health Record')).toBeTruthy());
    expect(getByText('Kiran Deshmukh')).toBeTruthy();

    await fireEvent.press(getByTestId('record-run-risk-btn'));
    await waitFor(() =>
      expect(getByText('Anemia Risk Assessment')).toBeTruthy(),
    );
    expect(
      getByText('Screening support only. This is not a medical diagnosis.'),
    ).toBeTruthy();

    await fireEvent.press(getByTestId('risk-view-recommendations-btn'));
    await waitFor(() => expect(getByText('Recommendations')).toBeTruthy());

    await fireEvent.press(getByTestId('recommendations-add-followup-btn'));
    await waitFor(() =>
      expect(getByText('Follow-up Management')).toBeTruthy(),
    );
  });

  it('routes Healthcare Registration through Pending Approval into Healthcare Dashboard and High-Risk queue', async () => {
    const { getByText, getByTestId } = await render(<App />);

    await navigateToRoleSelection(getByText, getByTestId);
    await fireEvent.press(getByTestId('role-option-healthcare_worker'));
    await fireEvent.press(getByTestId('role-continue-btn'));

    await waitFor(() =>
      expect(getByText('Healthcare Worker Registration')).toBeTruthy(),
    );
    await fireEvent.press(getByTestId('healthcare-reg-demo-btn'));
    await fireEvent.press(getByTestId('healthcare-reg-submit-btn'));

    await waitFor(() =>
      expect(getByText('Pending Admin Approval')).toBeTruthy(),
    );
    await fireEvent.press(getByTestId('pending-demo-preview-btn'));

    // Screen 26: Healthcare Dashboard -> Screen 27: High-Risk Students
    await waitFor(() =>
      expect(getByText('Healthcare Dashboard')).toBeTruthy(),
    );
    await fireEvent.press(getByTestId('hcw-review-high-risk-btn'));
    await waitFor(() => expect(getByText('High-Risk Students')).toBeTruthy());
  });

  it('runs Student-only Pre-Info P1-P4 and enters Student Dashboard + Know More', async () => {
    const { getByText, getByTestId } = await render(<App />);

    await navigateToRoleSelection(getByText, getByTestId);
    await fireEvent.press(getByTestId('role-option-student'));
    await fireEvent.press(getByTestId('role-continue-btn'));

    await waitFor(() => expect(getByText('Student Registration')).toBeTruthy());
    await fireEvent.press(getByTestId('student-reg-demo-btn'));
    await fireEvent.press(getByTestId('student-reg-submit-btn'));

    await waitFor(() =>
      expect(getByText('How long does your period usually last?')).toBeTruthy(),
    );
    await fireEvent.press(getByTestId('p1-pre-menarche-radio'));
    await fireEvent.press(getByTestId('p1-continue-btn'));

    await waitFor(() => expect(getByText("You're all set!")).toBeTruthy());
    await fireEvent.press(getByTestId('p4-start-tracking-btn'));

    // Screen 24: Student Dashboard -> Screen 21: Know More
    await waitFor(() => expect(getByText('Hello, Ananya')).toBeTruthy());
    await fireEvent.press(getByTestId('student-ask-know-more-btn'));
    await waitFor(() => expect(getByText('Know More')).toBeTruthy());
    await fireEvent.press(getByTestId('know-more-topic-Anemia signs'));
    expect(
      getByText(
        'Common early signs include persistent tiredness, dizziness, pale inner eyelids or palms, headaches, and shortness of breath on climbing stairs.',
      ),
    ).toBeTruthy();
  });

  it('supports Admin Demo Login -> Admin Dashboard -> User Management approval', async () => {
    const { getByText, getByTestId } = await render(<App />);

    await fireEvent.press(getByTestId('splash-container'));
    await waitFor(() => expect(getByText('Choose your language')).toBeTruthy());
    await fireEvent.press(getByTestId('language-continue-btn'));
    await waitFor(() => expect(getByText('Welcome to SakhiCare')).toBeTruthy());
    await fireEvent.press(getByTestId('welcome-login-btn'));

    await waitFor(() => expect(getByText('Welcome back')).toBeTruthy());
    await fireEvent.press(getByTestId('demo-login-admin'));

    // Screen 29: Admin Dashboard -> Screen 30: User Management
    await waitFor(() => expect(getByText('Admin Dashboard')).toBeTruthy());
    await fireEvent.press(getByTestId('admin-module-users'));
    await waitFor(() => expect(getByText('User Management')).toBeTruthy());
    expect(getByText('Sunita Bhosale')).toBeTruthy();

    await fireEvent.press(getByTestId('approve-user-u-3'));
    expect(getByText('Teacher | Z.P. High School (8-B)')).toBeTruthy();
  });
});
