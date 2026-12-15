import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { AppButton } from '../../src/components/AppButton';
import { ChoiceButton } from '../../src/components/ChoiceButton';
import { Icon, ICON_NAMES } from '../../src/components/Icon';
import { Illustration } from '../../src/components/Illustration';
import { Logo } from '../../src/components/Logo';
import { ProgressBar } from '../../src/components/ProgressBar';
import { AppStateProvider } from '../../src/state/AppState';

const wrapper = ({ children }: { children: ReactNode }) => <AppStateProvider>{children}</AppStateProvider>;
const renderThemed = (ui: React.ReactElement) => render(ui, { wrapper });

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('Icon', () => {
  it.each(ICON_NAMES)('renders %s', async (name) => {
    await render(<Icon name={name} color="#000000" />);
    expect(screen.getByTestId(`icon-${name}`)).toBeTruthy();
  });
});

describe('AppButton', () => {
  it.each(['primary', 'secondary', 'quiet'] as const)('shows a %s button with label and icon', async (variant) => {
    const onPress = jest.fn();
    await renderThemed(<AppButton label="Next" icon="arrowForward" iconAfter variant={variant} onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Next' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Next')).toBeTruthy();
    expect(screen.getByTestId('icon-arrowForward')).toBeTruthy();
  });

  it('works without an icon', async () => {
    await renderThemed(<AppButton label="OK" onPress={jest.fn()} />);
    expect(screen.queryByTestId(/^icon-/)).toBeNull();
  });
});

describe('ChoiceButton', () => {
  it('shows a labelled selected badge only when selected', async () => {
    const onPress = jest.fn();
    const { rerender } = await renderThemed(
      <ChoiceButton label="தமிழ்" sublabel="Tamil" icon="language" selected selectedLabel="Selected" onPress={onPress} />,
    );
    expect(screen.getByText('Selected')).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'தமிழ், Tamil' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio'));
    expect(onPress).toHaveBeenCalled();

    await rerender(<ChoiceButton label="Dark" selected={false} selectedLabel="Selected" onPress={onPress} />);
    expect(screen.queryByText('Selected')).toBeNull();
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeTruthy();
  });
});

describe('ProgressBar', () => {
  const width = () => screen.getByTestId('progress-fill').props.style[1].width;

  it('fills in proportion and clamps', async () => {
    const { rerender } = await renderThemed(<ProgressBar current={2} total={8} label="2 of 8" />);
    expect(width()).toBe('25%');
    await rerender(<ProgressBar current={10} total={8} label="x" />);
    expect(width()).toBe('100%');
    await rerender(<ProgressBar current={-1} total={8} label="x" />);
    expect(width()).toBe('0%');
    await rerender(<ProgressBar current={0} total={0} label="x" />);
    expect(width()).toBe('0%');
  });
});

describe('Illustration and Logo', () => {
  it('labels the picture with its alt text', async () => {
    await renderThemed(<Illustration svg="<svg></svg>" alt="ஒரு படம்" />);
    expect(screen.getByLabelText('ஒரு படம்')).toBeTruthy();
  });

  it('renders the logo in both sizes', async () => {
    const { rerender } = await renderThemed(<Logo />);
    expect(screen.getByLabelText('நுவல் Nuval')).toBeTruthy();
    expect(screen.getByTestId('logo-mark').props.style.width).toBe(96);
    await rerender(<Logo compact />);
    expect(screen.getByTestId('logo-mark').props.style.width).toBe(56);
  });
});
