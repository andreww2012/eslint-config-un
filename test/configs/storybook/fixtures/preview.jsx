import {useGlobals} from 'storybook/preview-api';

const withTheme = (Story) => {
  const [{theme}] = useGlobals();

  return (
    <div data-theme={theme}>
      <Story />
    </div>
  );
};

export default {decorators: [withTheme]};
