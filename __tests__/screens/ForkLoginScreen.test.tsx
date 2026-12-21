import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Linking, Text } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async () => null),
    setItem: jest.fn(async () => {}),
    removeItem: jest.fn(async () => {}),
  },
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  useSafeAreaFrame: () => ({ x: 0, y: 0, width: 320, height: 640 }),
}));

import { ForkLoginScreen } from '../../src/screens/ForkLoginScreen';

function render(): ReactTestRenderer.ReactTestRenderer {
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(
      <ForkLoginScreen
        onUnlock={jest.fn()}
        submitting={false}
        error={null}
        notice={null}
        onUpdateNow={jest.fn()}
        onDismissNotice={jest.fn()}
        installedLabel="1.0.7 (28)"
      />,
    );
  });
  return tree!;
}

function texts(tree: ReactTestRenderer.ReactTestRenderer): string[] {
  return tree.root
    .findAllByType(Text)
    .map(node => node.props.children)
    .filter((child): child is string => typeof child === 'string');
}

describe('ForkLoginScreen', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('names the app OpenNet and shows the version it is running', () => {
    const tree = render();
    const rendered = texts(tree);
    expect(rendered).toContain('OpenNet');
    expect(rendered.some(text => text.includes('OpenRung'))).toBe(false);
    expect(rendered).toContain('Version 1.0.7 (28)');
    ReactTestRenderer.act(() => tree.unmount());
  });

  it('reaches both support numbers from the password screen', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const tree = render();

    const rendered = texts(tree);
    expect(rendered).toContain('01550222550');
    expect(rendered).toContain('+201550222550');
    expect(rendered).toContain('01000708595');
    expect(rendered).toContain('+201000708595');

    const byLabel = (label: string) =>
      tree.root.findAll(
        node => typeof node.props.onPress === 'function' && node.props.accessibilityLabel === label,
      )[0];

    await ReactTestRenderer.act(async () => {
      byLabel('CALL +201550222550').props.onPress();
      await Promise.resolve();
    });
    expect(openURL).toHaveBeenCalledWith('tel:+201550222550');

    await ReactTestRenderer.act(async () => {
      byLabel('WhatsApp +201000708595').props.onPress();
      await Promise.resolve();
    });
    expect(openURL).toHaveBeenCalledWith('https://wa.me/201000708595');

    ReactTestRenderer.act(() => tree.unmount());
  });
});
