import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { SplashScreen } from '../src/screens/SplashScreen';

describe('SplashScreen', () => {
  test('renders dark mode with expected copy and triggers Get started callback', async () => {
    const onGetStarted = jest.fn();

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SplashScreen colorSchemeOverride="dark" onGetStarted={onGetStarted} />,
      );
    });

    const json = JSON.stringify(renderer.toJSON());
    expect(json).toContain('THE READING ROOM');
    expect(json).toContain('Chapterly');
    expect(json).toContain('DISCOVER. SAVE. READ.');
    expect(json).toContain('A quiet corner to find your next great read.');
    expect(renderer.root.findAllByProps({ testID: 'splash-guest-button' })).toHaveLength(0);

    const getStartedBtn = renderer.root.findByProps({ testID: 'splash-get-started-button' });

    await ReactTestRenderer.act(async () => {
      getStartedBtn.props.onPress();
    });

    expect(onGetStarted).toHaveBeenCalledTimes(1);
  });

  test('renders light mode without crashing', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SplashScreen colorSchemeOverride="light" onGetStarted={jest.fn()} />,
      );
    });

    const json = JSON.stringify(renderer.toJSON());
    expect(json).toContain('Chapterly');
    expect(json).toContain('#F7F3EB');
  });
});
