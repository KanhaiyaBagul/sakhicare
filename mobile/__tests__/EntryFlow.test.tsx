import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import App from '../App';
import i18n from '../src/i18n';
import { useAppStore } from '../src/store/useAppStore';
import { usePreInfoStore } from '../src/store/usePreInfoStore';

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

describe('SakhiCare Entry, Registration (6-8) & Student-Only Pre-Info (P1-P4)', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await act(async () => {
      await i18n.changeLanguage('en');
      useAppStore.setState({
        language: 'en',
        languageHydrated: false,
        selectedRegisterRole: 'teacher',
        activeUser: null,
      });
      usePreInfoStore.getState().resetPreInfo();
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('redirects Teacher Registration straight to Teacher Dashboard without Pre-Info', async () => {
    const { getByText, getByTestId } = await render(<App />);

    await navigateToRoleSelection(getByText, getByTestId);

    await fireEvent.press(getByTestId('role-option-teacher'));
    await fireEvent.press(getByTestId('role-continue-btn'));

    await waitFor(() => expect(getByText('Teacher Registration')).toBeTruthy());
    await fireEvent.press(getByTestId('teacher-reg-demo-btn'));
    await fireEvent.press(getByTestId('teacher-reg-submit-btn'));

    await waitFor(() => expect(getByText('Teacher Dashboard')).toBeTruthy());
    expect(getByText('Signed in locally as priya@school.in')).toBeTruthy();
  });

  it('redirects Healthcare Registration straight to Health Worker Dashboard and validates password match', async () => {
    const { getByText, getByTestId } = await render(<App />);

    await navigateToRoleSelection(getByText, getByTestId);

    await fireEvent.press(getByTestId('role-option-healthcare_worker'));
    await fireEvent.press(getByTestId('role-continue-btn'));

    await waitFor(() =>
      expect(getByText('Healthcare Worker Registration')).toBeTruthy(),
    );

    await fireEvent.press(getByTestId('healthcare-reg-demo-btn'));
    await fireEvent.changeText(
      getByTestId('healthcare-confirm-password'),
      'mismatch',
    );
    await fireEvent.press(getByTestId('healthcare-reg-submit-btn'));
    expect(
      getByText('Password and Confirm password must match.'),
    ).toBeTruthy();

    await fireEvent.changeText(
      getByTestId('healthcare-confirm-password'),
      'demo1234',
    );
    await fireEvent.press(getByTestId('healthcare-reg-submit-btn'));

    await waitFor(() =>
      expect(getByText('Health Worker Dashboard')).toBeTruthy(),
    );
  });

  it('runs Student-only Pre-Info P1-P4 after Student Registration', async () => {
    const { getByText, getByTestId } = await render(<App />);

    await navigateToRoleSelection(getByText, getByTestId);

    await fireEvent.press(getByTestId('role-option-student'));
    await fireEvent.press(getByTestId('role-continue-btn'));

    await waitFor(() => expect(getByText('Student Registration')).toBeTruthy());
    await fireEvent.press(getByTestId('student-reg-demo-btn'));
    await fireEvent.press(getByTestId('student-reg-submit-btn'));

    // P1: Period Duration
    await waitFor(() =>
      expect(getByText('How long does your period usually last?')).toBeTruthy(),
    );
    expect(getByTestId('p1-value-text').props.children).toBe(5);
    await fireEvent.press(getByTestId('p1-increment-btn'));
    expect(getByTestId('p1-value-text').props.children).toBe(6);

    await fireEvent.press(getByTestId('p1-dont-know-radio'));
    expect(getByTestId('p1-value-text').props.children).toBe(5);
    expect(usePreInfoStore.getState().periodDurationIsDefault).toBe(true);

    await fireEvent.press(getByTestId('p1-continue-btn'));

    // P2: Cycle Length
    await waitFor(() =>
      expect(
        getByText('How many days does your cycle last on average?'),
      ).toBeTruthy(),
    );
    expect(getByTestId('p2-value-text').props.children).toBe(28);
    await fireEvent.press(getByTestId('p2-decrement-btn'));
    expect(getByTestId('p2-value-text').props.children).toBe(27);

    await fireEvent.press(getByTestId('p2-dont-know-radio'));
    expect(getByTestId('p2-value-text').props.children).toBe(28);
    expect(usePreInfoStore.getState().cycleLengthIsDefault).toBe(true);

    await fireEvent.press(getByTestId('p2-continue-btn'));

    // P3: Last Period Start Date (Continue disabled until answered)
    await waitFor(() =>
      expect(
        getByText('When was the start of your last period?'),
      ).toBeTruthy(),
    );
    expect(
      getByTestId('p3-continue-btn').props.accessibilityState.disabled,
    ).toBe(true);

    await fireEvent.press(getByTestId('p3-dont-remember-radio'));
    expect(usePreInfoStore.getState().lmpUnknown).toBe(true);
    expect(usePreInfoStore.getState().lmpDate).toBeNull();
    expect(
      getByTestId('p3-continue-btn').props.accessibilityState.disabled,
    ).toBe(false);

    await fireEvent.press(getByTestId('p3-continue-btn'));

    // P4: You're all set!
    await waitFor(() => expect(getByText("You're all set!")).toBeTruthy());
    await fireEvent.press(getByTestId('p4-start-tracking-btn'));

    await waitFor(() => expect(getByText('Student Dashboard')).toBeTruthy());
  });

  it('skips P2 & P3 when student selects Pre-menarche on P1', async () => {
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
    expect(usePreInfoStore.getState().menarcheStarted).toBe(false);

    await fireEvent.press(getByTestId('p1-continue-btn'));

    await waitFor(() => expect(getByText("You're all set!")).toBeTruthy());
  });
});
