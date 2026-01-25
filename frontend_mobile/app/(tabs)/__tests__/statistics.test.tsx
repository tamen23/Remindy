import React from 'react';
import { render } from '@testing-library/react-native';
import StatisticsScreen from '../statistics';

describe('StatisticsScreen', () => {
  it('should render without crashing', () => {
    const { getByText } = render(<StatisticsScreen />);
    expect(getByText('Statistiques')).toBeTruthy();
  });

  it('should display the header title', () => {
    const { getByText } = render(<StatisticsScreen />);
    expect(getByText('Statistiques')).toBeTruthy();
  });

  it('should display the header subtitle', () => {
    const { getByText } = render(<StatisticsScreen />);
    expect(getByText('Consultez vos statistiques')).toBeTruthy();
  });

  it('should display placeholder text when under construction', () => {
    const { getByText } = render(<StatisticsScreen />);
    expect(getByText('Page Statistiques en construction')).toBeTruthy();
  });

  it('should render with correct structure', () => {
    const { getByText, toJSON } = render(<StatisticsScreen />);
    const tree = toJSON();
    expect(tree).toBeTruthy();
    expect(getByText('Statistiques')).toBeTruthy();
  });
});
